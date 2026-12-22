import {test} from 'node:test';
import assert from 'node:assert/strict';
import {salesSeries} from '../src/components/admin/SalesTrend';
import type {Booking} from '../src/types';
import {validSnapshotId} from '../src/server/recovery';
test('trend uses verified card sales and Dubai calendar, not pending or points',()=>{
 const booking=(paymentStatus:string,status:string,totalPrice:number)=>({paymentStatus,status,totalPrice,createdAt:'2026-12-21T21:00:00Z'} as Booking);
 const series=salesSeries([booking('paid','confirmed',100),booking('paid','cancelled',50),booking('unpaid','pending_payment',200),booking('paid_points','confirmed',20)],7,Date.parse('2026-12-22T05:00:00Z'));
 assert.equal(series.current.at(-1)?.date,'2026-12-22');assert.equal(series.current.at(-1)?.value,100);assert.equal(series.previous.reduce((n,v)=>n+v.value,0),0);
});
test('backup IDs reject path traversal and unexpected object names',()=>{assert.equal(validSnapshotId('../operations/state'),false);assert.equal(validSnapshotId('1760000000000-12345678-1234-1234-1234-123456789abc'),true)});

import {salesRange} from '../src/components/admin/SalesTrend';
test('custom dates and times use Dubai boundary and exclude later sales',()=>{
 const b=(paidAt:string,totalPrice:number)=>({paidAt,paymentStatus:'paid',status:'confirmed',totalPrice,createdAt:paidAt} as unknown as Booking);
 const r=salesRange([b('2026-12-22T05:00:00Z',50),b('2026-12-22T06:30:00Z',100),b('2026-12-22T07:00:00Z',200)],'2026-12-22','2026-12-22','10:00','10:59');
 assert.equal(r?.total,100);assert.equal(r?.bookingCount,1);assert.equal(r?.prior,50);
 assert.equal(salesRange([],'2026-12-22','2026-12-21'),null);assert.equal(salesRange([],'2026-02-30','2026-03-01'),null);
});
