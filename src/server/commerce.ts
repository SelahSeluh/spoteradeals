import {usingPostgres,readPostgres,transactPostgres,importBlobSnapshot,dbPool,type Scope,by,eq} from './postgresCommerce.js';
import {cancellationAllowed} from '../utils/cancellationPolicy.js';
import type {FamilyRequest,FamilyQuote} from './familyRequests.js';
import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {randomBytes,randomUUID,createHmac,timingSafeEqual} from 'node:crypto';
import {readStoredJson} from './storedJson.js';
import {bookingTimeSlots,validBookingSchedule} from '../utils/bookingSchedule.js';
import {isOfferAvailable} from '../utils/offerAvailability.js';
import type {Booking,FamilyProfile} from '../types.js';
export type StoredBooking=Booking & {businessId?:string;amountMinor:number;currency:string;refundPolicyVersion:string;refundPolicyAcceptedAt:string;checkoutSessionId?:string};
export type Account={id:string;socialId?:string;vipCheckoutId?:string;vipUntil?:number;email:string;name:string;role:'CUSTOMER'|'PARTNER';businessId?:string;hash:string;phone?:string;disabled?:boolean;refundPoints?:number;walletReviewRequired?:boolean;familyProfile?:FamilyProfile};
export type Commerce={verifiedRatings?:import("./verifiedRatings.js").VerifiedRating[];merchantApplications?:import("./merchantApplications.js").MerchantApplication[];partnerTickets?:import("./partnerSupport.js").PartnerTicket[];users:Account[];bookings:any[];auditLogs:any[];pointsLedger?:any[];familyRequests?:FamilyRequest[];familyQuotes?:FamilyQuote[];paymentReversals?:{intent:string;kind:string;eventId:string;at:string}[]};
export const emptyCommerce=():Commerce=>({users:[],bookings:[],auditLogs:[]});
export function publicAccount(account:Account,includeFamily=false){const {hash,familyProfile,socialId,vipCheckoutId,vipUntil,...safe}=account;return {...safe,...(includeFamily?{familyProfile:familyProfile||null}:{}),membership:process.env.VERCEL_ENV==='preview'&&vipUntil&&vipUntil>Date.now()?'VIP Family Pass':'Free'}}
// Preview and production can share a Blob store. Never write test bookings into live records.
export function commercePath(){
 return process.env.VERCEL_ENV==='production'?'operations/state.json':'sandbox/operations/state.json';
}
export async function readBlobCommerce(){const current=await readStoredJson<Commerce & {migrationFrozen?:boolean}>(commercePath(),emptyCommerce);if(!Array.isArray(current.data.users)||!Array.isArray(current.data.bookings)||!Array.isArray(current.data.auditLogs))throw new Error('INVALID_COMMERCE_DATA');return current}
// Each mutation rereads after a conflict. A failed write never reports a successful redemption.
export async function readCommerce(scope?:Scope){if(usingPostgres())return {data:await readPostgres(scope),etag:undefined};return readBlobCommerce()}
export async function transact<T>(change:(state:Commerce)=>T,scope?:Scope){if(usingPostgres())return transactPostgres(change,scope);for(let attempt=0;attempt<6;attempt++){const current=await readBlobCommerce();if(current.data.migrationFrozen)throw new CommerceError(503,'Account maintenance in progress. Please try again shortly.');const result=change(current.data);try{await put(commercePath(),JSON.stringify(current.data),{access:'private',addRandomSuffix:false,allowOverwrite:!!current.etag,contentType:'application/json',cacheControlMaxAge:0,...(current.etag?{ifMatch:current.etag}:{})});return result}catch(error){if(attempt===5||(!(error instanceof BlobPreconditionFailedError)&&current.etag))throw error}}throw new Error('CONFLICT')}
export class CommerceError extends Error{constructor(public status:number,message:string){super(message)}}
export function sessionAccountId(token:string,now=Date.now()):string|null{try{if(token.length>2048)return null;const [payload,sig,...extra]=token.split('.');if(extra.length||!payload||!sig||!(/^[A-Za-z0-9_-]{43}$/.test(sig)))return null;const {id,exp}=JSON.parse(Buffer.from(payload,'base64url').toString());return typeof id==='string'&&id.length>0&&id.length<=256&&Number.isFinite(exp)&&exp>now&&exp<=now+28800000?id:null}catch{return null}}
export async function findSessionAccount(token:string){const id=sessionAccountId(token);if(!id)return null;return verifyAccountCookie(token,(await readCommerce({users:by(eq('id',id))})).data.users)}
export async function prepareDatabaseMigration(){
 // Freeze is an ETag-guarded transition on the original store; old Blob transactions cannot overwrite it.
 await dbPool().query('select 1 from spotera.migration_state limit 1');
 const current=await readBlobCommerce();
 if(!current.data.migrationFrozen){
   await put(commercePath(),JSON.stringify({...current.data,migrationFrozen:true}),{access:'private',addRandomSuffix:false,allowOverwrite:!!current.etag,contentType:'application/json',cacheControlMaxAge:0,...(current.etag?{ifMatch:current.etag}:{})});
 }
 const frozen=await readBlobCommerce();if(!frozen.data.migrationFrozen)throw new Error('SOURCE_NOT_FROZEN');
 const {migrationFrozen,...snapshot}=frozen.data;
 return importBlobSnapshot(snapshot);
}
export function accountCookie(account:Account,now=Date.now()){if(!process.env.ADMIN_SESSION_SECRET||!account.hash)throw new Error('SESSION_NOT_CONFIGURED');const payload=Buffer.from(JSON.stringify({id:account.id,exp:now+28800000})).toString('base64url');return `${payload}.${createHmac('sha256',`${commercePath()}:${process.env.ADMIN_SESSION_SECRET}:${account.hash}`).update(payload).digest('base64url')}`}
export function verifyAccountCookie(token:string,users:Account[],now=Date.now()){try{if(!process.env.ADMIN_SESSION_SECRET||token.length>2048)return null;const [payload,sig,...extra]=token.split('.');if(extra.length||!sig)return null;const data=JSON.parse(Buffer.from(payload,'base64url').toString());const account=users.find(u=>u.id===data.id&&!u.disabled);if(!account||typeof data.exp!=='number'||!Number.isFinite(data.exp)||data.exp<=now||data.exp>now+28800000)return null;const expected=accountCookie(account,data.exp-28800000).split('.')[1];const a=Buffer.from(sig),b=Buffer.from(expected);return a.length===b.length&&timingSafeEqual(a,b)?account:null}catch{return null}}
export function visibleBookings(state:Commerce,actor:{id:string;role:string;businessId?:string},now=Date.now()){return state.bookings.filter(b=>actor.role==='ADMIN'||actor.role==='PARTNER'&&!!actor.businessId&&b.businessId===actor.businessId||actor.role==='CUSTOMER'&&b.userId===actor.id).map(b=>{const noShow=b.status==='confirmed'&&['paid','paid_points'].includes(b.paymentStatus)&&b.date<new Date(now+4*3600000).toISOString().slice(0,10);return {...b,status:noShow?'no_show':b.status==='confirmed'&&!['paid','paid_points'].includes(b.paymentStatus)?'pending_payment':b.status,...(noShow||!['paid','paid_points'].includes(b.paymentStatus)||b.status!=='confirmed'?{bookingCode:'',qrCodeData:''}:{})}})}
// A checkout that never reached session binding cannot be paid through our UI.
function staleSetup(b:StoredBooking,now:number){
 return b.status==='pending_payment' && b.paymentStatus==='unpaid' && !b.checkoutSessionId &&
   Date.parse(b.createdAt)+5*60_000<=now;
}
export function remainingForSlot(state:Commerce,deal:any,date:string,slot:string,now=Date.now()):number|null{
 const capacity=deal.bookingSlotCapacity;
 if(capacity==null)return null;
 if(!Number.isSafeInteger(capacity)||capacity<1||capacity>10000)throw new CommerceError(409,'Offer capacity configuration is invalid.');
 const occupied=state.bookings.filter(b=>!staleSetup(b,now)&&b.dealId===deal.id&&b.date===date&&b.timeSlot===slot&&['pending_payment','confirmed','redeemed','completed'].includes(b.status)).reduce((n,b)=>n+(deal.priceMode==='guest'?Math.max(1,Number(b.childrenCount)||1):1),0);
 return Math.max(0,capacity-occupied);
}
export function publicSlotAvailability(state:Commerce,deal:any,date:string,now=Date.now()){
 const today=new Date(now+4*3600000).toISOString().slice(0,10);
 if(!deal||!isOfferAvailable(deal,now))throw new CommerceError(404,'Offer unavailable.');
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date<today||date<(deal.startDate||'').slice(0,10)||date>deal.expiryDate?.slice(0,10))throw new CommerceError(400,'Choose a valid date.');
 return bookingTimeSlots(deal).filter(slot=>validBookingSchedule(deal,date,slot)).map(slot=>({slot,remaining:remainingForSlot(state,deal,date,slot,now)}));
}
export function reserve(state:Commerce,actor:Account,deal:any,input:any,now=Date.now()){
 if(actor.role!=='CUSTOMER')throw new CommerceError(403,'Only customers can reserve an offer.');
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Dubai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
 if(!deal||!isOfferAvailable(deal,now))throw new CommerceError(409,'This offer is unavailable.');
 if(typeof input.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(input.date)||Number.isNaN(Date.parse(input.date))||new Date(input.date).toISOString().slice(0,10)!==input.date||input.date<today||input.date<(deal.startDate||'').slice(0,10)||input.date>deal.expiryDate?.slice(0,10))throw new CommerceError(400,'Choose an available booking date.');
 const guests=Number(input.childrenCount);if(!Number.isInteger(guests)||guests<1||guests>50)throw new CommerceError(400,'Choose between 1 and 50 guests.');
 if(typeof input.timeSlot!=='string'||!input.timeSlot.trim()||input.timeSlot.length>80)throw new CommerceError(400,'Choose a booking time.');
 if(!validBookingSchedule(deal,input.date,input.timeSlot))throw new CommerceError(400,'Choose a published venue time and valid day.');
 if(!deal.businessId)throw new CommerceError(409,'This offer has no assigned venue. Please contact support.');
 if(!Number.isFinite(deal.discountPrice)||deal.discountPrice<0)throw new CommerceError(409,'Offer price unavailable.');
 if(input.refundPolicyVersion!=='points-v1')throw new CommerceError(400,'Please accept the points-credit cancellation policy before checkout.');
 // Check inventory inside the same optimistic transaction that creates the reservation.
 const remaining=remainingForSlot(state,deal,input.date,input.timeSlot,now);
 for(const b of state.bookings)if(staleSetup(b,now)){
   b.status='cancelled';b.paymentStatus='expired';
 }
 if(remaining!==null&&(deal.priceMode==='guest'?guests:1)>remaining)throw new CommerceError(409,'Not enough availability for this date and time. Choose another slot or quantity.');
 // Run after stale setup cleanup and within the same serializable slot read.
 // A retried checkout must not reserve twice, even if inventory is plentiful.
 if(state.bookings.some(b=>b.userId===actor.id && b.dealId===deal.id && b.date===input.date &&
    b.timeSlot===input.timeSlot && b.childrenCount===guests &&
    ['pending_payment','confirmed','redeemed','completed'].includes(b.status)))
   throw new CommerceError(409,'You already have a matching reservation. Check your bookings before trying again.');
 const id=randomUUID();
 const amountMinor=Math.round(deal.discountPrice*(deal.priceMode==='guest'?guests:1)*100);
 if(!Number.isSafeInteger(amountMinor)||amountMinor<200||amountMinor>10000000)throw new CommerceError(409,'This offer is not available for online payment.');
 if(input.expectedAmountMinor!==undefined&&input.expectedAmountMinor!==amountMinor)throw new CommerceError(409,'The total has changed. Refresh the offer and review the price before checkout.');
 const booking:StoredBooking={id,dealId:deal.id,businessId:deal.businessId,dealTitle:deal.title,businessName:deal.businessName,userId:actor.id,userName:actor.name,userEmail:actor.email,userPhone:actor.phone||'',date:input.date,timeSlot:input.timeSlot,childrenCount:guests,packageSelected:deal.title,totalPrice:amountMinor/100,amountMinor,currency:'aed',status:'pending_payment',bookingCode:'',qrCodeData:'',createdAt:new Date(now).toISOString(),paymentStatus:'unpaid',refundPolicyVersion:'points-v1',refundPolicyAcceptedAt:new Date(now).toISOString()};
 state.bookings.unshift(booking);state.auditLogs.unshift({id:randomUUID(),action:'BOOKING_CREATED',actorId:actor.id,bookingId:id,at:booking.createdAt});return booking;
}
export function redeem(state:Commerce,actor:{id:string;role:string;businessId?:string},code:unknown,now=Date.now()){
 if(!['ADMIN','PARTNER'].includes(actor.role))throw new CommerceError(403,'Only an admin or the assigned business can redeem.');
 if(typeof code!=='string'||!code.trim()||code.length>256)throw new CommerceError(400,'Invalid voucher: it cannot be redeemed.');
 const booking=state.bookings.find(b=>b.bookingCode===code);if(!booking||actor.role==='PARTNER'&&(!actor.businessId||booking.businessId!==actor.businessId))throw new CommerceError(404,'Voucher not found for your business.');
 if(booking.status!=='confirmed')throw new CommerceError(409,`Voucher is ${booking.status}. It cannot be redeemed.`);
 if(!['paid','paid_points'].includes(booking.paymentStatus))throw new CommerceError(409,'Payment has not been verified. This voucher cannot be redeemed.');
 const today=new Date(now+4*3600000).toISOString().slice(0,10);if(booking.date<today)throw new CommerceError(409,'Voucher has expired.');
 if(booking.date>today)throw new CommerceError(409,'This voucher is for a future date.');
 booking.status='redeemed';booking.redeemedAt=new Date(now).toISOString();booking.redeemedByBusiness=actor.id;
 state.auditLogs.unshift({id:randomUUID(),action:'VOUCHER_REDEEMED',actorId:actor.id,bookingId:booking.id,at:booking.redeemedAt});return booking;
}
// Refund credit is separate from promotional/loyalty points. 100 points = AED 1.
export function creditRefundPoints(state:Commerce,booking:any){
 if(booking.pointsCredited)return;
 const account=state.users.find(u=>u.id===booking.userId);if(!account)throw new CommerceError(409,'Customer account unavailable.');
 const points=booking.amountMinor;
 if(!Number.isSafeInteger(points)||points<=0)throw new CommerceError(409,'Verified payment amount unavailable.');
 const balance=account.refundPoints??0;
 if(!Number.isSafeInteger(balance)||balance<0||!Number.isSafeInteger(balance+points))throw new CommerceError(409,'Wallet needs review.');
 account.refundPoints=balance+points;
 (state.pointsLedger??=[]).unshift({id:randomUUID(),userId:booking.userId,bookingId:booking.id,type:'cancellation_credit',points,at:new Date().toISOString()});
 booking.pointsCredited=points;booking.paymentStatus='refunded_points';
}
export function confirmPaidBooking(state:Commerce,id:string,proof:{sessionId:string;amountMinor:number;currency:string;paymentStatus:string;paymentIntent?:string},now=Date.now()){
 const b=state.bookings.find(b=>b.id===id);if(!b)throw new CommerceError(404,'Booking not found.');
 if(!b.checkoutSessionId||b.checkoutSessionId!==proof.sessionId||b.amountMinor!==proof.amountMinor||proof.currency!=='aed'||proof.paymentStatus!=='paid')throw new CommerceError(409,'Payment verification failed.');
 if(['paid','paid_points','refunded_points','disputed','refunded_card'].includes(b.paymentStatus))return b;
 if(proof.paymentIntent&&state.paymentReversals?.some(r=>r.intent===proof.paymentIntent)){b.paymentIntentId=proof.paymentIntent;b.paymentStatus='disputed';b.status='cancelled';b.bookingCode='';b.qrCodeData='';return b;}
 b.paymentStatus='paid';b.paymentIntentId=proof.paymentIntent;b.paidAt=new Date(now).toISOString();
 if(b.status==='cancelled'||b.date<new Date(now+4*3600000).toISOString().slice(0,10)){b.status='cancelled';b.bookingCode='';b.qrCodeData='';creditRefundPoints(state,b);return b}
 if(b.status!=='pending_payment')throw new CommerceError(409,'Booking cannot be confirmed.');
 b.status='confirmed';b.bookingCode=`SP-${randomBytes(18).toString('base64url')}`;b.qrCodeData=b.bookingCode;
 state.auditLogs.unshift({id:randomUUID(),action:'PAYMENT_VERIFIED',actorId:'stripe',bookingId:b.id,at:b.paidAt});return b;
}
export function payWithPoints(state:Commerce,id:string,actor:Account,now=Date.now()){
 const b=state.bookings.find(b=>b.id===id&&b.userId===actor.id);const account=state.users.find(u=>u.id===actor.id);
 if(!b||b.status!=='pending_payment'||b.paymentStatus!=='unpaid'||b.checkoutSessionId)throw new CommerceError(409,'Booking cannot be paid with points.');
 if(account?.walletReviewRequired)throw new CommerceError(409,'Wallet requires support review before using points.');
 if(!account||!Number.isSafeInteger(account.refundPoints)||!Number.isSafeInteger(b.amountMinor)||b.amountMinor<200||(account.refundPoints||0)<b.amountMinor)throw new CommerceError(409,'Not enough refund points to cover this booking. Choose card payment instead.');
 account.refundPoints!-=b.amountMinor;
 (state.pointsLedger??=[]).unshift({id:randomUUID(),userId:actor.id,bookingId:b.id,type:'booking_debit',points:-b.amountMinor,at:new Date(now).toISOString()});
 b.status='confirmed';b.paymentStatus='paid_points';b.paidAt=new Date(now).toISOString();b.bookingCode=`SP-${randomBytes(18).toString('base64url')}`;b.qrCodeData=b.bookingCode;return b;
}
export function cancel(state:Commerce,actor:{id:string;role:string},id:unknown,now=Date.now()){const booking=state.bookings.find(b=>b.id===id);if(!booking||actor.role!=='ADMIN'&&(actor.role!=='CUSTOMER'||booking.userId!==actor.id))throw new CommerceError(403,'You cannot cancel this booking.');if(booking.status==='cancelled')return booking;if(!['confirmed','pending_payment'].includes(booking.status))throw new CommerceError(409,'Used bookings cannot be cancelled.');if(!cancellationAllowed(booking,now))throw new CommerceError(409,'Paid bookings can only be cancelled before the booked day begins (UAE time). Contact support for exceptions.'); booking.status='cancelled';if(['paid','paid_points'].includes(booking.paymentStatus))creditRefundPoints(state,booking);booking.bookingCode='';booking.qrCodeData='';state.auditLogs.unshift({id:randomUUID(),action:'BOOKING_CANCELLED',actorId:actor.id,bookingId:id,at:new Date(now).toISOString()});return booking}



// Signed Stripe reversals are idempotent and never leave a redeemable pass.
export function recordPaymentReversal(state:Commerce,intent:string,kind:'refund'|'dispute',eventId:string,now=Date.now()){
 if(!intent.startsWith('pi_')||!eventId)throw new CommerceError(400,'Invalid reversal reference.');
 const reversals=state.paymentReversals??=[];
 if(reversals.some(r=>r.eventId===eventId))return;
 reversals.push({intent,kind,eventId,at:new Date(now).toISOString()});
 const b=state.bookings.find(b=>b.paymentIntentId===intent);
 if(!b)return; // An earlier reversal is checked when checkout settlement arrives.
 if(b.pointsCredited){const account=state.users.find(u=>u.id===b.userId);
  if(account){account.walletReviewRequired=true;}}
 if(!['redeemed','completed'].includes(b.status))b.status='cancelled';
 b.paymentStatus=kind==='refund'?'refunded_card':'disputed';b.bookingCode='';b.qrCodeData='';
 state.auditLogs.unshift({id:randomUUID(),action:'PAYMENT_REVERSAL_REVIEW',actorId:'stripe',bookingId:b.id,at:new Date(now).toISOString()});
}
