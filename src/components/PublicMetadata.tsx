import {useEffect} from 'react';
import {useApp} from '../context/AppContext';
import {publicPathForView,publicSeoPages,discoveryPathForFilters,publicDealForId,publicDealPath} from '../lib/publicSeo';
import {isOfferAvailable} from '../utils/offerAvailability';
const viewTitles: Record<string, string> = {
 auth: 'Sign in',
 'deal-detail': 'Offer unavailable',
 search: 'Search offers',
 requests: 'Plan within your budget',
 bookings: 'My passes',
 rewards: 'Wallet',
 favorites: 'Saved experiences',
 settings: 'Settings',
};

export function PublicMetadata(){const {activeView,selectedDealId,deals,selectedCity,selectedCategory}=useApp();useEffect(()=>{
 const path=activeView==='explore'?discoveryPathForFilters(selectedCity,selectedCategory):publicPathForView(activeView);
 const deal=activeView==='deal-detail'?publicDealForId(deals,selectedDealId):undefined;
 const rootAuth=activeView==='auth'&&window.location.pathname==='/'&&['', '#auth'].includes(window.location.hash);
 const meta=path?publicSeoPages[path]:rootAuth?publicSeoPages['/']:null;
 const canonical=deal?publicDealPath(deal.id):path||'/';
 document.title=deal?`${deal.title} | SpoteraDeals`:meta?.title||`${viewTitles[activeView] ?? 'My account'} | SpoteraDeals`;
 const description=deal?deal.description:meta?.description||'Explore family experiences and offers with SpoteraDeals.';
 if(description)document.querySelector('meta[name="description"]')?.setAttribute('content',description);
 document.querySelector('link[rel="canonical"]')?.setAttribute('href',`https://spoteradeals.com${canonical}`);
 const robots=meta||deal&&isOfferAvailable(deal)?'index, follow, max-image-preview:large':'noindex, follow';
 document.querySelector('meta[name="robots"]')?.setAttribute('content',robots);
 document.querySelector('meta[name="googlebot"]')?.setAttribute('content',robots);
 document.querySelector('meta[property="og:title"]')?.setAttribute('content',document.title);
 document.querySelector('meta[property="og:url"]')?.setAttribute('content',`https://spoteradeals.com${canonical}`);
 if(description)document.querySelector('meta[property="og:description"]')?.setAttribute('content',description);
 document.querySelector('meta[name="twitter:title"]')?.setAttribute('content',document.title);
 if(description)document.querySelector('meta[name="twitter:description"]')?.setAttribute('content',description);
 },[activeView,selectedDealId,deals,selectedCity,selectedCategory]);return null}
