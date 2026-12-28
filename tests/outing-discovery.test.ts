import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mapsLink,readStops,outingTotal} from '../src/lib/outing';
import {searchPlaces,matchesWords} from '../src/lib/venueSearch';
import {getDealCoordinates,nearVenue} from '../src/lib/geoUtils';
import {renewalState,openInRange,uaeInput,fromUaeInput} from '../src/utils/catalogDates';
import type {Deal} from '../src/types';

test('invalid stored stops and duplicates never become links or costs',()=>{
 assert.deepEqual(readStops('{'),[]);
 const items=readStops(JSON.stringify([null,{id:'nope'},{id:'oktopus',cost:'-12'},{id:'oktopus',cost:'10'}]));
 assert.deepEqual(items,[{id:'oktopus',cost:''}]);
 assert.deepEqual(outingTotal(items,50),{total:0,remaining:50,missing:1});
});
test('outing calculations preserve fils, zero costs and overspending',()=>{
 const stops=[{id:'img',cost:'0'},{id:'fluffin',cost:'99.90'},{id:'oktopus',cost:'0.20'}];
 assert.deepEqual(outingTotal(stops,100),{total:100.1,remaining:-0.1,missing:0});
});
test('directory respects city, transliteration aliases, punctuation and localized terms',()=>{
 assert.ok(matchesWords('cafe fluffin','Fluffin Dog Café'));
 assert.equal(searchPlaces('Octopus park','Dubai')[0].id,'oktopus');
 assert.equal(searchPlaces('Octopus park','Abu Dhabi').length,0);
 assert.ok(searchPlaces('دبي','All','All','ar').length>0);
 const url=new URL(mapsLink(searchPlaces('fluffin')[0]));
 assert.equal(url.hostname,'www.google.com');assert.match(url.searchParams.get('query')!,/Fluffin Dog Café.*Dubai/);
});
test('nearby only uses valid pins with a real location',()=>{
 const d={businessId:'v',city:'Dubai'} as Deal;
 assert.equal(getDealCoordinates(d),null);
 assert.equal(getDealCoordinates({...d,lat:0,lng:0}),null);
 const point={lat:25.20,lng:55.27};
 const venues=[{id:'v',coordinates:point}];
 assert.equal(nearVenue(d,venues,null),false);
 assert.equal(nearVenue(d,venues,point),true);
 assert.equal(nearVenue(d,venues,{...point,lat:25.4}),false);
});
test('renewal queue respects UAE midnight, flash expiry and drafts',()=>{
 const now=Date.parse('2026-12-31T19:59:59Z');
 const d={expiryDate:'2026-12-31'};
 assert.equal(renewalState(d,now),'soon');
 assert.equal(renewalState(d,now+1000),'expired');
 assert.equal(renewalState({...d,isPublished:false},now),'hidden');
 assert.equal(renewalState({...d,flashDealExpiresAt:'2026-12-31T19:00Z'},now),'expired');
 assert.equal(renewalState({expiryDate:'2027-01-08'},now),'later');
});
test('date searches check actual venue weekdays, end dates and reversed ranges',()=>{
 const now=Date.parse('2026-12-29T12:00Z');
 const d={expiryDate:'2027-01-02',bookingWeekdays:[6]};
 assert.ok(!openInRange(d,'2026-12-30','2027-01-01',now));
 assert.ok(openInRange(d,'2026-12-30','2027-01-02',now));
 assert.ok(!openInRange(d,'2027-01-03','2027-01-02',now));
});
test('admin flash dates remain UAE local across the year boundary',()=>{
 assert.equal(uaeInput('2026-12-31T21:05:00Z'),'2027-01-01T01:05');
 assert.equal(fromUaeInput('2027-01-01T01:05'),'2026-12-31T21:05:00.000Z');
 assert.equal(fromUaeInput(''),undefined);
});
