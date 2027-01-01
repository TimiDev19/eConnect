import {db} from '@/lib/db';
import {stripeClient} from '@/lib/stripe';
export const dynamic='force-dynamic';
export default async function Confirmation({searchParams}:{searchParams:Promise<{reference?:string;cancelled?:string}>}){
 const {reference,cancelled}=await searchParams;
 let verified=false;
 let sponsorship=false;
 let resumeUrl:string|null=null;
 try{
  if(reference&&/^PAY-[A-F0-9]{24}$/.test(reference)){
   const {data}=await db().from('payments').select('status,category,provider_data').eq('reference',reference).single();
   verified=data?.status==='successful';sponsorship=data?.category==='Sponsorship';
   if(cancelled&&data?.status==='pending'&&data.provider_data?.provider==='stripe'&&typeof data.provider_data.stripeSessionId==='string'){
    const session=await stripeClient().checkout.sessions.retrieve(data.provider_data.stripeSessionId);
    if(session.client_reference_id===reference&&session.status==='open')resumeUrl=session.url;
   }
  }
 }catch{}
 return <main className="container page-content">
  <h1 style={{font:'500 40px Georgia'}}>{verified?'Payment verified':cancelled?'Checkout interrupted':'Payment pending'}</h1>
  <p>{verified?(sponsorship?'Your sponsorship payment has been received. Check your email for your receipt.':'Your registration has been confirmed. Check your email for your receipt.'):cancelled?'Your checkout was interrupted. Your payment has not been confirmed.':'Your payment is awaiting verification. Contact the committee if you need help.'}</p>
  {resumeUrl&&<p><a className="text-link" href={resumeUrl}>Resume secure checkout</a></p>}
  <a className="text-link" href="mailto:rotaryeclubsconnect@gmail.com">Contact the committee</a>
 </main>
}
