import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publishedOffers,matchingOffers,helpReply,groupBudgetReply} from '../api/chat.js';
const base={title:'Play',businessName:'Venue',city:'Dubai',category:'Kids Play',discountPrice:45,expiryDate:'2099-12-31',isIndoor:true};
test('catalog assistant filters private, expired and expensive deals',()=>{const publicOffers=publishedOffers([base,{...base,title:'private',isPublished:false},{...base,title:'expired',expiryDate:'2000-01-01'},{...base,title:'expensive',discountPrice:200},{...base,title:'outdoor',isIndoor:false}],Date.parse('2026-12-17'));assert.equal(publicOffers.length,3);assert.deepEqual(matchingOffers('indoor in Dubai under AED 100',publicOffers).map(o=>o.title),['Play']);assert.match(helpReply('Indoor in Dubai under AED 100','en',publicOffers),/AED 45/)});

test('Arabic catalog lookup understands cities, indoor activities and Arabic-digit budgets',()=>{const offers=publishedOffers([base,{...base,title:'Expensive',discountPrice:150},{...base,title:'Other city',city:'Sharjah'},{...base,title:'Outdoors',isIndoor:false}]);assert.deepEqual(matchingOffers('أنشطة داخلية في دبي أقل من ١٠٠ درهم',offers).map(o=>o.title),['Play']);const answer=helpReply('أنشطة داخلية في دبي أقل من ١٠٠ درهم','ar',offers);assert.match(answer,/45 درهم/);assert.doesNotMatch(answer,/Expensive|Other city|Outdoors/);assert.match(helpReply('عروض دبي أقل من ١٠ درهم','ar',offers),/لا توجد عروض منشورة مطابقة/);});

test('group budget understands guest counts written in words',()=>{const offers=publishedOffers([{...base,priceMode:'guest'}]);assert.match(groupBudgetReply('What can two people do in Dubai for AED 300?',[],offers)||'',/AED 300 total for 2 paying guests/);assert.match(groupBudgetReply('Dubai, two adults and three kids, AED 300 total',[],offers)||'',/AED 300 total for 5 paying guests/);});

test('assistant distinguishes preview estimates from merchant-confirmed offers',()=>{
 const offers=publishedOffers([{...base,title:'Preview play',priceMode:'guest'},{...base,title:'Confirmed play',priceMode:'guest',merchantConfirmed:true}]);
 assert.deepEqual(offers.map(o=>o.confirmed),[false,true]);
 const reply=helpReply('Indoor offers in Dubai','en',offers);
 assert.match(reply,/Preview play \(AED 45, per guest\) \(indicative preview; venue confirmation required\)/);
 assert.doesNotMatch(reply,/Confirmed play \(AED 45, per guest\) \(indicative preview/);
 assert.match(groupBudgetReply('Dubai 2 guests AED 100',[],offers)||'',/Preview play: AED 90 \(2 × AED 45\) \(indicative preview; venue confirmation required\)/);
 assert.match(helpReply('عروض دبي','ar',offers),/معاينة تقديرية؛ يلزم تأكيد المكان/);
});
