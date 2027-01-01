import Stripe from 'stripe';
import {db} from './db';

export function stripeClient(){
 const key=process.env.STRIPE_SECRET_KEY;
 if(!key)throw Error('Stripe is not configured');
 return new Stripe(key);
}

export function siteOrigin(requestUrl:string){
 const url=new URL(process.env.NEXT_PUBLIC_SITE_URL||new URL(requestUrl).origin);
 if(!['https:','http:'].includes(url.protocol))throw Error('Invalid site URL');
 return url.origin;
}

export async function createCheckout(input:{reference:string;amount:number;currency:string;email:string;description:string;origin:string}){
 const stripe=stripeClient();
 const session=await stripe.checkout.sessions.create({
  mode:'payment',
  adaptive_pricing:{enabled:false},
  client_reference_id:input.reference,
  customer_email:input.email,
  metadata:{payment_reference:input.reference},
  line_items:[{quantity:1,price_data:{currency:input.currency.toLowerCase(),unit_amount:input.amount,product_data:{name:input.description}}}],
  success_url:input.origin+'/api/payment/callback?reference='+encodeURIComponent(input.reference)+'&session_id={CHECKOUT_SESSION_ID}',
  cancel_url:input.origin+'/confirmation?reference='+encodeURIComponent(input.reference)+'&cancelled=1'
 },{idempotencyKey:'checkout-'+input.reference});
 if(!session.url)throw Error('Stripe did not return a checkout URL');
 const client=db();
 const {data:payment,error:readError}=await client.from('payments').select('provider_data').eq('reference',input.reference).single();
 if(readError)throw readError;
 const {error}=await client.from('payments').update({provider_data:{...payment.provider_data,provider:'stripe',stripeSessionId:session.id}}).eq('reference',input.reference);
 if(error)throw error;
 return session.url;
}
