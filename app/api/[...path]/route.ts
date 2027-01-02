import {NextResponse} from 'next/server';
import {z} from 'zod';
import {Resend} from 'resend';
import {activeTicket,defaultTicketTiers,defaultTicketSchedule,validTicketSchedule,ticketCategories,ticketCurrencies} from '@/lib/tickets';
import {defaultSponsorPackages,sponsorCategories,sponsorPackage} from '@/lib/sponsorship';
import {db,DatabaseConfigurationError,getSettings} from '@/lib/db';
import {admin,limit,notify,ref,verifyPayment} from '@/lib/server';
import {createCheckout,siteOrigin,stripeClient} from '@/lib/stripe';
export const runtime='nodejs';
export const dynamic='force-dynamic';
type Context={params:Promise<{path:string[]}>};
const str=z.string().trim().min(1).max(500);
const email=z.string().trim().email().max(254).transform(x=>x.toLowerCase());
const consent=z.literal('yes');
const schemas:Record<string,z.ZodTypeAny>={
 showcase:z.object({club:str,country:str,region:str,contact:str,email,title:str,description:z.string().trim().min(1).max(5000),category:str,website:z.string().url().max(500).optional().or(z.literal('')),consent}),
 sponsorship:z.union([
  z.object({anonymous:z.literal('yes'),email,category:z.enum(sponsorCategories),amount:z.coerce.number().int().positive(),currency:z.enum(ticketCurrencies),consent}),
  z.object({anonymous:z.literal('no'),name:str,club:str,phone:z.string().trim().min(5).max(40),email,category:z.enum(sponsorCategories),amount:z.coerce.number().int().positive(),currency:z.enum(ticketCurrencies),consent})
 ]),
 contact:z.object({contact:str,email,message:z.string().min(1).max(5000),consent}),
 register:z.object({
  first:str,last:str,club:str,district:str,country:str,email,
  phone:z.string().trim().min(5).max(40),
  ticketTier:z.enum(ticketCategories),ticketAmount:z.coerce.number().int().positive(),ticketCurrency:z.enum(ticketCurrencies),
  consent,communications:consent
 })
};
const fail=(error:string,status=400)=>NextResponse.json({error},{status});
export async function POST(req:Request,{params}:Context){const path=(await params).path;try{
 if(path[0]==='webhook'){
  const secret=process.env.STRIPE_WEBHOOK_SECRET;
  const signature=req.headers.get('stripe-signature');
  if(!secret||!process.env.STRIPE_SECRET_KEY)return fail('Not configured',503);
  if(!signature)return fail('Missing signature',400);
  const raw=await req.text();
  let event;
  try{event=stripeClient().webhooks.constructEvent(raw,signature,secret)}catch{return fail('Invalid signature',400)}
  if(event.type==='checkout.session.completed'||event.type==='checkout.session.async_payment_succeeded'){
   const session=event.data.object;
   if(!session.client_reference_id)return fail('Missing payment reference',400);
   await verifyPayment(session.client_reference_id,session.id);
  }else if(event.type==='checkout.session.async_payment_failed'||event.type==='checkout.session.expired'){
   const session=event.data.object;
   if(session.client_reference_id){
    const {error}=await db().from('payments').update({status:event.type==='checkout.session.expired'?'abandoned':'failed',updated_at:new Date().toISOString()})
     .eq('reference',session.client_reference_id).eq('status','pending').contains('provider_data',{provider:'stripe',stripeSessionId:session.id});
    if(error)throw error;
   }
  }
  return NextResponse.json({ok:true});
 }
 if(path[0]==='admin'){
  const actor=await admin(req);if(!actor)return fail('Unauthorized',401);
  const input=await req.json();const client=db();
  if(input.action==='settings'){
   const schema=z.object({event:z.object({name:str,theme:str}),venue:z.object({name:str,location:str}),speakers:z.array(z.object({name:str,designation:str,country:str,bio:z.string().max(5000),photo:z.string().url().optional()})),programme:z.array(str).min(2),faq:z.array(z.object({question:str,answer:z.string().max(5000)})),registration:z.object({open:z.boolean(),fees:z.array(z.object({category:z.enum(['Physical','Virtual','Guest','Sponsorship']),amount:z.number().int().positive(),currency:z.enum(ticketCurrencies)})),ticketSchedule:z.object({start:z.string(),earlyEnd:z.string(),standardEnd:z.string(),finalEnd:z.string()}).refine(validTicketSchedule,'Ticket dates must be valid and in order').default(defaultTicketSchedule),ticketTiers:z.array(z.object({category:z.enum(ticketCategories),amount:z.number().int().positive().max(100000000),currency:z.enum(ticketCurrencies)})).length(3).refine(t=>new Set(t.map(x=>x.category)).size===3&&new Set(t.map(x=>x.currency)).size===1,'Each ticket category must appear once with the same currency').default(defaultTicketTiers)}),sponsorship:z.object({details:str,packages:z.array(z.object({category:z.enum(sponsorCategories),amount:z.number().int().positive().max(100000000),currency:z.enum(ticketCurrencies)})).length(3).refine(p=>new Set(p.map(x=>x.category)).size===3,'Each sponsor category must appear once').default(defaultSponsorPackages)}),livestream:z.object({details:str}),announcements:z.array(str)});
   const value=schema.parse(input.value);
   if(actor.role!=='admin'){
    const current=await getSettings();
    if(value.registration.open!==current.registration.open||JSON.stringify(value.registration.fees)!==JSON.stringify(current.registration.fees)||JSON.stringify(value.registration.ticketTiers)!==JSON.stringify(current.registration.ticketTiers)||JSON.stringify(value.registration.ticketSchedule)!==JSON.stringify(current.registration.ticketSchedule)||JSON.stringify(value.sponsorship.packages)!==JSON.stringify(current.sponsorship.packages))return fail('Only administrators can change payment settings',403);
   }
   const {error}=await client.from('event_settings').upsert({id:'public',value,updated_at:new Date().toISOString()});if(error)throw error;
  }else if(input.action==='review'){
   const table=z.enum(['project_showcases','sponsorship_enquiries']).parse(input.table);const status=z.enum(['pending','approved','rejected']).parse(input.status);const id=z.string().uuid().parse(input.id);
   const {error}=await client.from(table).update({status}).eq('id',id);if(error)throw error;
  }else if(input.action==='registration'){
   const id=z.string().uuid().parse(input.id);const status=z.enum(['pending','cancelled']).parse(input.status);
   const {error}=await client.from('registrations').update({status,updated_at:new Date().toISOString()}).eq('id',id).neq('status','confirmed');if(error)throw error;
  }else if(input.action==='sponsor_payment'){
   if(actor.role!=='admin')return fail('Administrator access required',403);
   const id=z.string().uuid().parse(input.id);
   const {data:enquiry,error:ee}=await client.from('sponsorship_enquiries').select('*').eq('id',id).single();
   if(ee||!enquiry||enquiry.status!=='approved')return fail('Approve the enquiry first');
   if(enquiry.details?.anonymous||!enquiry.details?.email)return fail('This sponsorship has no payment email');
   const category=z.enum(sponsorCategories).parse(enquiry.details.category);
   const fee=sponsorPackage((await getSettings()).sponsorship.packages,category);
   if(!fee)return fail('Configure the sponsorship price first');
   const {data:existing}=await client.from('payments').select('id').eq('category','Sponsorship').contains('provider_data',{enquiryId:id}).maybeSingle();
   if(existing)return fail('A payment already exists for this enquiry',409);
   const paymentRef=ref('PAY');
   const {error:pe}=await client.from('payments').insert({reference:paymentRef,category:'Sponsorship',amount:fee.amount,currency:fee.currency,provider_data:{enquiryId:id,email:enquiry.details.email}});
   if(pe)throw pe;
   const url=await createCheckout({email:enquiry.details.email,amount:fee.amount,currency:fee.currency,reference:paymentRef,description:category+' Sponsor · E-CONNECT 2027',origin:siteOrigin(req.url)});
   await notify(enquiry.details.email,'E-CONNECT 2027 sponsorship contribution','Your approved contribution payment link: '+url);
  }else if(input.action==='retry_email'){
   if(actor.role!=='admin'||!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)return fail('Email service unavailable',503);
   const id=z.string().uuid().parse(input.id);
   const {data:n,error:ne}=await client.from('email_notifications').select('*').eq('id',id).in('status',['pending','failed']).single();
   if(ne||!n)return fail('Notification is not eligible for retry');
   const sent=await new Resend(process.env.RESEND_API_KEY).emails.send({from:process.env.EMAIL_FROM,to:n.recipient,subject:n.subject,text:n.body});
   if(sent.error)throw Error('Email delivery failed');
   await client.from('email_notifications').update({status:'sent'}).eq('id',id);
  }else if(input.action==='email'){
   if(actor.role!=='admin')return fail('Administrator access required',403);const subject=z.string().min(1).max(200).parse(input.subject);const body=z.string().min(1).max(10000).parse(input.body);
   const {data,error}=await client.from('attendees').select('email');if(error)throw error;
   for(const a of data||[])await notify(a.email,subject,body);
  }else return fail('Unknown action');
  await client.from('audit_logs').insert({actor:actor.id,action:input.action});return NextResponse.json({ok:true});
 }
 if(path[0]!=='submit'||!schemas[path[1]])return fail('Not found',404);
 if(['register','sponsorship'].includes(path[1])&&!process.env.STRIPE_SECRET_KEY)return fail('Payments are not configured',503);
 if(!await limit(req,path[1]))return fail('Too many submissions. Please try again later.',429);
 const form=await req.formData();if(form.get('website_check'))return fail('Invalid submission');
 const raw=Object.fromEntries([...form.entries()].filter(([k,v])=>k!=='file'&&typeof v==='string'));
 const data=schemas[path[1]].parse(raw);const client=db();
 if(path[1]==='showcase'){
  const file=form.get('file');let file_path:string|null=null;
  if(file instanceof File&&file.size){
   if(file.size>4*1024*1024)return fail('File must be under 4 MB');
   const bytes=Buffer.from(await file.arrayBuffer());
   const types=[['image/jpeg','jpg',bytes.subarray(0,3).equals(Buffer.from([255,216,255]))],['image/png','png',bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))],['image/webp','webp',bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP'],['application/pdf','pdf',bytes.toString('ascii',0,5)==='%PDF-']] as const;
   const type=types.find(t=>t[2]);if(!type)return fail('Unsupported file type');
   file_path=ref('FILE')+'.'+type[1];const {error}=await client.storage.from('showcase-files').upload(file_path,bytes,{contentType:type[0],upsert:false});if(error)throw error;
  }
  const {error}=await client.from('project_showcases').insert({details:data,file_path});if(error)throw error;
 }else if(path[1]==='sponsorship'){
  const d=data as z.infer<typeof schemas.sponsorship>;
  const settings=await getSettings();const price=sponsorPackage(settings.sponsorship.packages,d.category);
  if(!price)return fail('Sponsorship pricing is unavailable',503);
  if(d.amount!==price.amount||d.currency!==price.currency)return fail('Sponsorship pricing changed. Refresh the page before continuing.',409);
  const reference=ref('SPN');const anonymous=d.anonymous==='yes';
  const details={reference,category:d.category,anonymous,publicRecognition:true,amount:price.amount,currency:price.currency,
   ...(!anonymous?{name:d.name,club:d.club,phone:d.phone,email:d.email,consent:d.consent}:{consent:d.consent})};
  const {data:enquiry,error:ee}=await client.from('sponsorship_enquiries').insert({details}).select('id').single();if(ee)throw ee;
  const paymentRef=ref('PAY');
  const {error:pe}=await client.from('payments').insert({reference:paymentRef,category:'Sponsorship',amount:price.amount,currency:price.currency,provider_data:{enquiryId:enquiry.id,email:d.email,anonymous,sponsorCategory:d.category}});
  if(pe)throw pe;
  const authorizationUrl=await createCheckout({email:d.email,amount:price.amount,currency:price.currency,reference:paymentRef,description:d.category+' Sponsor · E-CONNECT 2027',origin:siteOrigin(req.url)});
  return NextResponse.json({reference,authorizationUrl});
 }else if(path[1]==='contact'){
  const {error}=await client.from('contact_messages').insert({details:data});if(error)throw error;
  await notify('rotaryeclubsconnect@gmail.com','E-CONNECT 2027 contact enquiry',JSON.stringify(data,null,2));
 }else{
  const settings=await getSettings();if(!settings.registration.open)return fail('Registration is not open',403);
  const d=data as z.infer<typeof schemas.register>;const fee=activeTicket(settings.registration.ticketTiers,settings.registration.ticketSchedule);
  if(!fee)return fail('Ticket sales have ended',403);
  if(d.ticketTier!==fee.category||d.ticketAmount!==fee.amount||d.ticketCurrency!==fee.currency)return fail('Ticket pricing has changed. Refresh the page to see the current rate.',409);
  if(!Number.isSafeInteger(fee.amount)||fee.amount<=0)return fail('Ticket pricing is unavailable',503);
  const amount=fee.amount;
  const {data:a,error:ae}=await client.from('attendees').insert({email:d.email,details:d}).select('id').single();if(ae)return fail('An attendee with this email already exists or registration could not be created',409);
  const reference=ref('EC27');const {data:r,error:re}=await client.from('registrations').insert({reference,attendee_id:a.id,attendance:null,country:d.country,details:{...d,ticketAmount:fee.amount,ticketCurrency:fee.currency}}).select('id').single();if(re)throw re;
  const paymentRef=ref('PAY');const {error:pe}=await client.from('payments').insert({reference:paymentRef,registration_id:r.id,category:fee.category,amount,currency:fee.currency});if(pe)throw pe;
  const authorizationUrl=await createCheckout({email:d.email,amount,currency:fee.currency,reference:paymentRef,description:fee.category+' Ticket · E-CONNECT 2027',origin:siteOrigin(req.url)});
  return NextResponse.json({reference,authorizationUrl});
 }
 return NextResponse.json({ok:true});
 }catch(e){
  if(e instanceof z.ZodError)return fail('Please check the submitted fields');
  if(e instanceof DatabaseConfigurationError){
   console.error(e.message);
   return fail(process.env.NODE_ENV==='development'?'Database configuration missing: '+e.missing.join(', ')+'. Update .env.local and restart the server.':'The registration service is temporarily unavailable. Please contact the committee.',503);
  }
  console.error('Request failed',e instanceof Error?e.message:'service error');
  return fail('Unable to complete request. Please try again later.',503);
 }
}
export async function GET(req:Request,{params}:Context){const path=(await params).path;try{
 if(path[0]==='payment'&&path[1]==='callback'){
  const query=new URL(req.url).searchParams;
  const reference=query.get('reference');const sessionId=query.get('session_id');
  if(!reference||!sessionId)return NextResponse.redirect(new URL('/confirmation?status=pending',req.url));
  await verifyPayment(reference,sessionId);return NextResponse.redirect(new URL('/confirmation?reference='+encodeURIComponent(reference),req.url));
 }
 if(path[0]==='admin'){
  if(!await admin(req))return fail('Unauthorized',401);const client=db();
  if(path[1]==='file'){const file=new URL(req.url).searchParams.get('path');if(!file||!/^FILE-[A-F0-9]+\.(jpg|png|webp|pdf)$/.test(file))return fail('Invalid file');const {data,error}=await client.storage.from('showcase-files').createSignedUrl(file,60);if(error)throw error;return NextResponse.json(data)}
  const tables=['attendees','registrations','payments','project_showcases','sponsorship_enquiries','contact_messages','event_settings','email_notifications','audit_logs'] as const;
  const entries=await Promise.all(tables.map(async t=>{const {data,error}=await client.from(t).select('*').limit(1000);if(error)throw error;return [t,data]}));return NextResponse.json(Object.fromEntries(entries));
 }
 return fail('Not found',404);
 }catch{return fail('Unable to complete request',503)}
}
