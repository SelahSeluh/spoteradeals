import type {Account,Commerce} from './commerce.js';
export type VerifiedRating={bookingId:string;dealId:string;rating:number;createdAt:string};
export function recordRating(state:Commerce,actor:Account,input:any,now=Date.now()){
 if(actor.role!=='CUSTOMER'||typeof input?.bookingId!=='string'||input.bookingId.length>100||!Number.isInteger(input.rating)||input.rating<1||input.rating>5)return false;
 const booking=state.bookings.find(b=>b.id===input.bookingId&&b.userId===actor.id&&['redeemed','completed'].includes(b.status)&&['paid','paid_points'].includes(b.paymentStatus)&&!!b.redeemedAt);
 if(!booking)return false;
 const list=state.verifiedRatings??=[];const existing=list.find(r=>r.bookingId===booking.id);
 if(existing)return false;
 list.push({bookingId:booking.id,dealId:booking.dealId,rating:input.rating,createdAt:new Date(now).toISOString()});return true;
}
export function ratingSummary(state:Commerce){
 const totals=new Map<string,{sum:number;count:number}>();const bookings=new Map(state.bookings.map(b=>[b.id,b]));
 for(const r of state.verifiedRatings||[]){const b=bookings.get(r.bookingId);if(!b||b.dealId!==r.dealId||!['redeemed','completed'].includes(b.status)||!['paid','paid_points'].includes(b.paymentStatus)||!b.redeemedAt||!Number.isInteger(r.rating)||r.rating<1||r.rating>5)continue;const t=totals.get(r.dealId)||{sum:0,count:0};t.sum+=r.rating;t.count++;totals.set(r.dealId,t)}
 return new Map(Array.from(totals,([id,t])=>[id,{rating:Math.round(t.sum/t.count*10)/10,reviewCount:t.count}]));
}
