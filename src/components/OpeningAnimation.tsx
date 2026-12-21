import React,{useEffect,useRef} from 'react';
import {useApp} from '../context/AppContext';
import {IntroAnimationConfig} from '../types';
import {safeMediaUrl} from '../utils/postcardSlides';
import {INTRO_HD,WELCOME_HD,upgradeIntroPhoto} from '../utils/introPhotos';
import {useDesignText} from './DesignPrimitives';
interface OpeningAnimationProps{previewConfig?:IntroAnimationConfig;onPreviewClose?:()=>void;embedded?:boolean}
export const OpeningAnimation:React.FC<OpeningAnimationProps>=({previewConfig,onPreviewClose,embedded=false})=>{
 const {dismissOpeningAnimation,introConfig}=useApp();const d=useDesignText();const config=previewConfig||introConfig;
 const close=useRef(dismissOpeningAnimation);close.current=previewConfig&&onPreviewClose?onPreviewClose:dismissOpeningAnimation;
 const reduced=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const duration=reduced?1:previewConfig?Math.max(1,Math.min(10,config.durationSeconds||4)):4;
 useEffect(()=>{const id=window.setTimeout(()=>close.current(),config.enabled===false?0:duration*1000);return()=>clearTimeout(id)},[config.enabled,duration]);
 const mainPhoto=useRef<HTMLImageElement>(null), smallPhoto=useRef<HTMLImageElement>(null);
 useEffect(()=>{const cleanup=[mainPhoto.current&&upgradeIntroPhoto(mainPhoto.current,INTRO_HD),smallPhoto.current&&upgradeIntroPhoto(smallPhoto.current,WELCOME_HD)];return()=>cleanup.forEach(fn=>{if(fn)fn()})},[]);
 const customVideo=previewConfig&&config.backgroundType==='video'?safeMediaUrl(config.videoUrl):undefined;
 const previewLogo=previewConfig&&safeMediaUrl(config.logoUrl);
 return <section className="fn-intro spotera-story spotera-launch" style={{...(embedded?{position:'absolute',zIndex:1}:{}),'--story-duration':duration+'s'} as React.CSSProperties} aria-label="SpoteraDeals introduction">
   <div className="story-backdrop" aria-hidden="true"/>
   {customVideo&&<video className="story-preview-video" src={customVideo} autoPlay muted playsInline/>}
   <div className="story-content">
     <div className="story-brand" dir="ltr">{previewLogo&&<img className="story-preview-logo" src={previewLogo} alt="SpoteraDeals logo"/>}<h1>Spotera<span>Deals</span></h1><span className="story-sun" aria-hidden="true">☀</span></div>
     <div className="story-collage" aria-hidden="true">
       <div className="story-orbit"/>
       <div className="story-photo story-photo-main"><img ref={mainPhoto} src="/intro-family.svg" alt="" fetchPriority="high"/></div>
       <div className="story-photo story-photo-small"><img ref={smallPhoto} src="/welcome-family.svg" alt=""/></div>
       <div className="story-stamp">✦</div><div className="story-ticket"><span className="story-ticket-mark"/><b>{d('allCities')}</b></div>
     </div>
     <div className="story-copy"><p>{previewConfig?config.text:d('tagline')}</p><small>{d('discovery')}</small></div>
   </div>
   <div className="story-controls"><div className="story-track" aria-hidden="true"><i/></div><button type="button" onClick={()=>close.current()}>{d('skip')} <span aria-hidden="true">→</span></button></div>
 </section>
};
