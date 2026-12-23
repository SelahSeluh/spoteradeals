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
 const duration=reduced?0.6:Math.max(1.8,Math.min(3.2,Number(config.durationSeconds)||2.6));
 const [slide,setSlide]=useState(0);const [failed,setFailed]=useState(false);const [ready,setReady]=useState(false);
 const images=(config.slideshowImages||[]).map(safeMediaUrl).filter((v):v is string=>!!v);
 const video=config.backgroundType==='video'?safeMediaUrl(config.videoUrl):undefined;
 const image=config.backgroundType==='slideshow'?images[slide%Math.max(1,images.length)]:config.backgroundType==='image'?safeMediaUrl(config.backgroundImageUrl):undefined;
 const original=originalIntro(config);
 const custom=!original&&!failed&&(!!video||!!image&&image!=='/find-your-next/map-4k.webp'||config.backgroundType==='solid');
 useEffect(()=>{const id=window.setTimeout(()=>close.current(),config.enabled===false?0:duration*1000);return()=>clearTimeout(id)},[config.enabled,duration]);
 useEffect(()=>{setFailed(false);setReady(false)},[video,image]);
 useEffect(()=>{if(reduced||config.backgroundType!=='slideshow'||images.length<2)return;const id=window.setInterval(()=>setSlide(i=>i+1),Math.max(1,Number(config.slideshowIntervalSeconds)||2)*1000);return()=>clearInterval(id)},[reduced,config.backgroundType,images.length,config.slideshowIntervalSeconds]);
 const logo=(config.logoUrl==='/spoteradeals-logo.png'?undefined:safeMediaUrl(config.logoUrl))||'/spotera-mark.svg';
 return <><style>{`\n.spotera-launch .story-backdrop img,.spotera-launch .story-backdrop picture,.spotera-launch .story-backdrop video{animation:none!important;transform:none!important;filter:none!important}\n.spotera-launch .story-brand,.spotera-launch .story-copy,.spotera-launch .story-logo,.spotera-launch .story-content{animation:none!important;transform:none!important}\n.spotera-launch .story-content{animation:spoteraOrganicReveal .75s ease-out both!important}\n.spotera-launch .story-backdrop{animation:none!important}\n.spotera-launch .story-backdrop:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,32,56,.12),rgba(5,38,63,.36));pointer-events:none}\n@keyframes spoteraOrganicReveal{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}\n@media(prefers-reduced-motion:reduce){.spotera-launch *{animation:none!important;transition:none!important}}\n`}</style><section className={'spotera-launch'+(custom?' spotera-custom-intro':'')} style={{...(embedded?{position:'absolute',zIndex:1}:{}),'--story-duration':duration+'s'} as React.CSSProperties} aria-label="SpoteraDeals introduction">
   <div className="story-backdrop" aria-hidden="true" style={custom&&config.backgroundType==='solid'?{background:`linear-gradient(135deg,${config.solidGradient.from},${config.solidGradient.via},${config.solidGradient.to})`}:undefined}>
     {!failed&&!reduced&&video&&custom?<video key={video} src={video} poster="/find-your-next/map-1920.webp" autoPlay muted playsInline loop={config.videoLoop} onError={()=>setFailed(true)}/>:custom&&image?<img key={image} src={image} alt="" onError={()=>setFailed(true)}/>:custom?null:<picture><source media="(min-width: 1200px) and (min-resolution: 1.5dppx), (min-width: 1921px)" srcSet="/find-your-next/map-4k.webp"/><img src="/find-your-next/map-1920.webp" alt="" fetchPriority="high" width={1920} height={1080}/></picture>}
     {original&&!failed&&!reduced&&video&&<video key={video} src={video} autoPlay muted playsInline loop={config.videoLoop} onLoadedData={()=>setReady(true)} onError={()=>setFailed(true)} className="story-original-video" style={{opacity:ready?1:0}}/>}
   </div>
   <div className="story-content"><div className="story-brand" dir="ltr"><img className="story-logo" src={logo} onError={e=>{e.currentTarget.src='/spotera-mark.svg'}} alt="" width={142} height={142}/><h1>Spotera<span>Deals</span></h1></div><div className="story-copy"><p>{config.text&&config.text!=='More fun, more together.'?config.text:d('tagline')}</p></div></div>
   <div className="story-controls"><div className="story-track" aria-hidden="true"><i/></div><button type="button" onClick={()=>close.current()}>{d('skip')}</button></div>
 </section></>
};
