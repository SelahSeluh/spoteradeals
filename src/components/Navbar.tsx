import {translateLiteral} from './LocaleText';
import React from 'react';
import {MapPin,ArrowLeft} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {LanguagePicker,useDesignText} from './DesignPrimitives';

export const PaperWordmark=()=> <span className="paper-wordmark"><span className="wordmark-name">Spotera<span>Deals</span><i aria-hidden="true">☀</i></span></span>;

export const Navbar:React.FC=()=>{
  const {activeView,setActiveView,selectedCity,setSelectedCity,goBack,language,isLoggedIn}=useApp();
  const d=useDesignText();
  const links=[
    {id:'home',label:d('home'),views:['home','deals']},
    {id:'explore',label:d('explore'),views:['explore','categories','search']},
    {id:'requests',label:translateLiteral('Plan',language),views:['requests']},
    {id:'bookings',label:d('passes'),views:['bookings','family']},
    {id:'rewards',label:d('wallet'),views:['rewards']},
    {id:'profile',label:d('profile'),views:['profile','settings','membership']},
  ] as const;
  const isPrimary=links.some(link=>link.id===activeView);
  const hasPageBack=['deal-detail','settings','faq','contact'].includes(activeView);
  return <header className="paper-nav spotera-clean-header">
    <div className="paper-nav-inner">
      <div className="spotera-brand-group">
        {!isPrimary&&!hasPageBack&&activeView!=='deals'&&<button type="button" aria-label={d('back')} className="fn-icon spotera-back-button" onClick={goBack}><ArrowLeft size={20}/></button>}
        <button type="button" className="spotera-brand-home" aria-label={`SpoteraDeals · ${d('home')}`} onClick={()=>setActiveView('home')}><span dir="ltr"><PaperWordmark/></span></button>
      </div>
      <nav className="spotera-desktop-nav" aria-label={translateLiteral('Main navigation',language)}>
        {links.filter(link=>link.id!=='profile'||isLoggedIn).map(({id,label,views})=>{
          const current=(views as readonly string[]).includes(activeView);
          return <button type="button" aria-current={current?'page':undefined} className={current?'selected':''} key={id} onClick={()=>setActiveView(id)}>{label}</button>
        })}
      </nav>
      {!isLoggedIn && <button type="button" className="spotera-sign-in" onClick={()=>setActiveView('auth')}>{d('login')}</button>}
      <div className="paper-nav-actions">
        <LanguagePicker compact/>
        <label className="fn-city spotera-compact-select spotera-compact-city"><MapPin size={14} aria-hidden="true"/><span className="spotera-select-caption" aria-hidden="true">{selectedCity==='All'?d('allCities'):translateLiteral(selectedCity,language)}</span><select aria-label={translateLiteral('Choose city',language)} value={selectedCity} onChange={e=>setSelectedCity(e.target.value as typeof selectedCity)}>{['All','Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah','Fujairah','Umm Al Quwain'].map(c=><option key={c} value={c}>{c==='All'?d('allCities'):translateLiteral(c,language)}</option>)}</select></label>
      </div>
    </div>
  </header>
};
