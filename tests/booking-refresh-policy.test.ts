import test from 'node:test';
import assert from 'node:assert/strict';
import {needsBookingRefresh,bookingRefreshDelay} from '../src/utils/bookingRefreshPolicy';
test('idle discovery never polls customer booking history; payment reconciliation and wallet still refresh',()=>{
 for(const view of ['home','explore','deals','search','deal-detail','business-detail','categories','family','about'])assert.equal(needsBookingRefresh(view,'customer'),false,view);
 for(const view of ['bookings','coupons','rewards','profile','booking-confirm','membership'])assert.equal(needsBookingRefresh(view,'customer'),true,view);
 assert.equal(needsBookingRefresh('home','customer',true),true);
 assert.equal(needsBookingRefresh('admin','ADMIN'),false);
 assert.equal(needsBookingRefresh('partners','PARTNER'),false);
 assert.equal(bookingRefreshDelay(0),45000);assert.equal(bookingRefreshDelay(1),75000);
});
