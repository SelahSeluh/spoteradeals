import {test} from 'node:test';
import assert from 'node:assert/strict';
import {searchPlaces} from '../src/lib/venueSearch';
import {directoryMapPoints,getDirectoryLocation} from '../src/lib/directoryLocations';
test('public directory provides sourced map locations without manufacturing merchant deals',()=>{
 const venues=searchPlaces('','Dubai','All','en');
 const points=directoryMapPoints(venues);
 assert.ok(points.length>=8);
 assert.ok(points.every(p=>p.venue.city==='Dubai'&&p.coords.source.startsWith('https://')&&p.coords.lat>24&&p.coords.lat<26&&p.coords.lng>54&&p.coords.lng<56));
 assert.equal(getDirectoryLocation({id:'not-a-venue'}),null);
 assert.equal(getDirectoryLocation({id:'__proto__'}),null);
 assert.equal(getDirectoryLocation({id:'play-dxb-mall'})?.approximate,true);
});
test('map uses filtered directory, not unrelated locations',()=>{
 const dining=directoryMapPoints(searchPlaces('','Dubai','Restaurants','en'));
 assert.ok(dining.some(x=>x.venue.id==='time-out-market'));
 assert.ok(dining.every(x=>x.venue.category==='Restaurants'));
 assert.equal(directoryMapPoints(searchPlaces('not a real location','Dubai','All','en')).length,0);
 assert.ok(directoryMapPoints(searchPlaces('','Abu Dhabi','All','en')).every(x=>x.venue.city==='Abu Dhabi'));
});