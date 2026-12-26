import {test} from 'node:test';import assert from 'node:assert/strict';
import {emptyCommerce,type Account} from '../src/server/commerce';
import {openTicket,partnerTickets,replyTicket} from '../src/server/partnerSupport';
import {restoreOriginalIntro,originalIntroVideo} from '../src/utils/introConfig';
import {createFamilyRequest,submitFamilyQuote,finishFamilyRequest} from '../src/server/familyRequests';
import {defaultIntroConfig} from '../src/lib/defaultConfigs';
const partner:Account={id:'p',email:'p@example.com',name:'Venue',role:'PARTNER',businessId:'venue',hash:'test'};
const customer:Account={id:'c',email:'c@example.com',name:'Customer',role:'CUSTOMER',hash:'test'};
test('legacy intro becomes original 4K rendition, newly selected videos remain unchanged',()=>{
 const old={...defaultIntroConfig,backgroundType:'video' as const,videoUrl:'/spotera-intro.mp4',publishedAt:'2026-10-22T07:27:53.958Z'};assert.equal(restoreOriginalIntro(old)?.videoUrl,originalIntroVideo);assert.equal(restoreOriginalIntro(old)?.durationSeconds,2.6);
 const later={...old,publishedAt:'2026-12-22T00:00:00Z'};assert.deepEqual(restoreOriginalIntro(later),later);
});
test('support messages are venue scoped and replies persist',()=>{const s=emptyCommerce(),other={...partner,id:'p2',businessId:'other'};s.users.push(partner,other,customer);const t=openTicket(s,partner,{subject:'Booking question',message:'Please check my reservation.'});assert.equal(partnerTickets(s,partner).length,1);assert.equal(partnerTickets(s,other).length,0);assert.throws(()=>partnerTickets(s,customer));replyTicket(s,{id:t.id,reply:'We will check.'});assert.equal(partnerTickets(s,partner)[0].reply,'We will check.');});
test('expired birthday quote cannot be selected',()=>{const state=emptyCommerce();state.users.push(partner,customer);const now=Date.parse('2026-12-22T07:00:00Z'),venue={id:'venue',name:'Venue',city:'Dubai',category:'Birthday Parties',status:'approved'};const r=createFamilyRequest(state,customer,{city:'Dubai',experience:'Birthday party',guests:5,budget:500,date:'2026-12-26',details:'Birthday package for five',targetVenueId:venue.id},now,[venue]);const q=submitFamilyQuote(state,partner,venue,{requestId:r.id,price:300,includes:'Birthday cake and play',validUntil:'2026-12-23'},now);assert.throws(()=>finishFamilyRequest(state,customer,{requestId:r.id,quoteId:q.id,action:'select'},Date.parse('2026-12-24T00:00:00Z')),/expired/);});

