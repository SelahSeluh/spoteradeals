import {randomUUID} from 'node:crypto';
import {CommerceError,publicAccount,type Account,type Commerce} from './commerce.js';
export function exportAccount(state:Commerce,account:Account){
 const own=state.users.find(u=>u.id===account.id&&!u.disabled);
 if(!own)throw new CommerceError(401,'Sign in again.');
 const bookings=state.bookings.filter(b=>b.userId===own.id).map(({bookingCode,qrCodeData,checkoutSessionId,paymentIntentId,...b})=>b);
 const requests=(state.familyRequests||[]).filter(r=>r.ownerId===own.id);
 const ids=new Set(requests.map(r=>r.id));
 return {account:publicAccount(own,true),bookings,pointsLedger:(state.pointsLedger||[]).filter(l=>l.userId===own.id),requests,quotes:(state.familyQuotes||[]).filter(q=>ids.has(q.requestId))};
}
export function eraseAccount(state:Commerce,account:Account,now=Date.now()){
 const own=state.users.find(u=>u.id===account.id&&!u.disabled&&u.hash===account.hash);
 if(!own)throw new CommerceError(401,'Sign in again.');
 const today=new Date(now+4*3600000).toISOString().slice(0,10);
 if((own.refundPoints||0)>0||state.bookings.some(b=>b.userId===own.id&&(b.status==='pending_payment'||b.status==='confirmed'&&b.date>=today)))throw new CommerceError(409,'Resolve active bookings or remaining wallet credit with support before deleting your account.');
 // Retain pseudonymous financial/audit records, not contact details or login credentials.
 own.disabled=true;own.email='deleted-'+randomUUID()+'@example.invalid';own.name='Deleted account';own.hash='';delete own.socialId;delete own.vipCheckoutId;delete own.vipUntil;delete own.phone;delete own.familyProfile;
 for(const b of state.bookings.filter(b=>b.userId===own.id)){b.userName='Deleted account';b.userEmail='';b.userPhone='';b.bookingCode='';b.qrCodeData=''}
 const ids=new Set((state.familyRequests||[]).filter(r=>r.ownerId===own.id).map(r=>r.id));
 state.familyRequests=(state.familyRequests||[]).filter(r=>!ids.has(r.id));state.familyQuotes=(state.familyQuotes||[]).filter(q=>!ids.has(q.requestId));
 state.auditLogs.unshift({id:randomUUID(),action:'ACCOUNT_ERASED',actorId:own.id,at:new Date(now).toISOString()});
}
