import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyCommerce,reserve,redeem,cancel,visibleBookings,accountCookie,verifyAccountCookie,publicAccount,confirmPaidBooking,payWithPoints,type Account,type Commerce} from '../src/server/commerce';
const now=Date.parse('2026-10-22T08:00:00Z');
const customer:Account={id:'c1',name:'Customer',email:'c@example.com',role:'CUSTOMER',hash:'hashed'};
const business={id:'p1',role:'PARTNER',businessId:'b1'},other={id:'p2',role:'PARTNER',businessId:'b2'},admin={id:'admin',role:'ADMIN'};
const deal={id:'d1',businessId:'b1',businessName:'Venue',title:'Offer',discountPrice:50,priceMode:'guest',bookingTimeSlots:['12:00'],expiryDate:'2026-12-31',isPublished:true};
const input={date:'2026-10-22',timeSlot:'12:00',childrenCount:2,totalPrice:1,refundPolicyVersion:'points-v1'};
function paid(state:Commerce,bookDate=input.date){if(!state.users.some(u=>u.id===customer.id))state.users.push({...customer});const b=reserve(state,customer,deal,{...input,date:bookDate},now);b.checkoutSessionId='cs_test_verified';return confirmPaidBooking(state,b.id,{sessionId:b.checkoutSessionId,amountMinor:10000,currency:'aed',paymentStatus:'paid'},now)}
test('reservation price comes from server offer and NO QR is issued before payment',()=>{const state=emptyCommerce();const b=reserve(state,customer,deal,input,now);assert.equal(b.totalPrice,100);assert.equal(b.bookingCode,'');assert.equal(b.paymentStatus,'unpaid');assert.equal(b.status,'pending_payment');assert.equal(state.auditLogs.length,1);assert.throws(()=>redeem(state,admin,b.bookingCode,now),/cannot be redeemed/)});
test('customer and another venue cannot redeem, assigned venue can only once',()=>{const state=emptyCommerce(),b=paid(state);assert.throws(()=>redeem(state,customer,b.bookingCode,now),/Only an admin/);assert.throws(()=>redeem(state,other,b.bookingCode,now),/not found/);assert.equal(redeem(state,business,b.bookingCode,now).status,'redeemed');assert.throws(()=>redeem(state,admin,b.bookingCode,now),/cannot be redeemed/)});
test('cancellation invalidates voucher and is scoped to owner or admin',()=>{const state=emptyCommerce(),b=paid(state,'2026-10-23');const code=b.bookingCode;assert.throws(()=>cancel(state,other,b.id,now),/cannot cancel/);cancel(state,admin,b.id,now);assert.throws(()=>redeem(state,business,code,now));assert.equal(b.bookingCode,'');assert.equal(state.users[0].refundPoints,10000)});
test('customer and business records are isolated',()=>{const state=emptyCommerce();reserve(state,customer,deal,input,now);reserve(state,{...customer,id:'c2'},{...deal,businessId:'b2'},input,now);assert.equal(visibleBookings(state,customer).length,1);assert.equal(visibleBookings(state,business).length,1);assert.equal(visibleBookings(state,admin).length,2)});
test('unpublished expired unavailable offers and invalid guests are rejected',()=>{for(const change of [{isPublished:false},{expiryDate:'2026-01-01'},{availability:'fully-booked'}])assert.throws(()=>reserve(emptyCommerce(),customer,{...deal,...change},input,now));assert.throws(()=>reserve(emptyCommerce(),customer,deal,{...input,childrenCount:-1},now));assert.throws(()=>reserve(emptyCommerce(),customer,deal,{...input,date:'2026-10-21'},now));});
test('session signatures cannot be forged and password reset revokes them',()=>{process.env.ADMIN_SESSION_SECRET='test-secret';const token=accountCookie(customer,now);assert.equal(verifyAccountCookie(token,[customer],now)?.id,'c1');assert.equal(verifyAccountCookie(token+'x',[customer],now),null);assert.equal(verifyAccountCookie(token,[{...customer,hash:'new-hash'}],now),null);assert.equal(verifyAccountCookie(token,[customer],now+28800001),null);assert.equal('hash' in publicAccount(customer),false)});
test('generated paid customer QR decodes to the exact server voucher code',async()=>{const QRCode=await import('qrcode');const {PNG}=await import('pngjs');const jsQR=(await import('jsqr')).default;const b=paid(emptyCommerce());const png=PNG.sync.read(await QRCode.toBuffer(b.bookingCode,{width:280,margin:4}));const decoded=jsQR(new Uint8ClampedArray(png.data),png.width,png.height);assert.equal(decoded?.data,b.bookingCode)});

