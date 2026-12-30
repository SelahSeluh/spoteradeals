import React from 'react';
import {customerText,localizedNumber} from '../lib/customerLocale';
import {Wallet, Gift, ReceiptText, ArrowRight, Star, Coins} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {PageTitle,useDesignText} from '../components/DesignPrimitives';
import {PaymentPolicy} from '../components/PaymentPolicy';
import {GuestAccountPanel} from '../components/GuestAccountPanel';

export function RewardsPage(){
  const {user,bookings,language,loyaltyTiers,isLoggedIn,setActiveView}=useApp();
  const d=useDesignText();const tr=(s:string)=>customerText(s,language);const num=(n:number)=>localizedNumber(n,language);
  const points=user.rewardsPoints||0;
  const credit=user.refundPoints||0;
  const threshold=Math.max(1,loyaltyTiers.vipThreshold||1000);
  const history=bookings.filter(b=>b.pointsCredited);
  const next=Math.max(0,threshold-points);
  if(!isLoggedIn)return <section className="fn-narrow fn-wallet paper-picnic-rewards"><PageTitle title={d('wallet')}/><GuestAccountPanel destination="rewards"/></section>;
  return <section className="fn-narrow fn-wallet paper-picnic-rewards">
    <PageTitle title={language==='en'?'Play more. Earn more.':d('loyalty')} subtitle={language==='en'?'Collect points, unlock rewards and enjoy family perks.':d('tagline')}/>
    <div className="paper-points-hero">
      <span className="paper-points-sparkle" aria-hidden="true"><Coins size={28} strokeWidth={1.8}/></span>
      <span className="paper-points-label">{tr("My points")}</span>
      <strong className="paper-points-total">{num(points)}</strong>
      <span className="paper-points-caption">{tr("Collect points and enjoy more family perks")}</span>
      <div className="paper-points-progress" role="progressbar" aria-label={tr("Points toward next reward")} aria-valuemin={0} aria-valuemax={threshold} aria-valuenow={Math.min(points,threshold)}><span style={{width:`${Math.min(100,points/threshold*100)}%`}}/></div>
      <div className="paper-points-scale"><span>0</span><span>{num(threshold)} {tr('points')}</span></div>
      <div className="paper-points-next"><Gift size={16}/>{next===0?tr('Your next reward level is unlocked!'):`${num(next)} ${tr('points until your next reward level')}`}</div>
    </div>
    <div className="paper-points-actions"><button onClick={()=>setActiveView('explore')}><Star size={17}/> {tr("Explore rewards")} <ArrowRight size={16}/></button><button onClick={()=>setActiveView('bookings')}><Wallet size={17}/> {tr("My passes")}</button></div>
    <section className="paper-points-credit"><div className="paper-points-credit-icon"><Wallet size={21}/></div><div><h2>{tr("Available booking credit")}</h2><p>{tr("Credit issued as in-app points for eligible cancellations")}</p></div><strong>{num(credit)} {tr('points')}</strong></section>
    <section className="paper-points-activity"><h2><ReceiptText size={20}/> {tr("Points activity")}</h2>{history.length?<ul>{history.map(b=><li key={b.id}><span>{b.dealTitle}</span><strong>+{num(b.pointsCredited||0)} {tr('points')}</strong></li>)}</ul>:<div className="paper-points-empty"><Coins size={26} strokeWidth={1.8}/><p>{tr("Your points activity will appear here after qualifying bookings.")}</p></div>}</section>
    <PaymentPolicy language={language}/>
  </section>;
}
