import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startSocial,finishSocial,socialProviders} from '../src/server/socialAuth';
import {verifiedVipEnd,vipSandboxEnabled} from '../src/server/vipSandbox';
import {publicAccount} from '../src/server/commerce';

test('social callback binds PKCE to verified customer identity without implicit account linking',async t=>{
 const env=process.env;
 process.env={...env,SUPABASE_AUTH_URL:'https://isolated.supabase.co',SUPABASE_PUBLISHABLE_KEY:'fixture',
   ADMIN_SESSION_SECRET:'fixture',SPOTERA_SOCIAL_PROVIDERS:'google,apple'};
 t.after(()=>{process.env=env});
 const state={users:[] as any[]};
 const persist=(async(fn:any)=>fn(state)) as any;
 const code='a'.repeat(36);
 const user={email:'synthetic@example.invalid',id:crypto.randomUUID(),email_confirmed_at:'2026-12-01',identities:[{provider:'google'}]};
 const exchange=async(_url:unknown,init?:RequestInit)=>{
   assert.equal(JSON.parse(String(init?.body)).auth_code,code);
   return Response.json({user});
 };
 const start=(register:boolean)=>{
   const result=startSocial('google','https://www.spoteradeals.com',register);
   const cookie=result.cookie.split(';')[0].split('=')[1];
   assert.ok(!result.url.includes(cookie.split('.')[2]));
   assert.match(result.cookie,/Secure; HttpOnly; SameSite=Lax/);
   assert.equal(new URL(result.url).searchParams.get('code_challenge_method'),'s256');
   return cookie;
 };
 const login=()=>finishSocial(code,start(false),exchange,persist);
 await assert.rejects(login(),/Registration required/);
 await assert.rejects(finishSocial(code,'',exchange,persist),/Invalid callback/);
 const created=await finishSocial(code,start(true),exchange,persist);
 assert.equal(created.role,'CUSTOMER');
 assert.equal((await login()).id,created.id);
 assert.ok(!('socialId' in publicAccount(created)));
 user.id=crypto.randomUUID();
 await assert.rejects(login(),/Account conflict/);
 user.email_confirmed_at='';
 await assert.rejects(login(),/Unverified/);
 delete process.env.SUPABASE_PUBLISHABLE_KEY;
 assert.deepEqual(socialProviders(),[]);
});
test('VIP sandbox requires matching account, paid annual AED invoice, active subscription and preview mode',t=>{
 const env=process.env;
 process.env={...env,VERCEL_ENV:'preview',STRIPE_PAYMENTS_ENABLED:'true',STRIPE_RESTRICTED_KEY:'rk_test_fixture',
  STRIPE_WEBHOOK_SECRET:'whsec_fixture',SPOTERA_VIP_TEST_PRICE:'price_demo'};
 t.after(()=>{process.env=env});
 const end=Math.floor(Date.now()/1000)+86400;
 const item={quantity:1,current_period_end:end,price:{id:'price_demo',livemode:false,currency:'aed',unit_amount:19900,recurring:{interval:'year',interval_count:1}}};
 const invoice={livemode:false,status:'paid',currency:'aed',amount_paid:19900};
 const sub={status:'active',livemode:false,metadata:{accountId:'a'},items:{data:[item]},latest_invoice:invoice};
 const session={id:'cs_test_1',client_reference_id:'a',livemode:false,mode:'subscription',status:'complete',payment_status:'paid',amount_total:19900,currency:'aed',subscription:sub};
 const account={id:'a',vipCheckoutId:'cs_test_1',vipUntil:end*1000} as any;
 const verify=(change={})=>verifiedVipEnd({...session,...change} as any,account);
 assert.equal(verify(),end*1000);
 for(const change of [{id:'cs_test_other'},{client_reference_id:'other'},{amount_total:1},{payment_status:'unpaid'},{livemode:true},{subscription:{...sub,status:'canceled'}},{subscription:{...sub,latest_invoice:{...invoice,amount_paid:0}}}]){
   assert.equal(verify(change),0);
 }
 process.env.VERCEL_ENV='production';
 assert.equal(vipSandboxEnabled(),false);
 assert.equal(verify(),0);
 assert.equal(publicAccount(account).membership,'Free');
});