test('package offers retain the listed price regardless of guest count',()=>{const booking=reserve(emptyCommerce(),customer,{...deal,priceMode:'booking'},input,now);assert.equal(booking.totalPrice,50)});
test('expired and future flash prices cannot be booked even when the general offer date is valid',()=>{
 for(const patch of [{flashDealExpiresAt:'2026-10-22T07:59:59Z'},{flashDealStartsAt:'2026-10-22T08:00:01Z'}])assert.throws(()=>reserve(emptyCommerce(),customer,{...deal,...patch},input,now),/unavailable/);
});
test('payment proof validates session, amount, currency and actual paid status',()=>{
 const state=emptyCommerce(),b=reserve(state,customer,deal,input,now);b.checkoutSessionId='cs_test_verified';
 const proof={sessionId:b.checkoutSessionId,amountMinor:10000,currency:'aed',paymentStatus:'paid'};
 for(const patch of [{sessionId:'forged'},{amountMinor:1},{currency:'usd'},{paymentStatus:'unpaid'}])assert.throws(()=>confirmPaidBooking(state,b.id,{...proof,...patch},now),/verification failed/);
 confirmPaidBooking(state,b.id,proof,now);assert.equal(b.status,'confirmed');assert.match(b.bookingCode,/^SP-[\w-]{24}$/);const code=b.bookingCode;
 confirmPaidBooking(state,b.id,proof,now);assert.equal(b.bookingCode,code);assert.equal(state.auditLogs.filter(a=>a.action==='PAYMENT_VERIFIED').length,1);
});
test('cancelling twice credits paid amount only once, spending and re-credit are exact',()=>{
 const state=emptyCommerce(),b=paid(state,'2026-10-23');cancel(state,customer,b.id,now);cancel(state,admin,b.id,now);
 assert.equal(state.users[0].refundPoints,10000);assert.equal(state.pointsLedger?.length,1);
 const next=reserve(state,customer,deal,{...input,date:'2026-10-23'},now);payWithPoints(state,next.id,customer,now);assert.equal(next.paymentStatus,'paid_points');assert.equal(state.users[0].refundPoints,0);
 assert.throws(()=>payWithPoints(state,next.id,customer,now));cancel(state,customer,next.id,now);assert.equal(state.users[0].refundPoints,10000);
});
test('unpaid cancellation never creates credit; late payment credits points without a QR',()=>{
 const state=emptyCommerce();state.users.push({...customer});const b=reserve(state,customer,deal,input,now);b.checkoutSessionId='cs_test_late';cancel(state,customer,b.id);assert.equal(state.users[0].refundPoints,undefined);
 const proof={sessionId:b.checkoutSessionId,amountMinor:10000,currency:'aed',paymentStatus:'paid'};
 confirmPaidBooking(state,b.id,proof,now);confirmPaidBooking(state,b.id,proof,now);assert.equal(state.users[0].refundPoints,10000);assert.equal(b.status,'cancelled');assert.equal(b.bookingCode,'');
});
test('insufficient or forged local points do not pay; legacy unpaid passes cannot redeem',()=>{
 const state=emptyCommerce();state.users.push({...customer});const b=reserve(state,customer,deal,input,now);
 assert.throws(()=>payWithPoints(state,b.id,{...customer,refundPoints:100000},now),/Not enough/);
 b.status='confirmed';b.paymentStatus='pay_at_venue';b.bookingCode='SP-legacy';
 assert.throws(()=>redeem(state,admin,b.bookingCode,now),/not been verified/);assert.equal(visibleBookings(state,admin)[0].bookingCode,'');assert.equal(visibleBookings(state,admin)[0].status,'pending_payment');
});
test('refund policy consent is required and used bookings cannot be cancelled',()=>{
 assert.throws(()=>reserve(emptyCommerce(),customer,deal,{...input,refundPolicyVersion:undefined},now),/accept/);
 const state=emptyCommerce(),b=paid(state);redeem(state,admin,b.bookingCode,now);assert.throws(()=>cancel(state,admin,b.id),/Used bookings/);assert.equal(state.users[0].refundPoints,undefined);
});


test('partners without an assigned venue cannot read unassigned customer bookings',()=>{
 const state=emptyCommerce();const b=reserve(state,customer,deal,input,now);delete b.businessId;
 assert.equal(visibleBookings(state,{id:'unassigned',role:'PARTNER'}).length,0);
 assert.equal(visibleBookings(state,customer).length,1);
});
test('reservations require an assigned venue and a nonempty booking time',()=>{
 assert.throws(()=>reserve(emptyCommerce(),customer,{...deal,businessId:undefined},input,now),/no assigned venue/);
 for(const timeSlot of ['', '   '])assert.throws(()=>reserve(emptyCommerce(),customer,deal,{...input,timeSlot},now),/booking time/);
});

