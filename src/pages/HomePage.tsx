import {customerText} from '../lib/customerLocale';
import {homepageLayout} from '../utils/homepageLayout';
import React,{useState} from 'react';
import {Search,Star,Landmark,Waves,ShoppingBag,Utensils,ArrowRight,Calculator} from 'lucide-react';
import {Deal} from '../types';
import {useApp} from '../context/AppContext';
import {MapArtwork,useDesignText} from '../components/DesignPrimitives';
import {DealCard} from '../components/DealCard';
import {isOfferAvailable} from '../utils/offerAvailability';
import {matchesCategory} from '../utils/categoryMatching';
export const HomePage:React.FC<{onClaimCoupon:(d:Deal)=>void;onBookNow:(d:Deal)=>void}>=()=>{
 const {homepageConfig,user,isLoggedIn,language,selectedCity,deals,setActiveView,setSearchQuery,setSelectedCategory}=useApp();const d=useDesignText();const [query,setQuery]=useState('');
 const hour=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Dubai'}).format(new Date()));
 const greeting=d(hour<12?'morning':hour<18?'afternoon':'evening');
 const available=deals.filter(x=>isOfferAvailable(x)&&(selectedCity==='All'||x.city===selectedCity));
 const ordered=[...available.filter(x=>x.isFeatured),...available.filter(x=>!x.isFeatured)];
 const isKidsOffer=(deal:Deal)=>
  ['Kids Play Areas','Kids & Family','Birthday Parties','Summer Camps','Holiday Camps'].includes(deal.category)
  || /\b(?:kids?|kidz\w*|children|child|toddler|junior)\b/i.test(deal.title)
  || /^\s*(?:ages?\s+)?\d+\s*[-–—]\s*(?:1[0-6]|[0-9])\b/i.test(deal.targetAgeGroup || deal.ageRange || '');
 const generalOffers=ordered.filter(deal=>!isKidsOffer(deal));
 const picked:Deal[]=[];
 const sections=[
  (deal:Deal)=>matchesCategory(deal,'Restaurants'),
  (deal:Deal)=>deal.category==='Attractions'&&!matchesCategory(deal,'Waterparks'),
  (deal:Deal)=>deal.category==='Hotels',
  (deal:Deal)=>matchesCategory(deal,'Waterparks'),
  (deal:Deal)=>deal.category==='Entertainment'||deal.category==='Family Experiences',
 ];
 for(const matches of sections){
  const deal=generalOffers.find(offer=>!picked.includes(offer)&&matches(offer));
  if(deal)picked.push(deal);
 }
 const featured=[
  ...picked,
  ...generalOffers.filter(deal=>!picked.includes(deal)),
  ...ordered.filter(isKidsOffer).slice(0,2),
 ].slice(0,8);
 const layout=homepageLayout(homepageConfig.sections);const sectionStyle=(id:string)=>({order:layout.findIndex(s=>s.id===id)});const enabled=(id:string)=>layout.some(s=>s.id===id);
 const categories=[{label:customerText('All',language),value:'All',icon:Star},{label:customerText('Food & Dining',language),value:'Restaurants',icon:Utensils},{label:d('attractions'),value:'Attractions',icon:Landmark},{label:customerText('Waterparks',language),value:'Waterparks',icon:Waves},{label:customerText('Indoor Play',language),value:'Kids Play Areas',icon:ShoppingBag}];
 return <><style>{`.sd-budget-shortcut{display:flex;align-items:center;gap:12px;margin:12px 16px 8px;padding:12px 14px;border:1px solid #d7e5eb;border-radius:18px;background:#f4fbff;color:#194b83;box-shadow:0 3px 14px #1647790a}.sd-budget-shortcut-icon{display:grid;place-items:center;width:39px;height:39px;flex:none;border-radius:13px;background:#e2f0ff}.sd-budget-shortcut-copy{display:flex;flex:1;min-width:0;flex-direction:column;gap:3px}.sd-budget-shortcut-copy strong{font-size:14px;line-height:1.2}.sd-budget-shortcut-copy small{font-size:11px;line-height:1.35;color:#52677c}.sd-budget-shortcut button{display:flex;align-items:center;gap:4px;min-height:38px;padding:0 12px;flex:none;border-radius:12px;background:#164b9c;color:white;font-size:12px;font-weight:750}@media(max-width:370px){.sd-budget-shortcut{gap:8px;margin-inline:10px;padding:10px}.sd-budget-shortcut-copy small{font-size:10px}.sd-budget-shortcut button{padding:0 8px}}`}</style><div className="fn-home" style={{display:'flex',flexDirection:'column'}}><section className="fn-hero" hidden={!enabled('hero')} style={sectionStyle('hero')}><div className="fn-hero-copy"><p className="fn-greeting">{greeting}{isLoggedIn&&user.name?`, ${user.name.split(' ')[0]}`:''}</p><h1>{customerText('Find your next UAE outing',language)}</h1><p className="mt-2 max-w-prose text-sm font-medium">{customerText('Explore dining, attractions and days out for couples, friends and families.',language)}</p><form className="fn-search" onSubmit={e=>{e.preventDefault();setSearchQuery(query.trim());setActiveView('search')}}><Search size={21}/><input aria-label={d('search')} placeholder={d('search')} value={query} onChange={e=>setQuery(e.target.value)}/><button aria-label={d('searchAction')}><ArrowRight size={20}/></button></form></div></section><div className="fn-category-grid" hidden={!enabled('categories')} style={sectionStyle('categories')}>{categories.map(({label,value,icon:Icon})=><button key={value} onClick={()=>{setSelectedCategory(value as any);setActiveView('explore')}}><span className="pp-category-icon"><Icon size={27}/></span><span>{label}</span></button>)}</div><section className="sd-budget-shortcut" style={{order:0.5}} aria-label={customerText("Plan within your budget",language)}><span className="sd-budget-shortcut-icon"><Calculator size={21}/></span><span className="sd-budget-shortcut-copy"><strong>{customerText("Your day, your budget.",language)}</strong><small>{customerText("Find group deals or request a custom offer from venues.",language)}</small></span><button type="button" onClick={()=>setActiveView("requests")} aria-label={customerText("Plan within your budget",language)}>{customerText("Plan",language)} <ArrowRight size={16}/></button></section><section className="fn-featured" hidden={!enabled('trending')} style={sectionStyle('trending')}><div className="fn-section-heading"><h2>{language==='en'?"Today’s handpicked deals":d('featured')}{selectedCity!=='All'?` · ${customerText(selectedCity,language)}`:''}</h2><button onClick={()=>{setSelectedCategory('All');setActiveView('explore')}}>{d('seeAll')}<ArrowRight size={16}/></button></div><div className="fn-deal-grid">{featured.map((deal,index)=><DealCard key={deal.id} deal={deal} priorityImage={index<2}/>)}</div>{!featured.length&&<div className="fn-empty"><h3>{d('noResults')}</h3><p>{d('trySearch')}</p><button onClick={()=>setActiveView('explore')}>{d('explore')}</button></div>}</section></div></>
};
