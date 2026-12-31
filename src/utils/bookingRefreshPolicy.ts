// No booking-history polling while customers browse/search, watch stories or open a deal.
// Payment reconciliation remains independent of the currently selected view.
export function needsBookingRefresh(view:string,role:string,checkoutPending=false){
 if(checkoutPending)return true;
 if(role==='ADMIN'||role==='PARTNER')return false;
 return ['bookings','coupons','rewards','profile','booking-confirm','membership'].includes(view);
}
export const bookingRefreshDelay=(random=Math.random())=>45000+Math.floor(Math.max(0,Math.min(1,random))*30000);
