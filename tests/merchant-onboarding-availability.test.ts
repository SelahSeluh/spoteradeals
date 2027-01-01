import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {parseMerchantApplication,submitMerchantApplication,type MerchantApplication} from '../src/server/merchantApplications';
import {parseMerchantSchedule} from '../src/utils/merchantSchedule';
import {applyMerchantSchedule} from '../src/server/cms';
import {emptyCommerce,publicSlotAvailability,reserve,cancel,type Account} from '../src/server/commerce';
test('application validates contact consent and deduplicates new records',()=>{
 const raw={businessName:'Example Venue',contactName:'Example Manager',email:'owner@example.com',phone:'+971 50 000 0000',city:'Dubai',category:'Attractions',consent:true};
 const valid=parseMerchantApplication(raw)!;assert.ok(valid);
 assert.equal(parseMerchantApplication({...raw,consent:false}),null);
 assert.equal(parseMerchantApplication({...raw,website:'spam'}),null);
 assert.equal(parseMerchantApplication({...raw,email:'invalid'}),null);
 assert.equal(parseMerchantApplication({...raw,city:'invalid'}),null);
 const state:{merchantApplications?:MerchantApplication[]}={};submitMerchantApplication(state,valid);submitMerchantApplication(state,valid);
 assert.equal(state.merchantApplications?.length,1);
 assert.equal(state.merchantApplications?.[0].status,'new');
});
test('schedule parser only permits scoped schedule fields and denies another venue',()=>{
 const schedule=parseMerchantSchedule({bookingTimeSlots:['10:00',' 10:00 ','12:00'],bookingWeekdays:[1,1,3],bookingSlotCapacity:4,discountPrice:0,businessId:'other'})!;
 assert.deepEqual(schedule,{bookingTimeSlots:['10:00','12:00'],bookingWeekdays:[1,3],bookingSlotCapacity:4});
 assert.equal(parseMerchantSchedule({...schedule,bookingSlotCapacity:-1}),null);
 assert.equal(parseMerchantSchedule({...schedule,bookingWeekdays:[8]}),null);
 const data={businesses:[{id:'v1',status:'approved'},{id:'v2',status:'approved'}],deals:[{id:'d1',businessId:'v1',discountPrice:30,isPublished:true}]};
 assert.equal(applyMerchantSchedule(data,'v2','d1',schedule),null);
 assert.equal(applyMerchantSchedule(data,'v1','d1',schedule)?.[0].discountPrice,30);
 assert.equal(applyMerchantSchedule(data,'v1','d1',schedule)?.[0].bookingSlotCapacity,4);
});
test('public availability contains no customer data and updates after reserve/cancel',()=>{
 const now=Date.parse('2026-10-22T08:00:00Z'),date='2026-10-22';
 const d={id:'d',businessId:'v',businessName:'Venue',title:'Offer',discountPrice:30,priceMode:'guest',bookingSlotCapacity:3,bookingTimeSlots:['12:00'],expiryDate:'2026-12-31'};
 const user:Account={id:'c1',name:'Private Name',email:'customer@example.com',role:'CUSTOMER',hash:'hashed'};
 const state=emptyCommerce();assert.deepEqual(publicSlotAvailability(state,d,date,now),[{slot:'12:00',remaining:3}]);
 const b=reserve(state,user,d,{date,timeSlot:'12:00',childrenCount:2,refundPolicyVersion:'points-v1'},now);
 assert.deepEqual(publicSlotAvailability(state,d,date,now),[{slot:'12:00',remaining:1}]);
 cancel(state,user,b.id);assert.deepEqual(publicSlotAvailability(state,d,date,now),[{slot:'12:00',remaining:3}]);
 assert.deepEqual(publicSlotAvailability(state,{...d,bookingSlotCapacity:null},date,now),[{slot:'12:00',remaining:null}]);
 assert.throws(()=>publicSlotAvailability(state,{...d,isPublished:false},date,now));
});
test('Skip responds even before the React bundle is loaded',()=>{
 const dom=new JSDOM(readFileSync('index.html','utf8'),{url:'https://spoteradeals.com/',runScripts:'outside-only'});
 dom.window.eval(dom.window.document.querySelector('#spotera-prepaint')!.textContent!);
 dom.window.eval(dom.window.document.querySelector('#spotera-launch-picture')!.textContent!);
 const btn=dom.window.document.querySelector<HTMLButtonElement>('#spotera-early-skip')!;btn.click();
 assert.equal(dom.window.document.documentElement.hasAttribute('data-spotera-launch'),true);
 assert.equal(dom.window.document.documentElement.hasAttribute('data-spotera-skip'),true);
 assert.equal(btn.disabled,true);assert.equal(btn.getAttribute('aria-busy'),'true');
 assert.equal(dom.window.sessionStorage.getItem('spotera_intro_acknowledged_v2'),null);dom.window.close();
});
test('merchant applications are admin protected and mobile booking choices precede authentication',()=>{
 const api=readFileSync('api/status.ts','utf8'),page=readFileSync('src/pages/DealDetailPage.tsx','utf8');
 assert.ok(api.indexOf("if(!owner)return send(401")<api.indexOf("if(path==='/api/admin/merchant-applications')"));
 const mobile=page.slice(page.indexOf('STICKY BOTTOM BAR'),page.indexOf('STICKY BOTTOM BAR')+2500);
 assert.match(mobile,/setShowBookingModal\(true\)/);assert.doesNotMatch(mobile,/requireUserAuth/);
});
