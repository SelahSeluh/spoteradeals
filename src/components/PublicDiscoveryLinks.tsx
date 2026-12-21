import React from 'react';
import {customerText} from '../lib/customerLocale';
import {useApp} from '../context/AppContext';
import {publicNavigation} from '../lib/publicSeo';
export function PublicDiscoveryLinks(){const {language}=useApp();return <nav className="pp-discovery-links" aria-label={customerText('Discover SpoteraDeals',language)}>{publicNavigation.map(link=><a key={link.path} href={link.path}>{customerText(link.label,language)}</a>)}</nav>}
