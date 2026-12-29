import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {confirmedOffer,publicDealTrust,publicBusinessTrust} from '../src/utils/catalogTrust';
import {recordRating,ratingSummary} from '../src/server/verifiedRatings';
import {emptyCommerce,type Account} from '../src/server/commerce';
test('seeded ratings and exclusivity are not displayed as verified',()=>{
 assert.deepEqual(publicDealTrust({rating:4.9,reviewCount:500,isSpoteraExclusive:true}),{rating:0,reviewCount:0,isSpoteraExclusive:false});
 assert.equal(publicBusinessTrust({rating:5,reviewCount:9,verified:true}).verified,false);
 assert.equal(confirmedOffer({}),false);assert.equal(confirmedOffer({merchantConfirmed:true}),true);
});
test('only a paid and redeemed booking owned by the customer may be rated once',()=>{
 const s=emptyCommerce(),a:Account={id:'a',name:'A',email:'a@example.com',role:'CUSTOMER',hash:'x'};
 s.bookings=[{id:'b',dealId:'d',userId:'a',status:'confirmed',paymentStatus:'paid'}];
 assert.equal(recordRating(s,a,{bookingId:'b',rating:5}),false);
 s.bookings[0].status='redeemed';s.bookings[0].redeemedAt='2026-12-26T08:00:00Z';
 assert.equal(recordRating(s,{...a,id:'other'},{bookingId:'b',rating:5}),false);
 assert.equal(recordRating(s,{...a,role:'PARTNER'},{bookingId:'b',rating:5}),false);
 assert.equal(recordRating(s,a,{bookingId:'b',rating:6}),false);
 assert.equal(recordRating(s,a,{bookingId:'b',rating:4}),true);
 assert.equal(recordRating(s,a,{bookingId:'b',rating:5}),false);
 assert.deepEqual(ratingSummary(s).get('d'),{rating:4,reviewCount:1});
 assert.equal(JSON.stringify([...ratingSummary(s)]).includes('a@example.com'),false);
});
test('unconfirmed offers are preview-only in API and mobile booking',()=>{
 const api=readFileSync('api/status.ts','utf8'),detail=readFileSync('src/pages/DealDetailPage.tsx','utf8');
 assert.match(api,/if\(!confirmedOffer\(deal\)\|\|!capacityConfirmed\(deal\)\)return send\(409/);
 assert.ok(api.indexOf("if(!confirmedOffer(deal)||!capacityConfirmed(deal))",api.indexOf("if(path==='/api/bookings'&&req.method==='POST')"))<api.indexOf('reserve(state,account,deal,input)'));
 assert.match(detail,/const availabilityBlocked=!venueConfirmed/);
 assert.match(detail,/disabled=\{!venueConfirmed \|\| isDealExpired/);
});
