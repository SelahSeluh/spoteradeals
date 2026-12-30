import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowRight,ExternalLink} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {customerText} from '../lib/customerLocale';
import {homeMediaSlides,isEditorialSlide,officialPromotion} from '../utils/homeMedia';
import type {Deal,HomepageConfig} from '../types';

export function HomeMediaCarousel({config,deals}:{config:HomepageConfig;deals:Deal[]}){
 const {language,setActiveView,setSelectedCategory,setSelectedDealId,setSearchQuery}=useApp();
 const tr=(s:string)=>customerText(s,language);
 const slides=useMemo(()=>homeMediaSlides(config,deals),[config,deals]);
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false),[visible,setVisible]=useState(false),[pageVisible,setPageVisible]=useState(true);
 const [interacting,setInteracting]=useState(false);
 const [failedVideo,setFailedVideo]=useState<string|null>(null),[failedImage,setFailedImage]=useState<string|null>(null);
 const root=useRef<HTMLElement>(null),video=useRef<HTMLVideoElement>(null);
 const active=slides[index%Math.max(1,slides.length)];
 const playing=visible&&pageVisible&&!paused&&!reduced&&!interacting;
 useEffect(()=>{
  const mq=typeof window.matchMedia==='function'?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
  const update=()=>setReduced(!!mq?.matches||!!(navigator as Navigator&{connection?:{saveData?:boolean}}).connection?.saveData);
  update();mq?.addEventListener?.('change',update);
  const vis=()=>setPageVisible(!document.hidden);vis();document.addEventListener('visibilitychange',vis);
  let observer:IntersectionObserver|undefined;
  if(typeof IntersectionObserver!=='undefined'&&root.current){observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.15});observer.observe(root.current)}else setVisible(true);
  return()=>{mq?.removeEventListener?.('change',update);document.removeEventListener('visibilitychange',vis);observer?.disconnect()};
 },[]);
 useEffect(()=>{if(!playing||slides.length<2)return;const duration=Math.max(5,Math.min(30,config.heroAutoPlaySpeedSeconds||7));const id=window.setTimeout(()=>setIndex(i=>(i+1)%slides.length),duration*1000);return()=>window.clearTimeout(id)},[index,playing,slides.length,config.heroAutoPlaySpeedSeconds]);
 useEffect(()=>{if(video.current){if(playing)void video.current.play().catch(()=>{});else video.current.pause()}},[active?.id,playing]);
 if(!active)return null;
 const target=deals.find(d=>d.id===active.dealId);
 const external=officialPromotion(active);
 const label=external?tr(active.id==='picnic-ski-birthday'?'Venue offer · archival Ski Dubai photo':'Venue offer · illustrative photo'):active.id==='picnic-dubai-cafe'?tr('Photo taken in Dubai'):isEditorialSlide(active)?tr(active.mediaType==='video'?'Illustrative footage':'Illustrative photo'):active.sponsored?tr('Sponsored'):target&&target.merchantConfirmed!==true?tr('Preview'):target?tr('Featured'):tr('Promotion');
 const showVideo=active.mediaType==='video'&&!!active.videoUrl&&failedVideo!==active.id&&playing;
 function navigate(){if(active.buttonLink?.startsWith('search:')){setSearchQuery(active.buttonLink.slice(7));setActiveView('search');return}if(target){setSelectedDealId(target.id);setActiveView('deal-detail');return}const category=active.buttonLink?.startsWith('category:')?active.buttonLink.slice(9):'All';setSelectedCategory(category as any);setActiveView('explore')}
 
 return <section ref={root} className="spotera-home-media" aria-label={tr('Featured experiences')} aria-roledescription="carousel" onFocusCapture={e=>setInteracting(e.target.matches(":focus-visible"))} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setInteracting(false)}}>
  <div className="spotera-media-stage">
   {(external?.badge||(target?.merchantConfirmed===true&&target.discountPercent>0))&&<span className="spotera-promo-banner">{external?tr(external.badge):`${target!.discountPercent}% ${tr("Off")}`}</span>}
   <img className="spotera-media-poster" key={active.id} src={failedImage===active.id?'/places/skyline.jpg':active.imageUrl} alt="" onError={()=>setFailedImage(active.id)} decoding="async"/>
   {showVideo&&<video ref={video} key={active.id} src={active.videoUrl} poster={active.imageUrl} muted autoPlay playsInline loop preload="metadata" aria-hidden="true" onError={()=>setFailedVideo(active.id)}/>}
   <div className="spotera-media-caption">
    <span className="spotera-media-label">{label}</span><h2>{tr(active.title)}</h2>
    {active.subtitle&&<p>{tr(active.subtitle)}</p>}
    {!active.hideButton&&config.postcardButtonEnabled!==false&&(external?<a className="spotera-media-cta" href={external.url} target="_blank" rel="noopener noreferrer">{tr("Official venue offer")}<ExternalLink size={16}/></a>:<button className="spotera-media-cta" onClick={navigate}>{tr(target?'View offer':active.buttonText||'Explore')}<ArrowRight size={16}/></button>)}
   </div>
  </div>
  {slides.length>1&&<div className="spotera-media-controls"><div className="spotera-media-dots">{slides.map((s,i)=><button key={s.id} type="button" aria-label={tr('Go to slide')+' '+(i+1)} aria-current={i===index%slides.length?'true':undefined} onClick={()=>setIndex(i)}><span/></button>)}</div>{!reduced&&<button className="spotera-media-accessibility" type="button" onClick={()=>setPaused(p=>!p)}>{tr(paused?'Play slideshow':'Pause slideshow')}</button>}</div>}
 </section>
}
