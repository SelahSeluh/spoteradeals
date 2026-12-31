import React,{useState,useEffect} from 'react';
import type {Booking} from '../../types';
const DAY=86400000, DUBAI_OFFSET=4*3600000;
export const dubaiDay=(now=Date.now())=>new Date(now+DUBAI_OFFSET).toISOString().slice(0,10);
const validDay=(value:string)=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(Date.parse(value)).toISOString().slice(0,10)===value;
const dateBefore=(day:string,n:number)=>new Date(Date.parse(day)-n*DAY).toISOString().slice(0,10);
export function salesRange(bookings:Booking[],from:string,to:string,startTime='00:00',endTime='23:59'){
 if(!validDay(from)||!validDay(to)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime))return null;
 const start=Date.parse(from+'T'+startTime+'+04:00'),end=Date.parse(to+'T'+endTime+'+04:00')+60000;
 const days=Math.round((Date.parse(to)-Date.parse(from))/DAY)+1;if(end<=start||days<1||days>366)return null;
 const value=Array.from({length:days},(_,i)=>({date:dateBefore(to,days-1-i),value:0}));
 let prior=0,total=0,bookingCount=0; const previousStart=start-(end-start);
 for(const b of bookings){if(b.paymentStatus!=='paid'||b.status==='cancelled'||!Number.isFinite(b.totalPrice))continue;
 const stamp=Date.parse((b as Booking & {paidAt?:string}).paidAt||b.createdAt);if(!Number.isFinite(stamp))continue;
 if(stamp>=start&&stamp<end){const slot=value.find(v=>v.date===dubaiDay(stamp));if(slot)slot.value+=b.totalPrice;total+=b.totalPrice;bookingCount++}
 else if(stamp>=previousStart&&stamp<start)prior+=b.totalPrice;
 }
 return {current:value,total,prior,bookingCount};
}
export function salesSeries(bookings:Booking[],days:number,now=Date.now()){
 const to=dubaiDay(now),from=dateBefore(to,days-1);
 return {current:salesRange(bookings,from,to)?.current||[],previous:salesRange(bookings,dateBefore(from,days),dateBefore(from,1))?.current||[]};
}
export function SalesTrend({bookings,remote}:{bookings:Booking[];remote?:"admin"|"partner"}){
 const today=dubaiDay();const [period,setPeriod]=useState('30'),[from,setFrom]=useState(dateBefore(today,29)),[to,setTo]=useState(today),[startTime,setStartTime]=useState('00:00'),[endTime,setEndTime]=useState('23:59');
 const custom=period==='custom';const year=Number(today.slice(0,4));const begin=custom?from:period==='last-year'?String(year-1)+'-01-01':period==='this-year'?String(year)+'-01-01':dateBefore(today,Number(period)-1),finish=custom?to:period==='last-year'?String(year-1)+'-12-31':today;
 const local=salesRange(remote?[]:bookings,begin,finish,custom?startTime:'00:00',custom?endTime:'23:59');
 const [live,setLive]=useState<ReturnType<typeof salesRange>>(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 useEffect(()=>{
   if(!remote||!local)return;
   let disposed=false;const controller=new AbortController();
   setLive(null);setLoading(true);setError('');
   const params=new URLSearchParams({from:begin,to:finish,start:custom?startTime:'00:00',end:custom?endTime:'23:59'});
   fetch('/api/'+remote+'/sales?'+params,{signal:controller.signal,cache:'no-store'}).then(async r=>{const d=await r.json();if(!r.ok||!d.report)throw new Error(d.message||'Sales report unavailable.');if(!disposed)setLive(d.report)}).catch(e=>{if(!disposed)setError(e.message||'Sales report unavailable.')}).finally(()=>{if(!disposed)setLoading(false)});
   return()=>{disposed=true;controller.abort()}
 },[remote,begin,finish,custom,startTime,endTime,!!local]);
 const result=remote?live:local;
 const {current=[],total=0,prior=0,bookingCount=0}=result||{};const max=Math.max(1,...current.map(v=>v.value));const currency=(n:number)=>n.toLocaleString('en-AE',{maximumFractionDigits:2});
 const change=prior>0?(total-prior)/prior*100:null;
 return <section className="spotera-sales-panel"><div className="spotera-sales-head"><div><h2>Sales overview</h2><p>Verified card sales, excluding cancellations · AED · Dubai time</p></div><select aria-label="Sales period" value={period} onChange={e=>setPeriod(e.target.value)}><option value="30">Last 30 days</option><option value="7">Last 7 days</option><option value="90">Last 90 days</option><option value="365">Last 12 months (365 days)</option><option value="this-year">This year</option><option value="last-year">Previous calendar year</option><option value="custom">Custom date & time</option></select></div>
 {custom&&<div className="spotera-sales-filters"><label>From date<input type="date" aria-label="From date" value={from} max={to||today} onChange={e=>setFrom(e.target.value)}/></label><label>From time<input type="time" value={startTime} onChange={e=>setStartTime(e.target.value)}/></label><label>To date<input type="date" value={to} min={from} max={today} onChange={e=>setTo(e.target.value)}/></label><label>To time<input type="time" value={endTime} onChange={e=>setEndTime(e.target.value)}/></label></div>}
 {remote&&local&&!result?<p role={error?'alert':'status'} className="text-slate-600 py-3">{error||'Loading verified sales…'}</p>:!local?<p role="alert" className="text-red-700 py-3">Choose a valid date and time range of up to 366 days.</p>:<><div className="spotera-sales-total">AED {currency(total)} <small>{bookingCount} paid bookings · {change!==null?(change>0?'+':'')+change.toFixed(1)+'% vs previous equal period':total>0?'New sales · no previous sales':'No sales in either period'}</small></div><div className="spotera-sales-bars" aria-label="Daily card sales" style={{gap:current.length>90?'1px':undefined}}>{current.map(v=><div key={v.date} title={v.date+': AED '+currency(v.value)}><i style={{height:Math.max(2,v.value/max*100)+'%'}}/><span className="sr-only">{v.date}: AED {currency(v.value)}</span></div>)}</div><div className="flex justify-between text-xs"><span>{begin}</span><span>{finish}</span></div></>}</section>
}
