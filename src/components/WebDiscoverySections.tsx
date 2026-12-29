import {customerText} from '../lib/customerLocale';
import {useApp} from '../context/AppContext';
import React, {useEffect, useState} from 'react';
import {Instagram, Mail, Star, Smartphone, Send, ArrowUpRight} from 'lucide-react';
import './WebDiscoverySections.css';

const androidUrl = import.meta.env.VITE_GOOGLE_PLAY_URL || '';
const iosUrl = import.meta.env.VITE_APP_STORE_URL || '';
const whatsappUrl = import.meta.env.VITE_WHATSAPP_URL || '';
const youtubeUrl = import.meta.env.VITE_YOUTUBE_URL || '';

export function isInstalledApp() {
  if (typeof window === 'undefined') return false;
  return Boolean((window as Window & {Capacitor?: {isNativePlatform?: () => boolean}}).Capacitor?.isNativePlatform?.())
    || Boolean(window.matchMedia?.('(display-mode: standalone)').matches)
    || (navigator as Navigator & {standalone?: boolean}).standalone === true;
}

export const StoreLinks: React.FC = () => {
  const {language}=useApp();const tr=(s:string)=>customerText(s,language);
  const [installed, setInstalled] = useState(isInstalledApp);
  useEffect(() => {
    const media = window.matchMedia('(display-mode: standalone)');
    const update = () => setInstalled(isInstalledApp());
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);
  if (installed) return null;
  return <div className="spotera-store-links">
    {iosUrl ? <a href={iosUrl} target="_blank" rel="noopener noreferrer" className="spotera-store-link"><span className="spotera-store-mark">●</span><span><small>{tr("Download on the")}</small><strong>App Store</strong></span></a> : <div className="spotera-store-link spotera-store-disabled" title={tr("App Store release pending")}><span className="spotera-store-mark">●</span><span><small>{tr("Coming soon to the")}</small><strong>App Store</strong></span></div>}
    {androidUrl ? <a href={androidUrl} target="_blank" rel="noopener noreferrer" className="spotera-store-link"><span className="spotera-store-mark">▶</span><span><small>{tr("GET IT ON")}</small><strong>Google Play</strong></span></a> : <div className="spotera-store-link spotera-store-disabled" title={tr("Google Play release pending")}><span className="spotera-store-mark">▶</span><span><small>{tr("Coming soon to")}</small><strong>Google Play</strong></span></div>}
  </div>;
};

export const SocialLinks: React.FC = () => {const {language,setActiveView}=useApp();const tr=(s:string)=>customerText(s,language);return <nav className="spotera-social" aria-label={tr("Social and support")}>
  <a href="https://www.instagram.com/spoteradealsae/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram size={19}/></a>
  <a href="/contact" onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();setActiveView("contact")}}} aria-label={tr("Email support")}><Mail size={19}/></a>
  {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
  {youtubeUrl && <a href={youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube</a>}
</nav>};

const Feedback: React.FC = () => {const {language,setActiveView}=useApp();return <a className="spotera-feedback-submit" href="/contact" onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();setActiveView("contact")}}}><Send size={15}/> {customerText("Share feedback with our team",language)}</a>};

export const WebDiscoverySections: React.FC = () => {
  const {language,setActiveView}=useApp();const tr=(s:string)=>customerText(s,language);
  const [installed,setInstalled] = useState(isInstalledApp);
  useEffect(()=>{const media=window.matchMedia('(display-mode: standalone)');const update=()=>setInstalled(isInstalledApp());media.addEventListener?.('change',update);return()=>media.removeEventListener?.('change',update)},[]);
  if (installed || (typeof window!=='undefined' && window.self!==window.top)) return null;
  return <section className="spotera-footer-showcase" aria-label={tr("SpoteraDeals app and community")}>
    <div className="spotera-footer-showcase-copy">
      <span className="spotera-footer-kicker"><Smartphone size={17}/> {tr('Explore SpoteraDeals')}</span>
      <h2>{tr("Discover more. Enjoy more.")}</h2>
      <p>{tr("Family experiences, local offers and great days out — all in one place.")}</p>
      <StoreLinks/>
      <Feedback/>
    </div>
    <svg className="spotera-skyline" viewBox="0 0 700 130" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M0 128V100h35V76h22v52h24V88h24V60h20v68h28V92h28V44h15V21h7v23h15v84h22V81h18V63h24v65h18V91h28V70h16v58h20V54h13V32h9V12h5v20h9v22h13v74h27V84h20v44h25V66h28v62h23V99h35V76h18v52h24V88h25v40h27V97h20v31h30V104h30v24Z" fill="currentColor"/></svg><div className="spotera-device-wrap"><a href="/explore" onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();setActiveView("explore")}}} className="spotera-device" aria-label={tr("Explore SpoteraDeals")}><img src="/places/skyline.jpg" loading="lazy" decoding="async" onError={e=>{if(e.currentTarget.getAttribute('src')!=='/places/coast.jpg')e.currentTarget.src='/places/coast.jpg';else e.currentTarget.style.visibility='hidden'}} alt={tr("Family adventure")} style={{width:'100%',height:'100%',objectFit:'cover'}}/></a><span className="spotera-preview-caption">{tr("Explore SpoteraDeals")}</span></div>
  </section>;
};
