import {PublicDiscoveryLinks} from './PublicDiscoveryLinks';
import {WebDiscoverySections,SocialLinks,StoreLinks} from './WebDiscoverySections';
import {LocaleText} from './LocaleText';
import React from 'react';
import {useApp} from '../context/AppContext';
import {PaperWordmark} from './Navbar';
import {useDesignText} from './DesignPrimitives';
export const Footer:React.FC=()=>{const {setActiveView,replaySplashAnimation,isPartnerAuthenticated,isAdminAuthenticated,language}=useApp();const d=useDesignText();return <footer className="fn-footer"><WebDiscoverySections/><PublicDiscoveryLinks/><PaperWordmark/><p>{d('tagline')}</p><div className="fn-public-footer-links"><a href="/faq" onClick={event=>{if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();setActiveView('faq')}}>{d('help')}</a><a href="/privacy" onClick={event=>{if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();setActiveView('privacy')}}>{d('privacy')}</a><a href="/terms" onClick={event=>{if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();setActiveView('terms')}}>{d('terms')}</a><button onClick={()=>setActiveView('partners')}>{isPartnerAuthenticated||isAdminAuthenticated?d('partner'):language==='ar'?'أضف نشاطك التجاري':'List your business'}</button><a href="/photo-credits.html">{language==='ar'?'حقوق الصور':'Photo credits'}</a><button onClick={replaySplashAnimation}>{d('replay')}</button></div><div className="spotera-footer-extras"><SocialLinks/><StoreLinks/></div><small>© {new Date().getFullYear()}{' '}<LocaleText value={"SpoteraDeals · UAE"}/></small></footer>};

