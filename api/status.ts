import {vipSandbox,vipSandboxEnabled} from '../src/server/vipSandbox.js';
import {socialProviders,startSocial,finishSocial,socialCookie,clearSocial} from '../src/server/socialAuth.js';
import {accountPage,bookingReport,securityReport,auditPage,salesReport,sandboxBookingReport,sandboxSalesReport,reportPage,reportQuery,PAGE_SIZE} from '../src/server/adminReports.js';
import {by,eq,append,usingPostgres,postgresRatingSummary,consumeQuota,dbPool,ensureImported,reportDatabaseFailure} from '../src/server/postgresCommerce.js';
import {exportAccount,eraseAccount} from '../src/server/accountPrivacy.js';
import {recordRating,ratingSummary} from "../src/server/verifiedRatings.js";
import {confirmedOffer,publicDealTrust,publicBusinessTrust} from '../src/utils/catalogTrust.js';
import {publicCatalog} from '../src/server/publicCatalog.js';
import {parseMerchantApplication,submitMerchantApplication} from '../src/server/merchantApplications.js';
import {parseMerchantSchedule,capacityConfirmed} from '../src/utils/merchantSchedule.js';
import {restoreOriginalIntro} from '../src/utils/introConfig.js';
import {partnerTickets,openTicket,replyTicket} from '../src/server/partnerSupport.js';
import {createSnapshot,listSnapshots,restoreContent,validSnapshotId} from '../src/server/recovery.js';
import {parsePlan,budgetMatches} from '../src/lib/familyPlanner.js';
import {createFamilyRequest,viewFamilyRequests,submitFamilyQuote,finishFamilyRequest} from '../src/server/familyRequests.js';
import {parseFamilyProfile} from '../src/lib/familyProfile.js';
import {parseSupportRequest,deliverSupport} from '../src/server/support.js';
import {renderSitemap} from '../src/lib/publicSeo.js';
import type {IncomingMessage,ServerResponse} from 'node:http';
import {get,put} from '@vercel/blob';
import {createHash,randomBytes} from 'node:crypto';
import {randomUUID} from 'node:crypto';
import {hashPasswordAsync,verifyPasswordAsync} from '../src/server/security.js';
import {approvedMerchant,contentPath,CMS_SCOPES,authStoragePath,recoveryOrigin,credentialVersion,adminPasswordRecord,saveAdminPassword,adminPasswordHash,consumeLoginAttempt,reserveLoginAttempt,ContentConflict,issueAdminSession,verifyAdminSession,readContent,writeContent,readPublished,writeContents,safeContent,updateMerchantSchedule} from '../src/server/cms.js';

import {readCommerce,transact,findSessionAccount,prepareDatabaseMigration,publicAccount,accountCookie,verifyAccountCookie,reserve,redeem,cancel,visibleBookings,CommerceError,payWithPoints,publicSlotAvailability,emptyCommerce,recordPaymentReversal} from '../src/server/commerce.js';
import {reviewSession,dueForReview,reconcileCheckouts,paymentsConfigured,settlementConfigured,settlementClient,startCheckout,settleCheckout,checkoutOrigin} from '../src/server/payments.js';

// Stripe signature verification requires the exact request bytes, not parsed JSON.
export const config={api:{bodyParser:false}};
async function rawBody(req:Request){let size=0;const chunks:Buffer[]=[];for await(const chunk of req){const b=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);size+=b.length;if(size>256000)throw new Error('TOO_LARGE');chunks.push(b)}return Buffer.concat(chunks)}

type Request=IncomingMessage & {body?:any};
const user=()=>({id:'spotera-owner',name:'SpoteraDeals Owner',email:process.env.ADMIN_EMAIL,role:'ADMIN',adminSubRole:'SUPER_ADMIN',membership:'Free'});
async function session(req:Request){const cookie=req.headers.cookie?.split(';').map(c=>c.trim()).find(c=>c.startsWith('spotera_admin='));return cookie?verifyAdminSession(cookie.slice('spotera_admin='.length),Date.now(),await adminPasswordHash()):false}
async function body(req:Request,max=3_500_000){
  if(req.body!==undefined){const value=typeof req.body==='string'?JSON.parse(req.body):req.body;if(Buffer.byteLength(JSON.stringify(value))>max)throw new Error('TOO_LARGE');return value}
  let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>max)throw new Error('TOO_LARGE')}return raw?JSON.parse(raw):{};
}
const accountScope=(id:string)=>({users:by(eq('id',id))});
const bookingScope=(field:string,value:unknown)=>({bookings:by(eq(field,value)),users:{related:{collection:'bookings' as const,field:'userId',match:[eq(field,value)]}},auditLogs:append(),pointsLedger:append()});
const bookingListScope=(actor:{id:string;role:string;businessId?:string})=>actor.role==='ADMIN'?{users:by(eq('id',actor.id)),bookings:{},pointsLedger:{limit:0}}:actor.role==='PARTNER'?{users:by(eq('id',actor.id)),bookings:by(eq('businessId',actor.businessId||'__none__')),pointsLedger:{limit:0}}:{users:by(eq('id',actor.id)),bookings:by(eq('userId',actor.id)),pointsLedger:by(eq('userId',actor.id))};
const budgetLimits=new Map<string,{count:number;until:number}>();
// Public catalog is independent of cookies and never serves editor drafts or account data.
let catalogCache:{expires:number;data:Record<string,unknown>}|undefined;
let catalogFlight:Promise<Record<string,unknown>>|undefined;
async function loadPublicCatalog(){
  if(catalogCache&&catalogCache.expires>Date.now())return catalogCache.data;
  if(catalogFlight)return catalogFlight;
  catalogFlight=(async()=>{
    const {data}=await readPublished();
    let summaries=new Map<string,any>();
    try{summaries=usingPostgres()?await postgresRatingSummary():ratingSummary((await readCommerce()).data)}catch{/* Discovery remains available. */}
    const result=publicCatalog(data,summaries);
    catalogCache={expires:Date.now()+10000,data:result};
    return result;
  })();
  try{return await catalogFlight}finally{catalogFlight=undefined}
}

