import {NextResponse} from 'next/server';
import {testCheckoutEnabled} from '@/lib/test-checkout';
import {stripeClient} from '@/lib/stripe';
export const runtime='nodejs';
export async function POST(req:Request){
 const url=new URL(req.url);
 if(!testCheckoutEnabled()||!['localhost','127.0.0.1','[::1]'].includes(url.hostname))return new Response('Not found',{status:404});
 const origin=req.headers.get('origin');
 if(origin!==url.origin)return new Response('Invalid origin',{status:403});
 try{
  const session=await stripeClient().checkout.sessions.create({
   mode:'payment',line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:5000,product_data:{name:'E-CONNECT test payment'}}}],
   success_url:url.origin+'/test-payment?session_id={CHECKOUT_SESSION_ID}',
   cancel_url:url.origin+'/test-payment?cancelled=1',
   metadata:{purpose:'local_test_checkout'}
  });
  if(!session.url)throw Error('Missing checkout URL');
  return NextResponse.redirect(session.url,303);
 }catch{
  console.error('Stripe test checkout creation failed');
  return NextResponse.redirect(url.origin+'/test-payment?error=1',303);
 }
}
