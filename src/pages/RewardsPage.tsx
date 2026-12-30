import React,{useState} from 'react';
import {customerText,localizedNumber,localizedAED,localizedDate} from '../lib/customerLocale';
import {Wallet,ReceiptText,ArrowRight,Gift,Coins} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {PageTitle,useDesignText} from '../components/DesignPrimitives';
import {PaymentPolicy} from '../components/PaymentPolicy';
import {GuestAccountPanel} from '../components/GuestAccountPanel';

export function RewardsPage(){
 const {bookings,language,isLoggedIn,setActiveView,walletSnapshot}=useApp();
 const [filter,setFilter]=useState<'all'|'credit'|'used'>('all');
 const d=useDesignText();const tr=(s:string)=>customerText(s,language);const num=(n:number)=>localizedNumber(n,language);
 const guide=<details className="spotera-wallet-guide"><summary><Gift size={18}/>{tr('How your wallet works')}</summary><dl><dt>{tr('Receive credit')}</dt><dd>{tr('Eligible cancellations may add booking credit as points.')}</dd><dt>{tr('Track activity')}</dt><dd>{tr('See credits and deductions in your wallet history.')}</dd><dt>{tr('Use your credit')}</dt><dd>{tr('Use available credit for eligible bookings when checkout is active.')}</dd></dl></details>;
 if(!isLoggedIn)return <section className="fn-narrow fn-wallet paper-picnic-rewards"><PageTitle title={d('wallet')}/><GuestAccountPanel destination="rewards"/>{guide}</section>;
 const ready=walletSnapshot?.status==='ready';const balance=walletSnapshot?.balance??0;
 const entries=ready?walletSnapshot.entries.filter(e=>filter==='all'||(filter==='credit'?e.points>0:e.points<0)):[];
 return <section className="fn-narrow fn-wallet paper-picnic-rewards">
 <PageTitle title={d('wallet')}/>
 <div className="paper-points-hero spotera-wallet-balance"><span className="paper-points-sparkle" aria-hidden="true"><Wallet size={28}/></span><span className="paper-points-label">{tr('Available booking credit')}</span><strong className="paper-points-total">{ready?localizedAED(balance/100,language):'—'}</strong><span className="paper-points-caption">{ready?`${num(balance)} ${tr('points')}`:tr(walletSnapshot?'Wallet temporarily unavailable':'Loading wallet…')}</span></div>
 <div className="paper-points-actions"><button onClick={()=>setActiveView('explore')}><Gift size={17}/>{d('explore')}<ArrowRight size={16}/></button><button onClick={()=>setActiveView('bookings')}><Wallet size={17}/>{tr('My passes')}</button></div>
 <section className="paper-points-activity"><h2><ReceiptText size={20}/>{tr('Points activity')}</h2>
 <div className="spotera-wallet-tabs" role="group" aria-label={tr('Points activity')}>{(['all','credit','used'] as const).map(tab=><button type="button" key={tab} aria-pressed={filter===tab} onClick={()=>setFilter(tab)}>{tr(tab==='all'?'All activity':tab==='credit'?'Credits':'Used')}</button>)}</div>
 {entries.length?<ul>{entries.map(e=><li key={e.id}><div><span>{tr(e.type==='cancellation_credit'?'Cancellation credit':e.type==='booking_debit'?'Booking payment':'Points adjustment')}</span><small>{bookings.find(b=>b.id===e.bookingId)?.dealTitle||''} · {localizedDate(e.at.slice(0,10),language)}</small></div><strong className={e.points<0?'spotera-wallet-debit':''}>{e.points>0?'+':''}{num(e.points)} {tr('points')}</strong></li>)}</ul>:<div className="paper-points-empty"><Coins size={26}/><p role="status">{tr(ready?'No activity in this category.':walletSnapshot?'Wallet temporarily unavailable':'Loading wallet…')}</p></div>}</section>
 {guide}<section className="spotera-wallet-guide"><h2><Gift size={18}/>{tr('Venue rewards')}</h2><p>{tr('Venue rewards are not active yet.')}</p></section><PaymentPolicy language={language}/>
 </section>;
}