export default async function handler(req:Request,res:ServerResponse){
  res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
  const send=(status:number,data:unknown)=>{res.statusCode=status;res.end(JSON.stringify(data))};
  const url=new URL(req.url||'/','https://spoteradeals.com');
  const path=url.searchParams.has('route')?'/api/'+url.searchParams.get('route'):url.pathname;
  const accountsConfigured=Boolean(process.env.ADMIN_SESSION_SECRET&&(usingPostgres()?(process.env.SPOTERA_DATABASE_URL||process.env.DATABASE_URL):process.env.BLOB_READ_WRITE_TOKEN));
  const configured=Boolean(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD_HASH&&process.env.ADMIN_SESSION_SECRET&&process.env.BLOB_READ_WRITE_TOKEN);
  if(!['GET','POST'].includes(req.method||'')){res.setHeader('Allow','GET, POST');return send(405,{error:'METHOD_NOT_ALLOWED'})}
  if(req.method==='POST'&&path!=='/api/payments/webhook'){
    const origin=req.headers.origin, host=req.headers.host;
    if(origin && origin!==`https://${host}` && !(process.env.VERCEL_ENV!=='production'&&host?.startsWith('localhost:')&&origin===`http://${host}`))return send(403,{error:'CROSS_ORIGIN_REQUEST'});
    if(!req.headers['content-type']?.startsWith('application/json'))return send(415,{error:'JSON_REQUIRED'});
  }
  if(path==='/api/health'){let databaseReady=false,databaseReachable=false;if(process.env.SPOTERA_DATABASE_URL||process.env.DATABASE_URL||usingPostgres()){try{await dbPool().query('select 1 from spotera.migration_state limit 1');databaseReachable=true;await ensureImported(dbPool());databaseReady=true}catch(error){reportDatabaseFailure(error)}}return send(usingPostgres()&&!databaseReady?503:200,{status:usingPostgres()&&!databaseReady?'degraded':'ok',release:'scale-100k-readiness-2026-12-31',commerceBackend:usingPostgres()?'postgres':'blob',databaseReachable,databaseReady,adminConfigured:configured,accountsConfigured,bookingsEnabled:process.env.VERCEL_ENV!=='production',paymentsConfigured:paymentsConfigured()});}
  if(path==='/api/auth/status')return send(200,{adminConfigured:configured,accountsConfigured,vipTest:vipSandboxEnabled(),providers:accountsConfigured?socialProviders():[]});
  if(path==='/api/auth/logout' && req.method==='POST'){res.setHeader('Set-Cookie',['spotera_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0','spotera_account=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0']);return send(200,{success:true})}
  try{
    if((path==='/api/sitemap'||path==='/sitemap.xml')&&req.method==='GET'){
      if(!process.env.BLOB_READ_WRITE_TOKEN)return send(503,{error:'CONTENT_STORE_UNAVAILABLE'});
      const {data}=await readPublished();
      res.setHeader('Content-Type','application/xml; charset=utf-8');
      res.setHeader('Cache-Control','public, max-age=60, s-maxage=300');
      res.statusCode=200;return res.end(renderSitemap(data.deals));
    }
    if(path==='/api/payments/webhook'&&req.method==='POST'){
      if(!settlementConfigured())return send(503,{message:'Payments are not configured.'});
      const signature=req.headers['stripe-signature'];if(typeof signature!=='string')return send(400,{message:'Missing payment signature.'});
      let event;try{event=settlementClient().webhooks.constructEvent(await rawBody(req),signature,process.env.STRIPE_WEBHOOK_SECRET!)}catch{return send(400,{message:'Invalid payment signature.'})}
      const live=process.env.STRIPE_RESTRICTED_KEY?.startsWith('rk_live_')||process.env.STRIPE_RESTRICTED_KEY?.startsWith('sk_live_');
      if(event.livemode!==Boolean(live))return send(400,{message:'Incorrect payment environment.'});
      if(event.type==='charge.refunded'||event.type==='charge.dispute.created'){
        const item=event.data.object;const intent=typeof item.payment_intent==='string'?item.payment_intent:item.payment_intent?.id;
        if(!intent)return send(400,{message:'Missing payment intent.'});
        await transact(state=>recordPaymentReversal(state,intent,event.type==='charge.refunded'?'refund':'dispute',event.id),{...bookingScope('paymentIntentId',intent),paymentReversals:by(eq('eventId',event.id))});
      }
      if((event.type==='checkout.session.completed'||event.type==='checkout.session.async_payment_succeeded')&&event.data.object.mode==='payment')await settleCheckout(event.data.object);
      if(event.type==='checkout.session.expired'||event.type==='checkout.session.async_payment_failed'){
        const s=event.data.object as any;await transact(state=>{const b=state.bookings.find(b=>b.checkoutSessionId===s.id);if(b&&b.status==='pending_payment'&&b.paymentStatus==='unpaid'){b.status='cancelled';b.paymentStatus=event.type==='checkout.session.expired'?'expired':'failed'}return true},{bookings:by(eq('checkoutSessionId',s.id))});
      }
      return send(200,{received:true});
    }
    if(path==='/api/support'&&req.method==='POST'){
      const input=parseSupportRequest(await body(req));
      if(!input)return send(400,{success:false,message:'Enter a valid name, email, subject and a message of 10–2000 characters.'});
      if(!process.env.SUPPORT_EMAIL||!process.env.RESEND_API_KEY||!process.env.PASSWORD_RESET_FROM)return send(503,{success:false,message:'Support delivery is temporarily unavailable. Please try again later.'});
      const ip=String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
      if(!await consumeLoginAttempt('support:'+ip))return send(429,{success:false,message:'Too many messages. Please try again in 15 minutes.'});
      try{await deliverSupport(input,{key:process.env.RESEND_API_KEY,from:process.env.PASSWORD_RESET_FROM,to:process.env.SUPPORT_EMAIL});return send(200,{success:true})}
      catch(error){console.error('Support delivery failed',error instanceof Error?error.message:'unknown');return send(503,{success:false,message:'We could not confirm delivery. Please try again later.'})}
    }
    if(path==='/api/family/budget'&&req.method==='POST'){
      const now=Date.now();for(const [k,v] of budgetLimits)if(v.until<now)budgetLimits.delete(k);const ip=String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();if(budgetLimits.size>=5000&&!budgetLimits.has(ip))return send(429,{message:'Please try again later.'});const used=budgetLimits.get(ip)||{count:0,until:now+60000};budgetLimits.set(ip,used);if(++used.count>15)return send(429,{message:'Please wait one minute before searching again.'});
      if(usingPostgres()&&!await consumeQuota('budget:'+ip,15,60000))return send(429,{message:'Please wait before searching again.'});
      const plan=parsePlan(await body(req,4096));if(!plan)return send(400,{message:'Choose a city, group size, activity and total AED budget.'});
      const {data}=await readPublished();return send(200,{success:true,matches:budgetMatches(plan,data.deals)});
    }
    if(path==='/api/partner/apply'&&req.method==='POST'){
      const application=parseMerchantApplication(await body(req,8192));if(!application)return send(400,{message:'Enter valid business contact details and accept contact permission.'});
      if(!configured)return send(503,{message:'Partner applications are temporarily unavailable.'});
      const ip=String(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
      if(!await consumeLoginAttempt('merchant-apply:'+ip))return send(429,{message:'Please wait 15 minutes before submitting again.'});
      await transact(state=>submitMerchantApplication(state,application),{merchantApplications:by(eq('email',application.email))});return send(201,{success:true});
    }
    if(path==='/api/deals/availability'&&(req.method==='GET'||req.method==='POST')){
      const dealId=url.searchParams.get('dealId')||'',date=url.searchParams.get('date')||'';
      if(dealId.length>160||date.length!==10)return send(400,{message:'Choose an offer and date.'});
      const {data}=await readPublished();const deal=data.deals?.find((d:any)=>d.id===dealId);
      if(!deal)return send(404,{success:false,message:'Offer unavailable.'});
      if(!confirmedOffer(deal)||!capacityConfirmed(deal))return send(409,{success:false,message:'This listing is awaiting venue confirmation of booking availability.'});
      const scope={bookings:by(eq('dealId',deal.id),eq('date',date))};
      let state=deal.bookingSlotCapacity!=null?(await readCommerce(scope)).data:emptyCommerce();
      if(req.method==='POST'&&settlementConfigured()){
        const token=req.headers.cookie?.split(';').map(c=>c.trim()).find(c=>c.startsWith('spotera_account='))?.slice(16);
        const customer=token?await findSessionAccount(token):null;
        if(customer?.role==='CUSTOMER'){
          const pending=state.bookings.filter(b=>b.dealId===deal.id&&b.date===date&&dueForReview(b));
          if(pending.length&&await consumeLoginAttempt('checkout-review:'+customer.id,Date.now(),10)){
            const client=settlementClient();
            if(await reconcileCheckouts(pending,client))state=(await readCommerce(scope)).data;
          }
        }
      }
      return send(200,{success:true,slots:publicSlotAvailability(state,deal,date),tracked:deal.bookingSlotCapacity!=null});
    }
    if(path==='/api/public-catalog'&&req.method==='GET'){
      if(!process.env.BLOB_READ_WRITE_TOKEN)return send(503,{success:false,error:'CONTENT_STORE_UNAVAILABLE'});
      const data=await loadPublicCatalog();
      res.setHeader('Cache-Control','public, max-age=10');
      res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=20, stale-while-revalidate=20');
      return send(200,data);
    }
    const publicRead=req.method==='GET'&&['/api/app-config','/api/intro-config','/api/media'].includes(path);
    const owner=await session(req).catch(error=>{if(publicRead)return false;throw error});
    const accountToken=req.headers.cookie?.split(';').map(c=>c.trim()).find(c=>c.startsWith('spotera_account='))?.slice(16);
    const account=accountToken?await findSessionAccount(accountToken).catch(error=>{if(publicRead)return null;throw error}):null;
    if(account?.role==='PARTNER'&&!publicRead&&!await approvedMerchant(account.businessId)){
      if(path==='/api/auth/me')return send(200,{authenticated:false});
      return send(403,{message:'An approved venue is required.'});
    }
    const actor=owner?user():account;
    if(path==='/api/auth/me')return send(200,actor?{authenticated:true,user:owner?actor:publicAccount(account!,true)}:{authenticated:false});
    if(path.startsWith('/api/family/requests')){
      if(!account)return send(401,{message:'Sign in to use family requests.'});
      if(path==='/api/family/requests'&&req.method==='GET'){
        const state=(await readCommerce(account.role==='CUSTOMER'?{...accountScope(account.id),familyRequests:by(eq('ownerId',account.id)),familyQuotes:{related:{collection:'familyRequests',field:'id',targetField:'requestId',match:[eq('ownerId',account.id)]}}}:{...accountScope(account.id),familyRequests:{},familyQuotes:by(eq('businessId',account.businessId||'__none__'))})).data;const venue=account.role==='PARTNER'?(await readPublished()).data.businesses?.find((b:any)=>b.id===account.businessId):undefined;
        return send(200,{success:true,...viewFamilyRequests(state,account,venue)});
      }
      if(req.method!=='POST')return send(405,{message:'Invalid request method.'});
      if(path==='/api/family/requests'){
        const input=await body(req,4096);const venues=input.targetVenueId?(await readPublished()).data.businesses||[]:[];return send(201,{success:true,...await transact(state=>createFamilyRequest(state,account,input,Date.now(),venues),{...accountScope(account.id),familyRequests:by(eq('ownerId',account.id)),auditLogs:append()})});
      }
      if(path==='/api/family/requests/quote'){
        if(account.role!=='PARTNER')return send(403,{message:'Business sign-in required.'});
        const venue=(await readPublished()).data.businesses?.find((b:any)=>b.id===account.businessId);if(!venue)return send(403,{message:'Approved venue access required.'});
        const input=await body(req,4096);return send(201,{success:true,...await transact(state=>submitFamilyQuote(state,account,venue,input),{...accountScope(account.id),familyRequests:by(eq('id',input.requestId)),familyQuotes:by(eq('businessId',account.businessId!)),auditLogs:append()})});
      }
      if(path==='/api/family/requests/finish'){
        const input=await body(req,4096);return send(200,{success:true,...await transact(state=>finishFamilyRequest(state,account,input),{...accountScope(account.id),familyRequests:by(eq('id',input.requestId)),familyQuotes:by(eq('requestId',input.requestId)),auditLogs:append()})});
      }
      return send(404,{message:'Request route not found.'});
    }
    if(path==='/api/account/export'&&req.method==='GET'){
      if(!account)return send(401,{message:'Sign in first.'});
      return send(200,{success:true,data:exportAccount((await readCommerce({...bookingListScope(account),familyRequests:by(eq('ownerId',account.id)),familyQuotes:{related:{collection:'familyRequests',field:'id',targetField:'requestId',match:[eq('ownerId',account.id)]}}})).data,account)});
    }
    if(path==='/api/account/delete'&&req.method==='POST'){
      if(!account)return send(401,{message:'Sign in first.'});
      const input=await body(req,4096);
      if(input.confirm!=='DELETE'||typeof input.password!=='string'||input.password.length>128||!await verifyPasswordAsync(input.password,account.hash))return send(403,{message:'Confirm deletion with your current password.'});
      await transact(state=>eraseAccount(state,account),{...bookingListScope({id:account.id,role:'CUSTOMER'}),familyRequests:by(eq('ownerId',account.id)),familyQuotes:{related:{collection:'familyRequests',field:'id',targetField:'requestId',match:[eq('ownerId',account.id)]}},auditLogs:append()});
      res.setHeader('Set-Cookie','spotera_account=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0');return send(200,{success:true});
    }
    if(path==='/api/account/family'&&req.method==='POST'){
      if(!account||account.role!=='CUSTOMER')return send(401,{message:'Sign in as a customer.'});
      const profile=parseFamilyProfile(await body(req));if(!profile)return send(400,{message:'Choose up to 10 child ages between 0 and 17.'});
      await transact(state=>{const own=state.users.find(u=>u.id===account.id&&u.role==='CUSTOMER'&&!u.disabled);if(!own)throw new CommerceError(401,'Sign in again.');own.familyProfile=profile;return true},accountScope(account.id));
      return send(200,{success:true,familyProfile:profile});
    }
    if(path==='/api/auth/social/start'&&req.method==='POST'){
      if(!accountsConfigured)return send(503,{error:'ACCOUNTS_NOT_CONFIGURED'});
      const input=await body(req,1024);
      if(!socialProviders().includes(input.provider)||input.register===true&&input.consent!==true)return send(400,{error:'PROVIDER_UNAVAILABLE'});
      const origin=checkoutOrigin(req.headers.host);
      if(req.headers.origin!==origin)return send(403,{error:'CROSS_ORIGIN_REQUEST'});
      const result=startSocial(input.provider,origin,input.register===true);
      res.setHeader('Set-Cookie',result.cookie);
      return send(200,{url:result.url});
    }
    if(path==='/api/auth/social/callback'&&req.method==='GET'){
      const cookie=req.headers.cookie?.split(';').map(c=>c.trim()).find(c=>c.startsWith(socialCookie+'='))?.slice(socialCookie.length+1);
      res.setHeader('Set-Cookie',clearSocial);
      res.setHeader('Referrer-Policy','no-referrer');
      res.statusCode=303;
      try{
        if(!accountsConfigured||!cookie)throw new Error('Invalid callback');
        const customer=await finishSocial(url.searchParams.get('code')||'',cookie);
        res.setHeader('Set-Cookie',[clearSocial,'spotera_account='+accountCookie(customer)+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800','spotera_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0']);
        res.setHeader('Location','/#profile');
      }catch{res.setHeader('Location','/?social_error=1#auth')}
      return res.end();
    }
    if(path==='/api/auth/register'&&req.method==='POST'){
      if(!accountsConfigured)return send(503,{error:'ACCOUNTS_NOT_CONFIGURED'});
      const input=await body(req);const email=String(input.email||'').trim().toLowerCase();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||typeof input.password!=='string'||input.password.length<12||input.password.length>128||typeof input.name!=='string'||!input.name.trim()||input.name.length>120)return send(400,{message:'Use a valid email, name, and a password of 12–128 characters.'});
      const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();if(!await consumeLoginAttempt('register:'+ip,Date.now(),15))return send(429,{message:'Please wait 15 minutes before trying again.'});
      const passwordHash=await hashPasswordAsync(input.password);
      const created=await transact(state=>{if(state.users.some(u=>u.email===email)||email===process.env.ADMIN_EMAIL)throw new CommerceError(409,'This email is already registered.');const a={id:randomUUID(),email,name:input.name.trim(),phone:String(input.phone||'').slice(0,40),hash:passwordHash,role:'CUSTOMER' as const};state.users.push(a);return a},{users:by(eq('email',email))});
      res.setHeader('Set-Cookie',[`spotera_account=${accountCookie(created)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`,'spotera_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0']);return send(200,{success:true,token:'cookie-session',user:publicAccount(created)});
    }
    if(path==='/api/reviews'&&req.method==='POST'){
      if(!account||account.role!=='CUSTOMER')return send(401,{message:'Sign in as a customer.'});
      const input=await body(req,4096);
      const saved=await transact(state=>{if(!recordRating(state,account,input))throw new CommerceError(409,'Only a redeemed booking owned by you can be rated once.');return true},{bookings:by(eq('id',input.bookingId)),verifiedRatings:by(eq('id',input.bookingId))});
      return send(201,{success:saved});
    }
    if(path==='/api/bookings'&&req.method==='GET'){
      if(!actor)return send(401,{message:'Sign in first.'});
      if(usingPostgres()&&actor.role!=='CUSTOMER'){
        const report=await bookingReport(actor.role==='PARTNER'?(actor.businessId||'__none__'):null,'','all',reportPage(url.searchParams.get('page')));
        return send(200,{success:true,...report,bookings:visibleBookings({...emptyCommerce(),bookings:report.bookings},actor),refundPoints:0,pointsLedger:[]});
      }
      const state=(await readCommerce(bookingListScope(actor))).data;return send(200,{success:true,bookings:visibleBookings(state,actor),refundPoints:state.users.find(u=>u.id===actor.id)?.refundPoints||0,pointsLedger:(state.pointsLedger||[]).filter(l=>l.userId===actor.id)});
    }
    if(path==='/api/bookings'&&req.method==='POST'){
      if(!account)return send(401,{message:'Sign in as a customer to book.'});const input=await body(req);
      if(!Number.isSafeInteger(input.expectedAmountMinor))return send(400,{message:'Refresh the offer to see the current total before checkout.'});
      if(process.env.VERCEL_ENV==='production'||(!input.usePoints&&!paymentsConfigured()))return send(503,{message:'Online payments are not enabled yet. Booking without payment is disabled. Please try again once checkout is available.'});
      const {data}=await readPublished();const deal=data.deals?.find((d:any)=>d.id===input.dealId);
      if(!confirmedOffer(deal)||!capacityConfirmed(deal))return send(409,{message:'This listing is awaiting venue confirmation of booking availability. No booking or payment was made.'});
      const scope={...accountScope(account.id),bookings:by(eq('dealId',deal.id),eq('date',input.date),eq('timeSlot',input.timeSlot)),auditLogs:append(),pointsLedger:append()};
      const checkedReserve=(state:any)=>{const current=state.users.find((u:any)=>u.id===account.id&&!u.disabled&&u.hash===account.hash);if(!current)throw new CommerceError(401,'Sign in again.');return reserve(state,current,deal,input)};
      if(input.usePoints){const booking=await transact(state=>{const b=checkedReserve(state);return payWithPoints(state,b.id,account)},scope);return send(200,{success:true,booking})}
      const booking=await transact(checkedReserve,scope);
      const checkout=await startCheckout(booking,checkoutOrigin(req.headers.host));
      if(!checkout.url||!checkout.url.startsWith('https://checkout.stripe.com/'))throw new CommerceError(503,'Secure checkout is temporarily unavailable.');
      await transact(state=>{const b=state.bookings.find(b=>b.id===booking.id);if(!b||b.status!=='pending_payment'||b.checkoutSessionId||Date.parse(b.createdAt)+300000<=Date.now())throw new CommerceError(409,'Booking no longer available.');b.checkoutSessionId=checkout.id;return true},{bookings:by(eq('id',booking.id))});
      return send(200,{success:true,checkoutUrl:checkout.url,booking:{...booking,checkoutSessionId:checkout.id}});
    }
    if(path==='/api/vip/test'&&req.method==='POST'){
      if(!account||account.role!=='CUSTOMER'||!vipSandboxEnabled())return send(403,{error:'VIP_TEST_UNAVAILABLE'});
      if(!await consumeLoginAttempt('vip-test:'+account.id,Date.now(),20))return send(429,{error:'LIMIT'});
      const input=await body(req,512);
      return send(200,await vipSandbox(account,req.headers.host,input.start===true));
    }
    if(path==='/api/payments/verify'&&req.method==='POST'){
      if(!account)return send(401,{message:'Sign in to verify your booking.'});const input=await body(req);
      if(typeof input.sessionId!=='string'||!/^cs_[A-Za-z0-9_]{10,250}$/.test(input.sessionId))return send(400,{message:'Invalid checkout reference.'});
      const b=(await readCommerce({bookings:by(eq('checkoutSessionId',input.sessionId),eq('userId',account.id))})).data.bookings.find(b=>b.checkoutSessionId===input.sessionId&&b.userId===account.id);if(!b)return send(404,{message:'Checkout not found for this account.'});
      if(!await consumeLoginAttempt('verify:'+account.id,Date.now(),60))return send(429,{message:'Please wait before checking payment again.'});
      const client=settlementClient();
      const checkout=await client.checkout.sessions.retrieve(input.sessionId);
      const booking=await reviewSession(b,checkout,client);
      return send(200,{success:true,paid:booking?.paymentStatus==='paid',expired:booking?.paymentStatus==='expired',booking});
    }
    if(path==='/api/bookings/cancel'&&req.method==='POST'){
      if(!actor)return send(401,{message:'Sign in first.'});const input=await body(req);const booking=await transact(state=>cancel(state,actor,input.id),bookingScope('id',input.id));return send(200,{success:true,booking});
    }
    if(path==='/api/vouchers/redeem'&&req.method==='POST'){
      if(!actor)return send(401,{message:'Sign in first.'});const input=await body(req);const booking=await transact(state=>redeem(state,actor,input.code),{bookings:by(eq('bookingCode',input.code)),auditLogs:append()});return send(200,{success:true,type:'booking',title:booking.dealTitle,customerName:booking.userName,code:booking.bookingCode,message:'Voucher redeemed successfully.',booking});
    }
    if(path==='/api/partner/schedule'&&req.method==='POST'){
      if(!account||account.role!=='PARTNER'||!account.businessId)return send(403,{message:'Approved business sign-in required.'});
      const input=await body(req,8192),schedule=parseMerchantSchedule(input);
      if(!schedule||typeof input.dealId!=='string'||input.dealId.length>160)return send(400,{message:'Enter valid booking days, time slots and capacity.'});
      if(!await updateMerchantSchedule(account.businessId,input.dealId,schedule))return send(404,{message:'Published offer not found for your business.'});
      return send(200,{success:true});
    }
    if(path==='/api/partner/support'){
      if(!account||account.role!=='PARTNER')return send(403,{message:'Business sign-in required.'});
      if(req.method==='GET')return send(200,{tickets:partnerTickets((await readCommerce({...accountScope(account.id),partnerTickets:by(eq('businessId',account.businessId||'__none__'))})).data,account)});
      if(req.method==='POST'){const input=await body(req,4096);return send(201,{ticket:await transact(state=>openTicket(state,account,input),{...accountScope(account.id),partnerTickets:by(eq('businessId',account.businessId||'__none__'))})});}
      return send(405,{message:'Invalid method.'});
    }
    const getBookingReport=async(businessId:string|null,q:string,status:string,page:number)=>usingPostgres()?bookingReport(businessId,q,status,page):process.env.VERCEL_ENV==='production'?null:sandboxBookingReport((await readCommerce({bookings:{}})).data.bookings,businessId,q,status,page);
    const getSalesReport=async(businessId:string|null,from:string,to:string,start:string,end:string)=>usingPostgres()?salesReport(businessId,from,to,start,end):process.env.VERCEL_ENV==='production'?null:sandboxSalesReport((await readCommerce({bookings:{}})).data.bookings,businessId,from,to,start,end);
    if(path==='/api/partner/overview'){
      if(!account||account.role!=='PARTNER')return send(403,{message:'Business sign-in required.'});
      const {data}=await readPublished();const business=data.businesses?.find((b:any)=>b.id===account.businessId&&b.status==='approved');if(!business)return send(403,{message:'Approved business access required.'});
      const report=await getBookingReport(account.businessId||'__none__','','all',reportPage(url.searchParams.get('page')));
      const state=report?{...emptyCommerce(),bookings:report.bookings}:(await readCommerce(bookingListScope(account))).data;
      return send(200,{success:true,...report,business,bookings:visibleBookings(state,account),deals:data.deals?.filter((d:any)=>d.businessId===account.businessId)||[]});
    }
    if(path==='/api/partner/sales'&&req.method==='GET'){
      if(!account||account.role!=='PARTNER'||!account.businessId)return send(403,{message:'Business sign-in required.'});
      if(!usingPostgres()&&process.env.VERCEL_ENV==='production')return send(503,{message:'Sales reporting unavailable.'});
      const {data}=await readPublished();if(!data.businesses?.some((b:any)=>b.id===account.businessId&&b.status==='approved'))return send(403,{message:'Approved business access required.'});
      const report=await getSalesReport(account.businessId,url.searchParams.get('from')||'',url.searchParams.get('to')||'',url.searchParams.get('start')||'00:00',url.searchParams.get('end')||'23:59');
      return report?send(200,{success:true,report}):send(400,{message:'Choose a valid date and time range.'});
    }
    if(path==='/api/auth/forgot-password'&&req.method==='POST'){
      const input=await body(req);
      if(typeof input.email!=='string'||input.email.length>254)return send(400,{message:'Enter a valid email address.'});
      const email=input.email.trim().toLowerCase();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return send(400,{message:'Enter a valid email address.'});
      const generic='If this address has an account, a reset link will be sent.';
      const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown').split(',')[0].trim();
      if(!await consumeLoginAttempt('reset:'+ip+':'+email))return send(429,{message:'Too many attempts. Please try again later.'});
      const origin=recoveryOrigin();
      if(!origin||!accountsConfigured||!process.env.BLOB_READ_WRITE_TOKEN||!process.env.RESEND_API_KEY||!process.env.PASSWORD_RESET_FROM){console.warn('Password recovery delivery is not configured');return send(200,{success:true,message:generic});}
      try{
      const target=email===process.env.ADMIN_EMAIL
        ? configured && !process.env.ADMIN_PASSWORD_RECOVERY_HASH && {id:user().id,hash:await adminPasswordHash()}
        : (await readCommerce({users:by(eq('email',email))})).data.users.find(u=>u.email===email&&!u.disabled);
      if(!target)return send(200,{success:true,message:generic});
      const version=credentialVersion(target.id,target.hash);
      const token=randomBytes(32).toString('hex'),id=createHash('sha256').update(token).digest('hex');
      await put(authStoragePath('resets/'+id+'.json'),JSON.stringify({email,version,expires:Date.now()+15*60*1000,used:false}),{access:'private',addRandomSuffix:false,allowOverwrite:false,contentType:'application/json',cacheControlMaxAge:0});
      const link=origin+'/?reset_token='+encodeURIComponent(token)+'#auth';
      const sent=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(8000),redirect:'error',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.PASSWORD_RESET_FROM,to:[email],subject:'Reset your SpoteraDeals password',text:'Use this link to reset your password. It expires in 15 minutes: '+link})});
      if(!sent.ok)console.error('Password reset email delivery failed',sent.status);
      }catch(error){console.error('Password recovery delivery unavailable',error instanceof Error?error.name:'unknown')}
      return send(200,{success:true,message:generic});
    }
    if(path==='/api/auth/reset-password'&&req.method==='POST'){
      const input=await body(req);
      if(typeof input.token!=='string'||!/^[a-f0-9]{64}$/.test(input.token)||typeof input.password!=='string'||input.password.length<12||input.password.length>128)return send(400,{message:'Invalid reset link or password. Use 12–128 characters.'});
      const id=createHash('sha256').update(input.token).digest('hex');
      const record=await get(authStoragePath('resets/'+id+'.json'),{access:'private',useCache:false});
      if(!record||record.statusCode!==200)return send(400,{message:'This reset link is invalid or expired.'});
      const data=JSON.parse(await new Response(record.stream).text());
      if(data.used!==false||!Number.isSafeInteger(data.expires)||data.expires<=Date.now()||typeof data.version!=='string'||typeof data.email!=='string')return send(400,{message:'This reset link is invalid or expired.'});
      const hash=await hashPasswordAsync(input.password);
      // Conditional write ensures only one concurrent request can consume a token.
      try{await put(authStoragePath('resets/'+id+'.json'),JSON.stringify({...data,used:true}),{access:'private',addRandomSuffix:false,allowOverwrite:true,ifMatch:record.blob.etag.replace(/^W\//,''),contentType:'application/json',cacheControlMaxAge:0})}
      catch{return send(400,{message:'This reset link has already been used.'})}
      if(data.email===process.env.ADMIN_EMAIL){
        const current=await adminPasswordRecord();
        if(!configured||process.env.ADMIN_PASSWORD_RECOVERY_HASH||data.version!==credentialVersion(user().id,current.hash))return send(400,{message:'This reset link is invalid or expired.'});
        await saveAdminPassword(hash,current.etag);
      }else{
        await transact(state=>{const account=state.users.find(u=>u.email===data.email&&!u.disabled);if(!account||data.version!==credentialVersion(account.id,account.hash))throw new CommerceError(400,'This reset link is invalid or expired.');account.hash=hash;return true},{users:by(eq('email',data.email))});
      }
      return send(200,{success:true,message:'Password updated. You can now sign in.'});
    }
    if(path==='/api/auth/login'&&req.method==='POST'){
      if(!accountsConfigured)return send(503,{error:'ACCOUNTS_NOT_CONFIGURED'});
      const input=await body(req);
      if(typeof input.email!=='string'||typeof input.password!=='string'||input.email.length>254||input.password.length>1024)return send(400,{error:'INVALID_INPUT'});
      const ip=String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
      const attempt=await reserveLoginAttempt('login:'+ip+':'+input.email.trim().toLowerCase());
      const ipAttempt=attempt?await reserveLoginAttempt('login-ip:'+ip,Date.now(),80):null;
      if(!attempt||!ipAttempt){if(attempt)await attempt.release();res.setHeader('Retry-After','900');return send(429,{error:'TOO_MANY_ATTEMPTS',message:'Please wait 15 minutes before trying again.'})}
      const verifyLogin=async(hash:unknown)=>{try{return await verifyPasswordAsync(input.password,hash)}catch(error){if(error instanceof Error&&error.message==='PASSWORD_WORK_BUSY')await Promise.all([attempt.release(),ipAttempt.release()]);throw error}};
      if(input.email.trim().toLowerCase()!==process.env.ADMIN_EMAIL){
        const a=(await readCommerce({users:by(eq('email',input.email.trim().toLowerCase()))})).data.users.find(u=>u.email===input.email.trim().toLowerCase()&&!u.disabled);
        if(!a||!await verifyLogin(a.hash)||(a.role==='PARTNER'&&!await approvedMerchant(a.businessId)))return send(401,{message:'Incorrect email or password.'});
        await Promise.all([attempt.release(),ipAttempt!.release()]);
        res.setHeader('Set-Cookie',[`spotera_account=${accountCookie(a)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`,'spotera_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0']);return send(200,{success:true,token:'cookie-session',user:publicAccount(a,true)});
      }
      if(!configured)return send(503,{error:'ADMIN_NOT_CONFIGURED'});
      const hash=await adminPasswordHash();
      const valid=await verifyLogin(hash);
      if(!valid||input.email.trim().toLowerCase()!==process.env.ADMIN_EMAIL)return send(401,{error:'INVALID_CREDENTIALS',message:'Incorrect email or password.'});
      await Promise.all([attempt.release(),ipAttempt!.release()]);
      res.setHeader('Set-Cookie',[`spotera_admin=${issueAdminSession(process.env.ADMIN_EMAIL!,Date.now(),hash)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`,'spotera_account=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0']);
      return send(200,{success:true,token:'cookie-session',user:user()});
    }
    if(path==='/api/auth/change-password'&&req.method==='POST'){
      if(!owner&&!account)return send(401,{error:'AUTHENTICATION_REQUIRED'});
      const input=await body(req);if(typeof input.newPassword!=='string'||input.newPassword.length<12||input.newPassword.length>128)return send(400,{message:'Use a password between 12 and 128 characters.'});
      if(typeof input.currentPassword!=='string'||input.currentPassword.length>1024)return send(403,{message:'Enter your current password.'});
      const current=owner?await adminPasswordRecord():null;
      const credential=owner?(process.env.ADMIN_PASSWORD_RECOVERY_HASH||current!.hash):account!.hash;
      const attempt=await reserveLoginAttempt('password-change:'+actor!.id);
      if(!attempt)return send(429,{message:'Too many attempts. Please try again later.'});
      if(!await verifyPasswordAsync(input.currentPassword,credential))return send(403,{message:'Incorrect current password.'});
      await attempt.release();
      const hash=await hashPasswordAsync(input.newPassword);
      if(!owner&&account){
        const updated=await transact(state=>{const a=state.users.find(u=>u.id===account.id&&!u.disabled);if(!a||a.hash!==account.hash)throw new CommerceError(409,'Sign in again.');a.hash=hash;return a},accountScope(account.id));
        res.setHeader('Set-Cookie',`spotera_account=${accountCookie(updated)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`);return send(200,{success:true});
      }
      await saveAdminPassword(hash,current!.etag);
      res.setHeader('Set-Cookie',`spotera_admin=${issueAdminSession(process.env.ADMIN_EMAIL!,Date.now(),hash)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`);
      return send(200,{success:true});
    }
    if(path==='/api/media'  && req.method==='GET'){
      const name=url.searchParams.get('name')||'';if(!/^[a-f0-9-]{36}\.(jpg|png|webp|mp4|webm)$/.test(name))return send(404,{error:'NOT_FOUND'});
      const file=await get(contentPath(`media/${name}`),{access:'private'});if(!file||file.statusCode!==200)return send(404,{error:'NOT_FOUND'});
      res.setHeader('Content-Type',file.blob.contentType);res.setHeader('Cache-Control','public, max-age=3600');res.end(Buffer.from(await new Response(file.stream).arrayBuffer()));return;
    }
    if(path==='/api/intro-config'&&req.method==='GET'){const {data}=await readPublished();return send(200,{success:true,intro:restoreOriginalIntro(data.intro)||null});}
    if(path==='/api/app-config'&&req.method==='GET'){
      if(!process.env.BLOB_READ_WRITE_TOKEN)return send(503,{success:false,error:'CONTENT_STORE_UNAVAILABLE'});
      if(!owner)return send(200,await loadPublicCatalog());
      const {data,etag}=await readPublished();
      if(data.intro)data.intro=restoreOriginalIntro(data.intro)!;
      if(Array.isArray(data.deals)){
        // CMS and seed ratings are not trusted: only paid, redeemed bookings contribute.
        let summaries=new Map<string,any>();try{summaries=usingPostgres()?await postgresRatingSummary():ratingSummary((await readCommerce()).data)}catch{/* Catalog remains available during commerce outages. */}
        data.deals=data.deals.filter((d:any)=>owner||d.isPublished!==false).map((d:any)=>({...publicDealTrust(d),...summaries.get(d.id)}));
      }
      if(!owner){delete data.media;if(Array.isArray(data.businesses))data.businesses=data.businesses.map(publicBusinessTrust)}
      return send(200,{success:true,...data,...(owner?{contentVersion:etag??null}:{}),deals:data.deals??[],businesses:data.businesses??[]});
    }
    if(path.startsWith('/api/admin/')){
      if(!owner)return send(401,{error:'AUTHENTICATION_REQUIRED'});
      if(path==='/api/admin/database-migrate'&&req.method==='POST'){if(process.env.SPOTERA_ALLOW_MIGRATION!=='true')return send(404,{message:'Migration not enabled.'});const input=await body(req,4096);if(input.confirm!=='MIGRATE COMMERCE')return send(400,{message:'Confirm the migration.'});const result=await prepareDatabaseMigration();return send(200,{success:true,...result});}
      if(path==='/api/admin/backups'&&req.method==='GET')return send(200,{success:true,backups:await listSnapshots()});
      if(path==='/api/admin/backups/create'&&req.method==='POST'){
        const input=await body(req,4096);const snapshot=await createSnapshot(String(input.description||'Manual backup'));return send(201,{success:true,snapshot});
      }
      if(path==='/api/admin/backups/restore'&&req.method==='POST'){
        const input=await body(req,4096);if(!validSnapshotId(input.backupId)||input.confirm!=='RESTORE CONTENT')return send(400,{message:'Confirm content rollback.'});
        await restoreContent(input.backupId);return send(200,{success:true,message:'Website content restored. Live transactions and accounts have not changed.'});
      }
      if(path==='/api/admin/merchant-applications'){
        if(req.method==='GET')return send(200,{success:true,applications:((await readCommerce({merchantApplications:{limit:200}})).data.merchantApplications||[]).slice(0,200)});
        if(req.method==='POST'){const input=await body(req,4096);await transact(state=>{const application=state.merchantApplications?.find(a=>a.id===input.id);if(!application)throw new CommerceError(404,'Application not found.');application.status='reviewed';return true},{merchantApplications:by(eq('id',input.id))});return send(200,{success:true});}
      }
      if(path==='/api/admin/security-check'&&req.method==='GET'){
        const checks=usingPostgres()?await securityReport():null;
        const legacy=checks?null:(await readCommerce({users:{},bookings:{}})).data;
        const {data:catalog}=await readPublished();
        const activeOffers=(catalog.deals||[]).filter((d:any)=>d.isPublished!==false);
        return send(200,{success:true,checks:[
          {label:'Owner authentication and private storage',ok:configured},
          {label:'Active business accounts assigned to a venue',ok:checks?.businessAccess??legacy!.users.filter(u=>u.role==='PARTNER'&&!u.disabled).every(u=>!!u.businessId)},
          {label:'Unpaid reservations cannot have active QR codes',ok:checks?.unpaidPasses??legacy!.bookings.every(b=>['paid','paid_points'].includes(b.paymentStatus)||!b.bookingCode)},
          {label:'Published offers with merchant-confirmed commercial terms ('+activeOffers.filter(confirmedOffer).length+'/'+activeOffers.length+')',ok:activeOffers.length>0&&activeOffers.every(confirmedOffer)},
          {label:'Payment provider configured',ok:paymentsConfigured()},
        ]});
      }
      if(path==='/api/admin/account-access'&&req.method==='POST'){
        const input=await body(req,4096);if(typeof input.disabled!=='boolean')return send(400,{message:'Choose an access state.'});
        await transact(state=>{const account=state.users.find(u=>u.id===input.id);if(!account)throw new CommerceError(404,'Account not found.');account.disabled=input.disabled;state.auditLogs.unshift({id:randomUUID(),action:input.disabled?'ACCOUNT_DISABLED':'ACCOUNT_ENABLED',actorId:'spotera-owner',at:new Date().toISOString()});return true},{users:by(eq('id',input.id)),auditLogs:append()});return send(200,{success:true});
      }
      if(path==='/api/admin/users'&&req.method==='GET'){
        const q=reportQuery(url.searchParams.get('q')),page=reportPage(url.searchParams.get('page'));
        const result=usingPostgres()?await accountPage(q,page):null;
        const accounts=result?result.accounts:(await readCommerce({users:{}})).data.users.filter(a=>!q||a.email.toLowerCase().includes(q)||a.name.toLowerCase().includes(q)).slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE+1);
        return send(200,{success:true,roleManagement:false,page,hasMore:result?.hasMore??accounts.length>PAGE_SIZE,users:[...(page===0&&(!q||String(user().email||'').toLowerCase().includes(q)||user().name.toLowerCase().includes(q))?[user()]:[]),...accounts.slice(0,PAGE_SIZE).map(a=>publicAccount(a))]});
      }
      if(path==='/api/admin/audit-logs'&&req.method==='GET'){
        if(usingPostgres())return send(200,{success:true,logs:await auditPage(url.searchParams.get('status'),url.searchParams.get('action'),url.searchParams.get('actor'),process.env.ADMIN_EMAIL||'',Math.max(1,Math.min(200,Math.floor(Number(url.searchParams.get('limit'))||200))))});
        const state=(await readCommerce({users:{},auditLogs:{}})).data;
        const accountsById=new Map(state.users.map(a=>[a.id,a]));
        let logs=state.auditLogs.map(event=>{const account=accountsById.get(event.actorId);return {...event,timestamp:event.at,actorEmail:event.actorId==='spotera-owner'?process.env.ADMIN_EMAIL:account?.email||event.actorId,role:account?.role||'ADMIN',status:'SUCCESS',resource:event.bookingId?'booking':undefined,resourceId:event.bookingId}});
        const status=url.searchParams.get('status'),action=url.searchParams.get('action'),actor=url.searchParams.get('actor')?.toLowerCase();
        if(status)logs=logs.filter(l=>l.status===status);if(action)logs=logs.filter(l=>l.action===action);if(actor)logs=logs.filter(l=>String(l.actorEmail).toLowerCase().includes(actor));
        return send(200,{success:true,logs:logs.slice(0,Math.max(1,Math.min(200,Math.floor(Number(url.searchParams.get('limit'))||200))))});
      }
      if(path==='/api/admin/upload-media'&&req.method==='POST'){
        const input=await body(req);const ext:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm'};
        if(!ext[input.contentType]||typeof input.base64!=='string'||!/^[A-Za-z0-9+/]*={0,2}$/.test(input.base64))return send(400,{error:'INVALID_MEDIA'});
        const bytes=Buffer.from(input.base64,'base64');if(bytes.length>2_500_000)return send(413,{error:'FILE_TOO_LARGE',message:'Maximum file size is 2.5 MB. Use an HTTPS link for larger videos.'});
        const name=`${randomUUID()}.${ext[input.contentType]}`;await put(contentPath(`media/${name}`),bytes,{access:'private',addRandomSuffix:false,contentType:input.contentType});
        return send(200,{success:true,url:`/api/media?name=${name}`});
      }
      if(path==='/api/admin/content'&&req.method==='POST'){
        const input=await body(req);const patch=input.data;
        if(!patch||typeof patch!=='object'||Array.isArray(patch)||!Object.keys(patch).every(k=>(CMS_SCOPES as readonly string[]).includes(k))||!safeContent(patch))return send(400,{error:'INVALID_CONTENT'});
        if(input.version!==null&&typeof input.version!=='string')return send(409,{message:'Reload shared content before publishing.'});
        try{const version=await writeContents(patch,input.version);return send(200,{success:true,contentVersion:version});}catch(e){if(e instanceof ContentConflict)return send(409,{message:e.message});throw e}
      }
      if(path.startsWith('/api/admin/content/')){
        const scope=path.slice('/api/admin/content/'.length);if(!(CMS_SCOPES as readonly string[]).includes(scope))return send(400,{error:'INVALID_SCOPE'});
        if(req.method==='GET')return send(200,{success:true,data:await readContent(scope)});
        const input=await body(req);if(input.data===undefined||!safeContent(input.data))return send(400,{error:'INVALID_CONTENT'});
        await writeContent(scope,input.data);return send(200,{success:true,scope});
      }
      if(path==='/api/admin/business-access'&&req.method==='POST'){
        const input=await body(req);if(typeof input.disabled!=='boolean')return send(400,{message:'Choose an access state.'});await transact(state=>{const account=state.users.find(u=>u.id===input.id&&u.role==='PARTNER');if(!account)throw new CommerceError(404,'Business account not found.');account.disabled=input.disabled;return true},{users:by(eq('id',input.id))});return send(200,{success:true});
      }
      if(path==='/api/admin/business-account'&&req.method==='POST'){
        const input=await body(req);const email=String(input.email||'').trim().toLowerCase();const {data}=await readPublished();
        if(!await approvedMerchant(input.businessId)||!/^\S+@\S+\.\S+$/.test(email)||email===process.env.ADMIN_EMAIL||typeof input.password!=='string'||input.password.length<12||input.password.length>128)return send(400,{message:'Select an approved business, valid email, and a password of 12–128 characters.'});
        const passwordHash=await hashPasswordAsync(input.password);
        const a=await transact(state=>{const existing=state.users.find(u=>u.email===email);if(existing&&existing.role!=='PARTNER')throw new CommerceError(409,'That email belongs to a customer.');if(existing){existing.hash=passwordHash;existing.businessId=input.businessId;existing.disabled=false;return existing}const created={id:randomUUID(),email,name:data.businesses.find((b:any)=>b.id===input.businessId).name,hash:passwordHash,role:'PARTNER' as const,businessId:input.businessId};state.users.push(created);return created},{users:by(eq('email',email))});return send(200,{success:true,user:publicAccount(a)});
      }
      if(path==='/api/admin/partner-support'){
        if(req.method==='GET')return send(200,{tickets:((await readCommerce({partnerTickets:{limit:200}})).data.partnerTickets||[]).slice(0,200)});
        if(req.method==='POST'){const input=await body(req,4096);return send(200,{ticket:await transact(state=>replyTicket(state,input),{partnerTickets:by(eq('id',input.id))})});}
        return send(405,{message:'Invalid method.'});
      }
      if(path==='/api/admin/requests'&&req.method==='GET'){
        const state=(await readCommerce({familyRequests:{limit:200},familyQuotes:{related:{collection:'familyRequests',field:'id',targetField:'requestId',match:[],limit:200}}})).data;
        const quotesByRequest=new Map<string,NonNullable<typeof state.familyQuotes>>();
        for(const quote of state.familyQuotes||[]){const quotes=quotesByRequest.get(quote.requestId)||[];quotes.push(quote);quotesByRequest.set(quote.requestId,quotes)}
        return send(200,{requests:(state.familyRequests||[]).slice(0,200).map(({ownerId,...r})=>({...r,quotes:quotesByRequest.get(r.id)||[]}))});
      }
      if(path==='/api/admin/bookings'&&req.method==='GET'){
        if(!usingPostgres()&&process.env.VERCEL_ENV==='production')return send(503,{message:'Scalable reports require the database.'});
        const status=url.searchParams.get('status')||'all';
        if(!['all','confirmed','redeemed'].includes(status))return send(400,{message:'Invalid status.'});
        const report=await getBookingReport(null,reportQuery(url.searchParams.get('q')),status,reportPage(url.searchParams.get('page')));if(!report)return send(503,{message:'Reports unavailable.'});
        return send(200,{success:true,...report,bookings:visibleBookings({...emptyCommerce(),bookings:report.bookings},user())});
      }
      if(path==='/api/admin/sales'&&req.method==='GET'){
        if(!usingPostgres()&&process.env.VERCEL_ENV==='production')return send(503,{message:'Scalable reports require the database.'});
        const report=await getSalesReport(null,url.searchParams.get('from')||'',url.searchParams.get('to')||'',url.searchParams.get('start')||'00:00',url.searchParams.get('end')||'23:59');
        return report?send(200,{success:true,report}):send(400,{message:'Choose a valid date and time range.'});
      }
      if(path==='/api/admin/overview'&&req.method==='GET'&&usingPostgres()){
        const report=await bookingReport(null,'','all',reportPage(url.searchParams.get('page')));
        const {rows:[count]}=await dbPool().query('select count(*)::int as total from spotera.users where environment=$1',[process.env.VERCEL_ENV==='production'?'production':'sandbox']);
        const {rows:partners}=await dbPool().query("select data from spotera.users where environment=$1 and data->>'role'='PARTNER' order by id limit 100",[process.env.VERCEL_ENV==='production'?'production':'sandbox']);
        return send(200,{success:true,...report,adminSubRole:'SUPER_ADMIN',stats:{...report.stats,totalUsers:Number(count.total)+1,activeVouchers:report.stats.confirmed,redeemedVouchers:report.stats.redeemed,totalBackups:0},users:partners.map(r=>publicAccount(r.data)),vouchers:[],bookings:visibleBookings({...emptyCommerce(),bookings:report.bookings},user()),auditLogs:[],backups:[]});
      }
      if(path==='/api/admin/overview'){const state=(await readCommerce({users:{},bookings:{},auditLogs:{}})).data;return send(200,{success:true,adminSubRole:'SUPER_ADMIN',stats:{totalUsers:state.users.length+1,activeVouchers:state.bookings.filter(b=>b.status==='confirmed'&&['paid','paid_points'].includes(b.paymentStatus)).length,redeemedVouchers:state.bookings.filter(b=>b.status==='redeemed').length,totalBookings:state.bookings.length,totalBackups:0},users:[user(),...state.users.map(a=>publicAccount(a))],vouchers:[],bookings:visibleBookings(state,user()),auditLogs:state.auditLogs,backups:[]})}
      return send(501,{error:'SERVICE_NOT_CONFIGURED',message:'This account feature is not configured.'});
    }
    return send(503,{success:false,error:'Account services are not configured yet. Please continue as a guest.'});
  }catch(error){if(error instanceof Error&&error.message==='PASSWORD_WORK_BUSY'){res.setHeader('Retry-After','5');return send(503,{success:false,message:'Many sign-ins are in progress. Please try again in a few seconds.'})}if(error instanceof Error&&error.message==='TOO_LARGE')return send(413,{success:false,message:'Request too large.'});if(error instanceof SyntaxError)return send(400,{success:false,message:'Invalid JSON.'});if(error instanceof Error&&error.message==='INVALID_DATABASE_FILTER')return send(400,{success:false,message:'Invalid request reference.'});if((error as {code?:string})?.code==='23505')return send(409,{success:false,message:'This record already exists or has been processed.'});if(error instanceof CommerceError)return send(error.status,{success:false,message:error.message});console.error('CMS request failed',error instanceof Error?error.name:'unknown');return send(error instanceof Error&&error.message==='TOO_LARGE'?413:503,{success:false,error:'SERVICE_UNAVAILABLE',message:'Could not complete the request. Please try again.'})}
}

