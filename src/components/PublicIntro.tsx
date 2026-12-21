import React from 'react';
import {useApp} from '../context/AppContext';
import {customerText} from '../lib/customerLocale';
import {PublicDiscoveryLinks} from './PublicDiscoveryLinks';
export function PublicIntro(){const {language}=useApp();const tr=(s:string)=>customerText(s,language);return <section className="pp-public-intro" aria-label={tr("About SpoteraDeals")}><h2>{tr("SpoteraDeals — discover your next great day out")}</h2><p>{tr("Discover dining offers, attractions, activities and experiences across the UAE. Explore family-friendly places on your own, as a couple, with friends or with family. Check each venue’s prices, availability and terms before booking.")}</p><PublicDiscoveryLinks/></section>}
