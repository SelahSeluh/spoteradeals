import {HomeMediaCarousel} from '../components/HomeMediaCarousel';
import {compareDistance} from '../lib/locationPreference';
import {findDirectoryVenues} from '../lib/venueDirectory';
import {VenueDirectory} from '../components/VenueDirectory';
import {customerText} from '../lib/customerLocale';
import {homepageLayout} from '../utils/homepageLayout';
import React,{useState} from 'react';
import {Search,Star,Landmark,Waves,ShoppingBag,Utensils,ArrowRight} from 'lucide-react';
import {Deal} from '../types';
import {useApp} from '../context/AppContext';
import {MapArtwork,useDesignText} from '../components/DesignPrimitives';
import {DealCard} from '../components/DealCard';
import {isOfferAvailable} from '../utils/offerAvailability';
import {matchesCategory} from '../utils/categoryMatching';
export const HomePage:React.FC<{onClaimCoupon:(d:Deal)=>void;onBookNow:(d:Deal)=>void}>=()=>{
 const {homepageConfig,user,isLoggedIn,language,selectedCity,deals,businesses,userLocation,setActiveView,setSearchQuery,setSelectedCategory}=useApp();const d=useDesignText();const [query,setQuery]=useState('');
 const hour=Number(new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Dubai'}).format(new Date()));
 const greeting=d(hour<12?'morning':hour<18?'afternoon':'evening');
 const available=deals.filter(x=>isOfferAvailable(x)&&(selectedCity==='All'||x.city===selectedCity));
 const ordered=[...available.filter(x=>x.isFeatured),...available.filter(x=>!x.isFeatured)];if(userLocation)ordered.sort((a,b)=>Number(b.merchantConfirmed===true)-Number(a.merchantConfirmed===true)||compareDistance(a,b,businesses,userLocation));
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
  ...ordered.filter(isKidsOffer).sort((a,b)=>Number(b.merchantConfirmed===true)-Number(a.merchantConfirmed===true)).slice(0,2),
 ].sort((a,b)=>Number(b.merchantConfirmed===true)-Number(a.merchantConfirmed===true)).slice(0,8);
 const directoryOnly=!featured.length&&findDirectoryVenues('',selectedCity).length>0;
 const layout=homepageLayout(homepageConfig.sections);const sectionStyle=(id:string)=>({order:layout.findIndex(s=>s.id===id)});const enabled=(id:string)=>layout.some(s=>s.id===id);
 const categories=[{label:customerText('All',language),value:'All',icon:Star},{label:customerText('Food & Dining',language),value:'Restaurants',icon:Utensils},{label:d('attractions'),value:'Attractions',icon:Landmark},{label:customerText('Waterparks',language),value:'Waterparks',icon:Waves},{label:customerText('Indoor Play',language),value:'Kids Play Areas',icon:ShoppingBag}];
 return <div className="fn-home" style={{display:'flex',flexDirection:'column'}}><section className="fn-hero spotera-media-hero" hidden={!enabled('hero')} style={sectionStyle('hero')}><div className="fn-hero-copy"><p className="fn-greeting">{greeting}{isLoggedIn&&user.name?`, ${user.name.split(' ')[0]}`:''}</p><h1>{customerText('Find your next UAE outing',language)}</h1><p className="mt-2 max-w-prose text-sm font-medium">{customerText('Explore dining, attractions and days out for couples, friends and families.',language)}</p><form className="fn-search" onSubmit={e=>{e.preventDefault();setSearchQuery(query.trim());setActiveView('search')}}><Search size={21}/><input aria-label={d('search')} placeholder={d('search')} value={query} onChange={e=>setQuery(e.target.value)}/><button aria-label={d('searchAction')} hidden={homepageConfig.searchButtonEnabled===false}><ArrowRight size={20}/></button></form></div>{enabled('hero')&&<HomeMediaCarousel config={homepageConfig} deals={available}/>}</section><div className="fn-category-grid" hidden={!enabled('categories')||homepageConfig.categoryButtonsEnabled===false} style={sectionStyle('categories')}>{categories.map(({label,value,icon:Icon})=><button key={value} onClick={()=>{setSelectedCategory(value as any);setActiveView('explore')}}><span className="pp-category-icon"><Icon size={27}/></span><span>{label}</span></button>)}</div><section className="fn-featured" hidden={!enabled('trending')||directoryOnly} style={sectionStyle('trending')}><div className="fn-section-heading"><h2>{!featured.some(x=>x.merchantConfirmed===true)?customerText('Offer previews',language):language==='en'?"Today’s handpicked deals":d('featured')}{selectedCity!=='All'?` · ${customerText(selectedCity,language)}`:''}</h2><button onClick={()=>{setSelectedCategory('All');setActiveView('explore')}}>{d('seeAll')}<ArrowRight size={16}/></button></div><div className="fn-deal-grid">{featured.map((deal,index)=><DealCard key={deal.id} deal={deal} priorityImage={index<2}/>)}</div>{!featured.length&&!directoryOnly&&<div className="fn-empty"><h3>{d('noResults')}</h3><p>{d('trySearch')}</p><button onClick={()=>setActiveView('explore')}>{d('explore')}</button></div>}</section>{enabled('trending')&&!available.some(x=>x.merchantConfirmed===true)&&<div className="px-1" style={{order:layout.length}}><VenueDirectory key={selectedCity} city={selectedCity} initialLimit={directoryOnly?9:3}/></div>}</div>
};
