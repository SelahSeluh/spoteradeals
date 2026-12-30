import {test} from 'node:test';
import assert from 'node:assert/strict';
import {approximateLocation,districtPreference,validatePreference,compareDistance} from '../src/lib/locationPreference';
import {readWallet} from '../src/lib/walletLedger';
test('nearby preference is rounded and rejects invalid/outside UAE data',()=>{
 assert.deepEqual(approximateLocation({lat:25.12345,lng:55.3456}),{lat:25.12,lng:55.35});
 assert.equal(approximateLocation({lat:51,lng:0}),null);
 assert.equal(districtPreference('Dubai','Yas Island'),null);
 assert.equal(districtPreference('Dubai','Dubai Marina')?.label,'Dubai Marina');
 assert.equal(districtPreference('Dubai','Majan')?.label,'Majan');
 assert.equal(validatePreference({city:'Fake',label:'x',source:'pin',lat:25,lng:55}),null);
 assert.ok(compareDistance({lat:25,lng:55} as any,{} as any,[],{lat:25,lng:55})<0);
});
test('wallet is account scoped, deduplicated and unavailable rather than inventing a balance',()=>{
 let entry={id:'a',userId:'customer',bookingId:'booking',type:'cancellation_credit',points:100,at:'2026-12-30T00:00:00Z'};
 const wallet=readWallet('customer',{refundPoints:100,pointsLedger:[entry,entry,{...entry,id:'b',userId:'other'},{...entry,id:'c',points:'100'}]});
 assert.equal(wallet.status,'ready');assert.equal(wallet.balance,100);assert.equal(wallet.entries.length,1);
 assert.equal(readWallet('customer',{refundPoints:0}).status,'unavailable');
});
