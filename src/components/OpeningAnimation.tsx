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
 const skyline='https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=3840&q=88';
 const logo=(config.logoUrl==='/spoteradeals-logo.png'?undefined:safeMediaUrl(config.logoUrl))||'/spotera-mark.svg';
 useEffect(()=>{const id=window.setTimeout(()=>close.current(),config.enabled===false?0:duration*1000);return()=>clearTimeout(id)},[config.enabled,duration]);
 return <><style>{`
.spotera-launch .story-backdrop,.spotera-launch .story-backdrop img,.spotera-launch .story-brand,.spotera-launch .story-copy,.spotera-launch .story-logo,.spotera-launch .story-content,.spotera-launch .story-track i{animation:none!important;transition:none!important;transform:none!important;filter:none!important}
.spotera-launch .story-backdrop:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,32,54,.23),rgba(0,35,61,.52));pointer-events:none}
.spotera-launch .story-backdrop img{width:100%;height:100%;object-fit:cover;object-position:center center}
@media(max-width:640px){.spotera-launch .story-backdrop img{object-position:52% center}}
`}</style><section className="spotera-launch" style={{...(embedded?{position:'absolute',zIndex:1}:{}),'--story-duration':duration+'s'} as React.CSSProperties} aria-label="SpoteraDeals introduction">
 <div className="story-backdrop" aria-hidden="true"><img src={skyline} alt="" fetchPriority="high" onError={e=>{e.currentTarget.onerror=null;e.currentTarget.src='/find-your-next/map-1920.webp'}}/></div>
 <div className="story-content"><div className="story-brand" dir="ltr"><img className="story-logo" src={logo} onError={e=>{e.currentTarget.src='/spotera-mark.svg'}} alt="" width={142} height={142}/><h1>Spotera<span>Deals</span></h1></div><div className="story-copy"><p>{config.text&&config.text!=='More fun, more together.'?config.text:d('tagline')}</p></div></div>
   <div className="story-controls"><div className="story-track" aria-hidden="true"><i/></div><button type="button" onClick={()=>close.current()}>{d('skip')}</button></div>
 </section></>
};
