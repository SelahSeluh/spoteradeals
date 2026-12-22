import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePlan,budgetMatches} from '../src/lib/familyPlanner';
import {createFamilyRequest,viewFamilyRequests,submitFamilyQuote,finishFamilyRequest} from '../src/server/familyRequests';
import {emptyCommerce,type Account,CommerceError} from '../src/server/commerce';
import {groupBudgetReply,publishedOffers} from '../api/chat';
const now=Date.parse('2026-12-18T12:00:00Z');
const plan={city:'Dubai',experience:'Play & attractions' as const,guests:5,budget:300};
const payload={...plan,date:'2026-12-20',details:'Birthday with play time and a meal.'};
const customer:Account={id:'alice',name:'Alice',email:'alice@example.test',hash:'test',role:'CUSTOMER'};
const other:Account={...customer,id:'bob',email:'bob@example.test'};
const vendor:Account={id:'vendor',name:'Merchant',email:'v@example.test',hash:'test',role:'PARTNER',businessId:'venue-a'};
const competitor:Account={...vendor,id:'vendor-b',businessId:'venue-b'};
const venue={id:'venue-a',name:'Venue A',city:'Dubai',category:'Kids Play Areas',status:'approved'};
const venueB={...venue,id:'venue-b',name:'Venue B'};
const state=()=>({...emptyCommerce(),users:[customer,other,vendor,competitor].map(a=>({...a}))});
const deal={id:'d1',title:'Play time',businessName:'Venue A',category:'Kids Play Areas',city:'Dubai',expiryDate:'2026-12-31',discountPrice:50,priceMode:'guest',isPublished:true};
test('budget planner calculates full group price safely and excludes ambiguous, expired, mismatched or above-budget offers',()=>{
 const matched=budgetMatches(plan,[deal,{...deal,id:'d2',discountPrice:61},{...deal,id:'d3',priceMode:'booking'},{...deal,id:'d4',expiryDate:'2026-12-17'},{...deal,id:'d5',city:'Abu Dhabi'},{...deal,id:'d6',isPublished:false},{...deal,id:'d7',availability:'fully-booked'},{...deal,id:'d8',discountPrice:60}],now);
 assert.deepEqual(matched.map(m=>[m.id,m.total,m.budgetLeft]),[['d1',250,50],['d8',300,0]]);
 for(const x of [{...plan,guests:0},{...plan,guests:51},{...plan,budget:NaN},{...plan,budget:0},{...plan,budget:1.234},{...plan,budget:'300'},{...plan,city:'Unknown'}])assert.equal(parsePlan(x),null);
});
test('assistant resolves actual group total and excludes offer priced above family budget',()=>{
 const offers=publishedOffers([deal,{...deal,id:'d2',title:'EXPENSIVE',discountPrice:71}],now);
 const result=groupBudgetReply('Dubai, AED 300 for a family of 5',[],offers)!;
 assert.match(result,/AED 250/);assert.doesNotMatch(result,/EXPENSIVE/);
 assert.match(groupBudgetReply('Dubai AED 300',[],offers)!,/number of paying guests/);
 assert.match(groupBudgetReply('5 guests',['Dubai budget AED 300'],offers)!,/AED 250/);
 assert.match(groupBudgetReply('دبي ٥ أشخاص بميزانية ٣٠٠ درهم',[],offers,'ar')!,/250/);
});
test('marketplace stores real requests, no fake quotes or personal details leak to venues',()=>{
 const s=state(),r=createFamilyRequest(s,customer,payload,now);
 assert.deepEqual(viewFamilyRequests(s,other,undefined,now).requests,[]);
 const found=viewFamilyRequests(s,vendor,venue,now).requests[0];assert.equal(found.id,r.id);assert.equal(found.quotes.length,0);assert.ok(!('ownerId' in found));assert.doesNotMatch(JSON.stringify(found),/Alice|alice@example/);
 assert.equal(viewFamilyRequests(s,vendor,{...venue,city:'Abu Dhabi'},now).requests.length,0);
 assert.throws(()=>viewFamilyRequests(s,vendor,{...venue,status:'pending'},now),CommerceError);
});
test('only assigned approved matching venue can quote, only request owner can select, selected quote cannot become a paid booking',()=>{
 const s=state(),r=createFamilyRequest(s,customer,payload,now);
 assert.throws(()=>submitFamilyQuote(s,vendor,venueB,{requestId:r.id,price:250,includes:'Play and meals'},now),CommerceError);
 assert.throws(()=>submitFamilyQuote(s,vendor,venue,{requestId:r.id,price:301,includes:'Play and meals'},now),CommerceError);
 assert.throws(()=>submitFamilyQuote(s,customer,venue,{requestId:r.id,price:250,includes:'Play and meals'},now),CommerceError);
 const q=submitFamilyQuote(s,vendor,venue,{requestId:r.id,price:250,includes:'Play and meals',businessId:'forged'},now);
 const b=submitFamilyQuote(s,competitor,venueB,{requestId:r.id,price:275,includes:'Play with meal'},now);
 assert.throws(()=>submitFamilyQuote(s,vendor,venue,{requestId:r.id,price:250,includes:'Duplicate quote'},now),CommerceError);
 assert.equal(viewFamilyRequests(s,competitor,venueB,now).requests[0].quotes.length,1);
 assert.equal(viewFamilyRequests(s,customer,undefined,now).requests[0].quotes.length,2);
 assert.throws(()=>finishFamilyRequest(s,other,{requestId:r.id,quoteId:q.id,action:'select'},now),CommerceError);
 assert.throws(()=>finishFamilyRequest(s,customer,{requestId:r.id,quoteId:'forged',action:'select'},now),CommerceError);
 assert.equal(finishFamilyRequest(s,customer,{requestId:r.id,quoteId:q.id,action:'select'},now).status,'selected');
 assert.throws(()=>finishFamilyRequest(s,customer,{requestId:r.id,quoteId:b.id,action:'select'},now),CommerceError);
 assert.equal(s.bookings.length,0);
 assert.equal(viewFamilyRequests(s,competitor,venueB,now).requests[0].selectedQuoteId,undefined);
});
test('rejects past date, overlong or personal contact description; disabled account and repeated request limits',()=>{
 const s=state();for(const input of [{...payload,date:'2026-12-17'},{...payload,date:'2026-02-31'},{...payload,details:'Email me at a@example.test'},{...payload,details:'Call +971 501234567'},{...payload,details:'اتصل على ٠٥٠١٢٣٤٥٦٧'},{...payload,details:'Call ۰۵۰۱۲۳۴۵۶۷'},{...payload,details:'Call ０５０１２３４５６７'},{...payload,details:'x'.repeat(701)}])assert.throws(()=>createFamilyRequest(s,customer,input,now),CommerceError);
 for(let i=0;i<5;i++)createFamilyRequest(s,customer,payload,now);
 assert.throws(()=>createFamilyRequest(s,customer,payload,now),CommerceError);
 const first=viewFamilyRequests(s,customer,undefined,now).requests[0];
 assert.equal(finishFamilyRequest(s,customer,{requestId:first.id,action:'cancel'},now).status,'cancelled');
 assert.throws(()=>submitFamilyQuote(s,vendor,venue,{requestId:first.id,price:250,includes:'Play and meals'},now),CommerceError);
 s.users[0].disabled=true;assert.throws(()=>viewFamilyRequests(s,customer,undefined,now),CommerceError);
});
test('mixed adult and child group arithmetic counts both',()=>{
 const offers=publishedOffers([deal],now);
 assert.match(groupBudgetReply('Dubai, AED 300 for 2 adults and 3 kids',[],offers)!,/5 paying guests/);
});
test('new public API rejects invalid inputs, forged origin, anonymous inbox and quotes',async()=>{
 const {default:handler}=await import('../api/status');
 async function request(path:string,method:string,body:unknown,origin?:string){
  let result:any;const req={url:path,method,body,headers:{host:'spoteradeals.com','content-type':'application/json',...(origin?{origin}:{})},socket:{remoteAddress:'127.0.0.1'}};
  const res={statusCode:0,setHeader(){},end(v:string){result=JSON.parse(v)}};
  await handler(req as any,res as any);return {status:res.statusCode,result};
 }
 assert.equal((await request('/api/family/budget','POST',{...plan,guests:0})).status,400);
 assert.equal((await request('/api/family/budget','POST',{...plan,details:'x'.repeat(5000)})).status,413);
 assert.equal((await request('/api/family/budget','POST',plan,'https://example.test')).status,403);
 assert.equal((await request('/api/family/requests','GET',undefined)).status,401);
 assert.equal((await request('/api/family/requests/quote','POST',{requestId:'fake'})).status,401);
 assert.equal((await request('/api/family/requests/finish','POST',{requestId:'fake'})).status,401);
});
test('a specific business request appears only in the selected approved venue inbox and customer receives the quote',()=>{
 const s=state();const r=createFamilyRequest(s,customer,{...payload,targetVenueId:venueB.id},now,[venue,venueB]);
 assert.equal(viewFamilyRequests(s,vendor,venue,now).requests.length,0);
 assert.equal(viewFamilyRequests(s,competitor,venueB,now).requests[0].id,r.id);
 assert.throws(()=>submitFamilyQuote(s,vendor,venue,{requestId:r.id,price:200,includes:'Play and meals'},now),CommerceError);
 const q=submitFamilyQuote(s,competitor,venueB,{requestId:r.id,price:250,includes:'Play and meals'},now);
 assert.equal(viewFamilyRequests(s,customer,undefined,now).requests[0].quotes[0].id,q.id);
 assert.throws(()=>createFamilyRequest(s,customer,{...payload,targetVenueId:'unknown'},now,[venue,venueB]),CommerceError);
});
