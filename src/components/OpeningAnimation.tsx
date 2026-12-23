import React,{useEffect,useRef,useState} from 'react';
import {useApp} from '../context/AppContext';
import {IntroAnimationConfig} from '../types';
import {originalIntro,restoreOriginalIntro} from '../utils/introConfig';
import {safeMediaUrl} from '../utils/postcardSlides';
import {useDesignText} from './DesignPrimitives';
interface OpeningAnimationProps{previewConfig?:IntroAnimationConfig;onPreviewClose?:()=>void;embedded?:boolean}
export const OpeningAnimation:React.FC<OpeningAnimationProps>=({previewConfig,onPreviewClose,embedded=false})=>{
 const {dismissOpeningAnimation,introConfig}=useApp();const d=useDesignText();const config=restoreOriginalIntro(previewConfig||introConfig)!;
 const close=useRef(dismissOpeningAnimation);close.current=previewConfig&&onPreviewClose?onPreviewClose:dismissOpeningAnimation;
 const reduced=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const duration=reduced?0.6:2.8;
 const skyline='/find-your-next/map-1920.webp';
 const logo=(config.logoUrl==='/spoteradeals-logo.png'?undefined:safeMediaUrl(config.logoUrl))||'/spotera-mark.svg';
 useEffect(()=>{const id=window.setTimeout(()=>close.current(),config.enabled===false?0:duration*1000);return()=>clearTimeout(id)},[config.enabled,duration]);
 return <><style>{`
.spotera-launch.spotera-launch{background:linear-gradient(180deg,#fffdf7,#f8fbff 44%,#fff6e9)!important;color:#15459c!important}
.spotera-launch .story-backdrop{inset:32% 0 0!important}
.spotera-launch .story-backdrop img{width:100%;height:100%;object-fit:cover;object-position:center 70%}
.spotera-launch .story-backdrop:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#f8fbff,#f8fbff00 35%,transparent 75%,#fff6e955)!important}
.spotera-launch .story-brand,.spotera-launch .story-copy,.spotera-launch .story-content,.spotera-launch .story-track i{animation:none!important;transition:none!important}
.spotera-launch.spotera-launch .story-brand h1,.spotera-launch.spotera-launch .story-copy p{color:#15459c!important;text-shadow:none!important}
.spotera-launch .spotera-deal-intro-line{position:absolute;bottom:clamp(82px,17cqh,145px);left:50%;transform:translateX(-50%);z-index:3;width:min(92%,660px);text-align:center;color:#15459c;background:#fffdf2ed;border:1px solid #dce8ee;border-radius:16px;padding:12px 16px;font:700 clamp(10px,2.5cqw,14px)/1.6 system-ui,sans-serif;letter-spacing:.05em}
.spotera-launch .spotera-deal-intro-line b{color:#f67519;margin:0 .25em}
.spotera-launch .story-track{display:none!important}
@keyframes spoteraSoftAppear{from{opacity:0}to{opacity:1}}
.spotera-launch .story-content{animation:spoteraSoftAppear .45s ease-out both!important}
@media(prefers-reduced-motion:reduce){.spotera-launch .story-content{animation:none!important}}
`}</style><section className="spotera-launch" style={{...(embedded?{position:'absolute',zIndex:1}:{}),'--story-duration':duration+'s'} as React.CSSProperties} aria-label="SpoteraDeals introduction">
 <div className="story-backdrop" aria-hidden="true"><picture><source media="(min-width: 1200px) and (min-resolution: 1.5dppx), (min-width: 1921px)" srcSet="/find-your-next/map-4k.webp"/><img src={skyline} alt="" fetchPriority="high" width={1920} height={1080}/></picture></div>
 <div className="story-content"><div className="story-brand" dir="ltr"><img className="story-logo" src={logo} onError={e=>{e.currentTarget.src='/spotera-mark.svg'}} alt="" width={142} height={142}/><h1>Spotera<span>Deals</span></h1></div><div className="story-copy"><p>More fun. More together.</p></div></div>
   <div className="story-controls"><div className="story-track" aria-hidden="true"><i/></div><button type="button" onClick={()=>close.current()}>{d('skip')}</button></div>
 </section></>
};
