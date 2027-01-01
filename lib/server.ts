import {db} from './db';
import {Resend} from 'resend';
import {createHash,randomBytes} from 'crypto';
import {formatTicketAmount} from './tickets';
import {stripeClient} from './stripe';
export function ref(prefix:string){return prefix+'-'+randomBytes(12).toString('hex').toUpperCase()}
export async function limit(req:Request,scope:string,max=12){const ip=(req.headers.get('x-forwarded-for')||'local').split(',')[0].trim();const key=createHash('sha256').update(scope+':'+ip+':'+(process.env.RATE_LIMIT_SALT||'')).digest('hex');const {data,error}=await db().rpc('consume_rate',{k:key,lim:max,seconds:60});if(error)throw error;return data===true}
export async function notify(to:string,subject:string,body:string){
 const client=db();const {data:row,error}=await client.from('email_notifications').insert({recipient:to,subject,body}).select('id').single();if(error)throw error;
 if(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)return;
 try{const result=await new Resend(process.env.RESEND_API_KEY).emails.send({from:process.env.EMAIL_FROM,to,subject,text:body});await client.from('email_notifications').update({status:result.error?'failed':'sent'}).eq('id',row.id)}catch{await client.from('email_notifications').update({status:'failed'}).eq('id',row.id)}
}
export async function admin(req:Request){const token=req.headers.get('authorization')?.replace(/^Bearer /,'');if(!token)return null;const client=db();const {data:{user},error}=await client.auth.getUser(token);if(error||!user)return null;const {data}=await client.from('administrators').select('role').eq('id',user.id).single();return data?{id:user.id,role:data.role as string}:null}

export async function verifyPayment(reference:string,sessionId:string){
 if(!/^PAY-[A-F0-9]{24}$/.test(reference)||!/^cs_(test_|live_)?[A-Za-z0-9_]+$/.test(sessionId))throw Error('Invalid payment reference');
 const client=db();
 const {data:p,error:readError}=await client.from('payments').select('*,registrations(reference,attendees(email))').eq('reference',reference).single();
 if(readError||!p||p.provider_data?.provider!=='stripe'||p.provider_data?.stripeSessionId!==sessionId)throw Error('Payment session mismatch');
 const session=await stripeClient().checkout.sessions.retrieve(sessionId);
 if(session.mode!=='payment'||session.client_reference_id!==reference||session.metadata?.payment_reference!==reference||session.amount_total!==p.amount||session.currency?.toUpperCase()!==p.currency)throw Error('Payment mismatch');
 if(session.payment_status!=='paid')return false;
 const {data:changed,error}=await client.rpc('complete_payment',{ref:reference,amt:p.amount,cur:p.currency});
 if(error)throw error;
 if(changed){
  const recipient=p.registrations?.attendees?.email||p.provider_data?.email;
  if(recipient)try{await notify(recipient,'E-CONNECT 2027 confirmation and payment receipt','Payment verified. '+(p.registrations?'Registration confirmed: '+p.registrations.reference:'Sponsorship contribution received.')+'\nPayment reference: '+reference+'\nAmount: '+formatTicketAmount(p.amount,p.currency)+' '+p.currency)}catch{console.error('Unable to record payment receipt')}
  if(p.category==='Sponsorship'&&p.provider_data?.sponsorCategory){
   try{await notify('rotaryeclubsconnect@gmail.com','E-CONNECT 2027 sponsorship payment received','Category: '+p.provider_data.sponsorCategory+'\nPayment reference: '+reference+'\nAnonymous: '+(p.provider_data.anonymous?'Yes':'No')+'\nReview the sponsorship in the dashboard to approve public recognition.')}catch{console.error('Unable to record sponsorship notification')}
  }
 }
 return true;
}
