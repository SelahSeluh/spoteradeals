import React from 'react';
import {customerText} from '../lib/customerLocale';
import {useApp} from '../context/AppContext';
import {initialDiscoveryFilters,publicNavigation} from '../lib/publicSeo';
export function PublicDiscoveryLinks(){const {language,setActiveView,setSelectedCity,setSelectedCategory}=useApp();return <nav className="pp-discovery-links" aria-label={customerText('Discover SpoteraDeals',language)}>{publicNavigation.map(link=><a key={link.path} href={link.path} onClick={event=>{if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();if(link.path==='/about'||link.path==='/contact'){setActiveView(link.path==='/about'?'about':'contact');return}const filters=initialDiscoveryFilters(link.path);setSelectedCity(filters.city);setSelectedCategory(filters.category);setActiveView('explore')}}>{customerText(link.label,language)}</a>)}</nav>}