test('forged venue times and closed weekdays are rejected by the server',()=>{
 assert.throws(()=>reserve(emptyCommerce(),customer,deal,{...input,timeSlot:'01:00'},now),/published venue time/);
 assert.throws(()=>reserve(emptyCommerce(),customer,{...deal,bookingWeekdays:[5,6]},input,now),/valid day/);
});
test('late verified payment after the booked UAE day credits once without a ticket',()=>{
 const state=emptyCommerce();state.users.push({...customer});const b=reserve(state,customer,deal,input,now);b.checkoutSessionId='cs_test_late';
 const proof={sessionId:b.checkoutSessionId,amountMinor:10000,currency:'aed',paymentStatus:'paid'};
 confirmPaidBooking(state,b.id,proof,now+86400000);confirmPaidBooking(state,b.id,proof,now+86400000);
 assert.equal(b.status,'cancelled');assert.equal(b.bookingCode,'');assert.equal(state.users[0].refundPoints,10000);
});

test('a stale displayed quote cannot create a pending booking', () => {
  const state = emptyCommerce();
  const admission = { ...deal, discountPrice: 215 };
  assert.throws(
    () => reserve(state, customer, admission, { ...input, childrenCount: 3, expectedAmountMinor: 21500 }, now),
    /total has changed/,
  );
  assert.equal(state.bookings.length, 0);
  assert.equal(state.auditLogs.length, 0);
  for (const quantity of [1, 2, 3]) {
    const quote = 21500 * quantity;
    const booking = reserve(state, customer, admission, { ...input, childrenCount: quantity, expectedAmountMinor: quote }, now);
    assert.equal(booking.amountMinor, quote);
    assert.equal(booking.childrenCount, quantity);
    assert.equal(booking.status, 'pending_payment');
    assert.equal(booking.bookingCode, '');
  }
});


test('venue-configured inventory is enforced for each date and slot and cancellation releases it',()=>{
 const state=emptyCommerce(),limited={...deal,bookingSlotCapacity:3};
 const first=reserve(state,customer,limited,input,now);
 assert.throws(()=>reserve(state,customer,limited,input,now),/Not enough availability/);
 reserve(state,customer,limited,{...input,date:'2026-10-23'},now);
 cancel(state,customer,first.id);
 assert.equal(reserve(state,customer,limited,input,now).totalPrice,100);
});
test('fixed package capacity counts bookings, not attendees; malformed vouchers cannot redeem',()=>{
 const state=emptyCommerce(),limited={...deal,priceMode:'booking',bookingSlotCapacity:1};
 reserve(state,customer,limited,input,now);
 assert.throws(()=>reserve(state,customer,limited,input,now),/Not enough availability/);
 assert.throws(()=>redeem(state,business,'',now),/Invalid voucher/);
});
test('a booking date before the published offer start cannot be reserved',()=>{
 assert.throws(()=>reserve(emptyCommerce(),customer,{...deal,startDate:'2026-10-23'},input,now));
});

test('repeated checkout cannot duplicate a pending or funded reservation with spare stock',()=>{
 const state=emptyCommerce(),offer={...deal,bookingSlotCapacity:100};
 state.users.push({...customer,refundPoints:30000});
 const order={...input,date:'2026-10-23'};
 const first=reserve(state,customer,offer,order,now);
 assert.throws(()=>reserve(state,customer,offer,order,now),/matching reservation/);
 payWithPoints(state,first.id,customer,now);
 assert.throws(()=>reserve(state,customer,offer,order,now),/matching reservation/);
 assert.equal(state.users[0].refundPoints,20000);
 assert.equal(state.bookings.length,1);
 assert.equal(state.pointsLedger?.length,1);
 cancel(state,customer,first.id,now);
 assert.notEqual(reserve(state,customer,offer,order,now).id,first.id);
});

test('paid no-show cannot reclaim points, including same-day or later cancellation',()=>{const state=emptyCommerce(),b=paid(state);for(const time of [Date.parse('2026-10-21T20:00:00Z'),now,now+30*86400000])assert.throws(()=>cancel(state,customer,b.id,time),/before the booked day/);assert.equal(state.users[0].refundPoints,undefined);assert.equal(state.pointsLedger,undefined);const expired=visibleBookings(state,customer,now+86400000)[0];assert.equal(expired.status,'no_show');assert.equal(expired.bookingCode,'');assert.equal(expired.qrCodeData,'')});
