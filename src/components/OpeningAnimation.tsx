import {LocaleText} from './LocaleText';
import React,{useEffect,useRef} from 'react';
import {useApp} from '../context/AppContext';
import {IntroAnimationConfig} from '../types';
import {safeMediaUrl} from '../utils/postcardSlides';
import {useDesignText} from './DesignPrimitives';
interface OpeningAnimationProps{previewConfig?:IntroAnimationConfig;onPreviewClose?:()=>void;embedded?:boolean}
export const OpeningAnimation:React.FC<OpeningAnimationProps>=({previewConfig,onPreviewClose,embedded=false})=>{
 const {dismissOpeningAnimation,introConfig}=useApp();const d=useDesignText();const config=previewConfig||introConfig;
 const close=useRef(dismissOpeningAnimation);close.current=previewConfig&&onPreviewClose?onPreviewClose:dismissOpeningAnimation;
 const duration=previewConfig?Math.max(1,Math.min(10,config.durationSeconds||3)):3;
 useEffect(()=>{const id=window.setTimeout(()=>close.current(),config.enabled===false?0:duration*1000);return()=>clearTimeout(id)},[config.enabled,duration]);
 const customVideo=previewConfig&&config.backgroundType==='video'?safeMediaUrl(config.videoUrl):undefined;
 return <section className="fn-intro pp-intro-refresh" style={embedded?{position:'absolute',zIndex:1}:undefined} aria-label="SpoteraDeals introduction">
  <div className="pp-intro-composition">{previewConfig&&safeMediaUrl(config.logoUrl)&&<img className="pp-custom-intro-logo" src={safeMediaUrl(config.logoUrl)} alt="SpoteraDeals logo"/>}<div className="pp-intro-water" role="img" aria-label="Family enjoying a sunny day outdoors"/><span className="pp-intro-sun" aria-hidden="true">☀</span><h1>Spotera<span>Deals</span></h1><p>{previewConfig?config.text:<>More fun. More together.</>}</p><div className="pp-intro-coast" aria-hidden="true"/></div>
  {customVideo&&<video className="fn-intro-video" src={customVideo} autoPlay muted playsInline/>}
  <div className="fn-intro-bottom"><div className="fn-intro-progress" aria-hidden="true"><i/><i/><i/></div><button onClick={()=>close.current()}>{d('skip')} <span aria-hidden="true">→</span></button></div>
 </section>
};
