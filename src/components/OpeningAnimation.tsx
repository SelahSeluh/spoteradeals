import React,{useEffect,useRef} from 'react';
import {useApp} from '../context/AppContext';
import {IntroAnimationConfig} from '../types';
import {safeMediaUrl} from '../utils/postcardSlides';
import {useDesignText} from './DesignPrimitives';
interface OpeningAnimationProps{previewConfig?:IntroAnimationConfig;onPreviewClose?:()=>void;embedded?:boolean}
export const OpeningAnimation:React.FC<OpeningAnimationProps>=({previewConfig,onPreviewClose,embedded=false})=>{
 const {dismissOpeningAnimation,introConfig}=useApp();const d=useDesignText();const config=previewConfig||introConfig;
 const close=useRef(dismissOpeningAnimation);close.current=previewConfig&&onPreviewClose?onPreviewClose:dismissOpeningAnimation;
 const reduced=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const duration=reduced?1:previewConfig?Math.max(2.2,Math.min(10,config.durationSeconds||2.2)):2.2;
 useEffect(()=>{const id=window.setTimeout(()=>close.current(),config.enabled===false?0:duration*1000);return()=>clearTimeout(id)},[config.enabled,duration]);
 const customVideo=previewConfig&&config.backgroundType==='video'?safeMediaUrl(config.videoUrl):undefined;
 const previewLogo=previewConfig&&safeMediaUrl(config.logoUrl);
 return <section className="fn-intro spotera-story spotera-launch" style={{...(embedded?{position:'absolute',zIndex:1}:{}),'--story-duration':duration+'s'} as React.CSSProperties} aria-label="SpoteraDeals introduction">
   <div className="story-backdrop" aria-hidden="true"><picture><source media="(min-width: 1200px) and (min-resolution: 1.5dppx), (min-width: 1921px)" srcSet="/find-your-next/map-4k.webp"/><img src="/find-your-next/map-1920.webp" alt="" fetchPriority="high" width={1920} height={1080}/></picture></div>
   {customVideo&&<video className="story-preview-video" src={customVideo} autoPlay muted playsInline/>}
   <div className="story-content">
     <div className="story-brand" dir="ltr"><img className="story-logo" src={previewLogo||'/spotera-mark.svg'} alt="" width={142} height={142}/><h1>Spotera<span>Deals</span></h1></div>
     <div className="story-copy"><p>{previewConfig?config.text:d('tagline')}</p></div>
   </div>
   <div className="story-controls"><div className="story-track" aria-hidden="true"><i/></div><button type="button" onClick={()=>close.current()}>{d('skip')}</button></div>
 </section>
};
