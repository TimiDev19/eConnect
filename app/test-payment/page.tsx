import {notFound} from 'next/navigation';
import {testCheckoutEnabled} from '@/lib/test-checkout';
import {stripeClient} from '@/lib/stripe';
export const dynamic='force-dynamic';
export default async function TestPayment({searchParams}:{searchParams:Promise<{session_id?:string;cancelled?:string;error?:string}>}){
 if(!testCheckoutEnabled())notFound();
 const {session_id,cancelled,error}=await searchParams;
 let paid=false;
 if(session_id&&/^cs_test_[A-Za-z0-9_]+$/.test(session_id)){
  try{const session=await stripeClient().checkout.sessions.retrieve(session_id);paid=session.metadata?.purpose==='local_test_checkout'&&session.payment_status==='paid'}catch{}
 }
 return <main className="container page-content"><h1>{paid?'Test payment verified':cancelled?'Test checkout cancelled':error?'Could not start test checkout':'Stripe test checkout'}</h1>
  <p>{paid?'Stripe confirmed the test payment. No registration or sponsorship was created.':'This local checkout uses Stripe test mode only. No real money is charged.'}</p>
  {error&&<p>Check the server log and your Stripe test secret key.</p>}
  <form action="/api/test-checkout" method="post"><button className="solid" type="submit">Start $50 test checkout</button></form>
 </main>
}
