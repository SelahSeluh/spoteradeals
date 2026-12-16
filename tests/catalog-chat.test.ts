import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publishedOffers,matchingOffers,helpReply} from '../api/chat.js';
const base={title:'Play',businessName:'Venue',city:'Dubai',category:'Kids Play',discountPrice:45,expiryDate:'2099-12-31',isIndoor:true};
test('catalog assistant filters private, expired and expensive deals',()=>{const publicOffers=publishedOffers([base,{...base,title:'private',isPublished:false},{...base,title:'expired',expiryDate:'2000-01-01'},{...base,title:'expensive',discountPrice:200},{...base,title:'outdoor',isIndoor:false}],Date.parse('2026-12-17'));assert.equal(publicOffers.length,3);assert.deepEqual(matchingOffers('indoor in Dubai under AED 100',publicOffers).map(o=>o.title),['Play']);assert.match(helpReply('Indoor in Dubai under AED 100','en',publicOffers),/AED 45/)});
