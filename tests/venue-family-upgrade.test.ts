import {test} from 'node:test';
import assert from 'node:assert/strict';
import {findDirectoryVenues,venueDirectory} from '../src/lib/venueDirectory';
import {parseFamilyProfile} from '../src/lib/familyProfile';
import {publicAccount} from '../src/server/commerce';
import {helpReply,matchingOffers,publishedOffers} from '../api/chat';
test('venue directory covers requested locations without fake prices or partner status',()=>{
 assert.ok(venueDirectory.length>=50);assert.equal(new Set(venueDirectory.map(v=>v.id)).size,venueDirectory.length);
 assert.equal(findDirectoryVenues('octopus park')[0].id,'oktopus');assert.equal(findDirectoryVenues('IMG World')[0].id,'img');
 assert.equal(findDirectoryVenues('Fluffin','Dubai')[0].id,'fluffin');assert.ok(findDirectoryVenues('KidZania','Abu Dhabi').length);
 assert.ok(venueDirectory.every(v=>v.source.startsWith('https://')&&!('price' in v)&&!('verified' in v)));
});
test('family ages validated, names not stored, list not exposed to admin user listing',()=>{
 const profile=parseFamilyProfile({children:[{id:'child-a',age:7,name:'Private'}]})!;assert.deepEqual(profile.children,[{id:'child-a',age:7}]);
 assert.equal(parseFamilyProfile({children:[{id:'a',age:18}]}),null);assert.equal(parseFamilyProfile({children:[{id:'a',age:5},{id:'a',age:4}]}),null);
 assert.equal(parseFamilyProfile({children:[]})?.childrenCount,0);
 const account={id:'a',email:'a@example.test',name:'A',role:'CUSTOMER' as const,hash:'secret',familyProfile:profile};assert.ok(!('familyProfile' in publicAccount(account)));assert.deepEqual(publicAccount(account,true).familyProfile,profile);
});
test('assistant distinguishes discovered venue from paid offer and matches requested category',()=>{
 const reply=helpReply('Where is Octopus Park?');assert.match(reply,/Oktopus Park by We Play/);assert.match(reply,/not confirmed Spotera offers/);
 const base={title:'Play area',businessName:'Venue',city:'Dubai',category:'Kids Play Areas',discountPrice:45,expiryDate:'2099-12-31'};
 const offers=publishedOffers([base,{...base,title:'Cafe',category:'Restaurants'}]);assert.deepEqual(matchingOffers('cafe in Dubai',offers).map(o=>o.title),['Cafe']);
});
