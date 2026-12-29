import type {Booking} from '../types';
export function cancellationAllowed(booking:Pick<Booking,'date'|'status'|'paymentStatus'>,now=Date.now()){
 if(booking.status==='pending_payment'&&!['paid','paid_points'].includes(booking.paymentStatus||''))return true;
 return booking.status==='confirmed'&&['paid','paid_points'].includes(booking.paymentStatus||'')&&Number.isFinite(Date.parse(booking.date+'T00:00:00+04:00'))&&now<Date.parse(booking.date+'T00:00:00+04:00');
}
