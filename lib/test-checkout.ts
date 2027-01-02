export function testCheckoutEnabled(){
 return process.env.NODE_ENV==='development'&&process.env.STRIPE_TEST_CHECKOUT_ENABLED==='true'&&process.env.STRIPE_SECRET_KEY?.startsWith('sk_test_')===true;
}
