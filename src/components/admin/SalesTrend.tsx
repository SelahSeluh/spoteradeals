import React,{useState} from 'react';
import type {Booking} from '../../types';
export function salesSeries(bookings:Booking[],days:number,now=Date.now()){
 const end=new Date(now+4*3600000).toISOString().slice(0,10);
 const start=Date.parse(end+'T00:00:00Z');
 const values=Array.from({length:days*2},(_,i)=>({date:new Date(start-(days*2-1-i)*86400000).toISOString().slice(0,10),value:0}));
 for(const b of bookings){if(b.paymentStatus!=='paid'||b.status==='cancelled'||!Number.isFinite(b.totalPrice))continue;
 const stamp=(b as Booking & {paidAt?:string}).paidAt||b.createdAt;if(!Number.isFinite(Date.parse(stamp)))continue;
 const date=new Date(Date.parse(stamp)+4*3600000).toISOString().slice(0,10);const slot=values.find(v=>v.date===date);if(slot)slot.value+=b.totalPrice;
 }
 return {current:values.slice(days),previous:values.slice(0,days)};
}
export function SalesTrend({bookings}:{bookings:Booking[]}){
 const [days,setDays]=useState(7);const {current,previous}=salesSeries(bookings,days);
 const total=current.reduce((a,b)=>a+b.value,0),prior=previous.reduce((a,b)=>a+b.value,0);
 const max=Math.max(1,...current.map(v=>v.value));const currency=(n:number)=>n.toLocaleString('en-AE',{maximumFractionDigits:2});
 return <section className="spotera-sales-panel"><div className="spotera-sales-head"><div><h2>Card sales trend</h2><p>Verified, non-cancelled card purchases · AED · Dubai time</p></div><select aria-label="Sales period" value={days} onChange={e=>setDays(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option></select></div><div className="spotera-sales-total">AED {currency(total)} <small>{prior>0?((total-prior)/prior*100).toFixed(1)+'% vs previous period':total>0?'New sales · no previous sales':'No sales in either period'}</small></div><div className="spotera-sales-bars" aria-label="Daily card sales">{current.map(v=><div key={v.date} title={v.date+': AED '+currency(v.value)}><i style={{height:Math.max(2,v.value/max*100)+'%'}}/><span className="sr-only">{v.date}: AED {currency(v.value)}</span></div>)}</div><div className="flex justify-between text-xs"><span>{current[0].date}</span><span>{current.at(-1)?.date}</span></div></section>
}
