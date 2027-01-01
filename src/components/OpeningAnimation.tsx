import React,{useEffect,useRef,useState} from 'react';
import {useApp} from '../context/AppContext';
import {IntroAnimationConfig} from '../types';
import {originalIntro,restoreOriginalIntro} from '../utils/introConfig';
import {safeMediaUrl} from '../utils/postcardSlides';
import {useDesignText} from './DesignPrimitives';
interface OpeningAnimationProps{previewConfig?:IntroAnimationConfig;onPreviewClose?:()=>void;embedded?:boolean}
export const OpeningAnimation:React.FC<OpeningAnimationProps>=({previewConfig,onPreviewClose,embedded=false})=>{
 const {dismissOpeningAnimation,introConfig,language}=useApp();const d=useDesignText();const config=restoreOriginalIntro(previewConfig||introConfig)!;
 const close=useRef(dismissOpeningAnimation);close.current=previewConfig&&onPreviewClose?onPreviewClose:dismissOpeningAnimation;
 const reduced=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const custom=Boolean(previewConfig&&!originalIntro(config));
 const duration=reduced?0:custom?Math.max(1,Math.min(10,Number(config.durationSeconds)||2.8)):2;
 const [slide,setSlide]=useState(0);
 const [leaving,setLeaving]=useState(false);
 const exitTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(exitTimer.current)clearTimeout(exitTimer.current)},[]);
 const handleSkip=()=>{if(leaving)return;setLeaving(true);exitTimer.current=setTimeout(()=>close.current(),320)};
 const slides=custom&&config.backgroundType==='slideshow'?config.slideshowImages.map(safeMediaUrl).filter(Boolean):[];
 const video=custom&&config.backgroundType==='video'?safeMediaUrl(config.videoUrl):undefined;
 const image=custom&&config.backgroundType==='image'?safeMediaUrl(config.backgroundImageUrl):slides[slide%Math.max(1,slides.length)];
 const slogan=custom?(language==='ar'?config.textAr:language==='fr'?config.textFr:language==='ru'?config.textRu:undefined)||config.text||d('tagline'):d('tagline');
 const skyline='/find-your-next/map-1920.webp';
 useEffect(()=>{if(slides.length<2||reduced)return;const timer=setInterval(()=>setSlide(n=>n+1),Math.max(1000,(config.slideshowIntervalSeconds||2)*1000));return()=>clearInterval(timer)},[JSON.stringify(slides),config.slideshowIntervalSeconds,reduced]);
 const logo=(config.logoUrl==='/spoteradeals-logo.png'?undefined:safeMediaUrl(config.logoUrl))||'/spotera-mark.svg';
 // Replays and admin previews also require an explicit Skip action.
 const skipButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{skipButton.current?.focus({preventScroll:true})},[]);
 return <><style>{`
.spotera-launch.spotera-launch{background:linear-gradient(180deg,#f5f9ff,#f8fbff 44%,#eaf4ff)!important;color:#15459c!important}
.spotera-launch .story-backdrop{inset:32% 0 0!important;transform:none!important;animation:none!important;transition:none!important}
.spotera-launch .story-backdrop img,.spotera-launch .story-backdrop video{width:100%;height:100%;object-fit:cover;object-position:center 70%}
.spotera-launch .story-backdrop:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#f8fbff,#f8fbff00 35%,transparent 75%,#eaf4ff55)!important}
.spotera-launch .story-brand,.spotera-launch .story-copy,.spotera-launch .story-content,.spotera-launch .story-track i{animation:none!important;transition:none!important}
.spotera-launch.spotera-launch .story-brand h1,.spotera-launch.spotera-launch .story-copy p{color:#15459c!important;text-shadow:none!important}
.spotera-launch .spotera-deal-intro-line{position:absolute;bottom:clamp(82px,17cqh,145px);left:50%;transform:translateX(-50%);z-index:3;width:min(92%,660px);text-align:center;color:#15459c;background:#f7fbffed;border:1px solid #dce8ee;border-radius:16px;padding:12px 16px;font:700 clamp(10px,2.5cqw,14px)/1.6 system-ui,sans-serif;letter-spacing:.05em}
.spotera-launch .spotera-deal-intro-line b{color:#f67519;margin:0 .25em}
.spotera-launch .story-track{display:none!important}
.spotera-launch .story-controls{position:fixed!important;inset:auto max(16px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) auto!important;left:auto!important;right:max(16px,env(safe-area-inset-right))!important;bottom:max(20px,env(safe-area-inset-bottom))!important;top:auto!important;transform:none!important;width:auto!important;height:auto!important;display:flex!important;align-items:center!important;justify-content:flex-end!important;z-index:100!important;background:transparent!important;padding:0!important;margin:0!important;box-shadow:none!important}
.spotera-launch .story-controls button{position:static!important;transform:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;width:auto!important;min-width:0!important;max-width:150px!important;height:38px!important;min-height:38px!important;padding:0 17px!important;margin:0!important;border-radius:999px!important;border:1px solid #d5e5f7!important;background:#ffffffed!important;color:#15459c!important;font:700 12px/1 system-ui,sans-serif!important;letter-spacing:.01em!important;box-shadow:0 4px 16px #173d6630!important;animation:none!important;transition:background .2s ease,box-shadow .2s ease!important}
.spotera-launch .story-controls button:hover{background:#fff!important;box-shadow:0 5px 18px #173d6640!important}
.spotera-launch .story-controls button:focus-visible{outline:3px solid #ff8a24!important;outline-offset:3px!important}
.spotera-launch.spotera-intro-leaving{opacity:0!important;transition:opacity .32s ease!important;pointer-events:none!important}
@media(max-width:600px){.spotera-launch .story-controls{right:max(14px,env(safe-area-inset-right))!important;bottom:max(14px,env(safe-area-inset-bottom))!important}.spotera-launch .story-controls button{height:36px!important;min-height:36px!important;padding:0 14px!important}}
@keyframes spoteraSoftAppear{from{opacity:0}to{opacity:1}}
.spotera-launch .story-content{left:0!important;right:0!important;margin-inline:auto!important;transform:none!important;animation:none!important}
@media(prefers-reduced-motion:reduce){.spotera-launch .story-content{animation:none!important}}
`}</style><section className={`spotera-launch${leaving?" spotera-intro-leaving":""}`} style={{...(embedded?{position:'absolute',zIndex:1}:{}),'--story-duration':duration+'s'} as React.CSSProperties} role="dialog" aria-modal={embedded?undefined:true} aria-label="SpoteraDeals introduction">
 <div className="story-backdrop" aria-hidden="true">{video&&!reduced?<video src={video} autoPlay muted playsInline loop={config.videoLoop} poster={skyline}/>:image?<img src={image} onError={e=>{e.currentTarget.src=skyline}} alt=""/>:<picture><source media="(min-width: 900px) and (min-resolution: 2dppx), (min-width: 1200px) and (min-resolution: 1.5dppx), (min-width: 1921px)" srcSet="/find-your-next/map-4k.webp"/><img src={skyline} alt="" fetchPriority="high" width={1920} height={1080}/></picture>}</div>
 <div className="story-content"><div className="story-brand" dir="ltr"><img className="story-logo" src={logo} onError={e=>{e.currentTarget.src='/spotera-mark.svg'}} alt="" width={142} height={142}/><h1>Spotera<span>Deals</span></h1></div><div className="story-copy"><p>{slogan}</p></div></div>
   <div className="story-controls"><div className="story-track" aria-hidden="true"><i/></div><button ref={skipButton} type="button" onClick={handleSkip}>{d('skip')}</button></div>
 </section></>
};



