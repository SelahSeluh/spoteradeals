import type {Deal,HeroSlide,HomepageConfig} from '../types';
import {postcardSlides,safeMediaUrl} from './postcardSlides';
import {directVenueVideo} from './venueMedia';

export const defaultHomeMediaSlides:HeroSlide[]=[
 {id:'picnic-cafe',title:'Food & Dining',subtitle:'Discover cafés and dining experiences.',imageUrl:'/home-media/cafe.jpg',videoUrl:'/home-media/cafe.mp4',mediaType:'video',buttonText:'Explore',buttonLink:'category:Restaurants',enabled:true,order:0},
 {id:'picnic-city',title:'Attractions',subtitle:'Discover new places across the UAE.',imageUrl:'/places/skyline.jpg',mediaType:'image',buttonText:'Explore',buttonLink:'category:Attractions',enabled:true,order:1},
 {id:'picnic-play',title:'Indoor Play',subtitle:'Find fun indoor experiences.',imageUrl:'/home-media/play.jpg',videoUrl:'/home-media/play.mp4',mediaType:'video',buttonText:'Explore',buttonLink:'category:Kids Play Areas',enabled:true,order:2},
 {id:'picnic-coast',title:'Waterparks',subtitle:'Find your next day out.',imageUrl:'/places/coast.jpg',mediaType:'image',buttonText:'Explore',buttonLink:'category:Waterparks',enabled:true,order:3},
];
export const isEditorialSlide=(slide:HeroSlide)=>defaultHomeMediaSlides.some(s=>s.id===slide.id)&&!slide.dealId&&!slide.sponsored;
export function homeMediaSlides(config:HomepageConfig,deals:Deal[]):HeroSlide[]{
 const mode=config.heroPostcardMode||'slideshow';
 if(mode!=='slideshow'){
  const image=safeMediaUrl(config.heroImageUrl)||'/places/skyline.jpg';
  return [{id:'custom-postcard',title:config.heroPostcardCaption||'Explore',subtitle:'',imageUrl:image,videoUrl:mode==='video'?directVenueVideo(config.heroVideoUrl):undefined,mediaType:mode==='video'&&directVenueVideo(config.heroVideoUrl)?'video':'image',buttonText:'Explore',enabled:true,order:0}];
 }
 const manual=config.heroSlides?.length?config.heroSlides:config.heroShowEditorialDefaults===false?[]:defaultHomeMediaSlides;
 // Use only confirmed offers as automatically generated promotions. Unconfirmed previews remain in the clearly labeled offers list.
 const confirmed=deals.filter(d=>d.merchantConfirmed===true);
 const custom=postcardSlides({...config,heroSlides:manual,heroIncludeTopOffers:false},deals).map(slide=>({...slide,videoUrl:directVenueVideo(slide.videoUrl),imageUrl:safeMediaUrl(slide.imageUrl)||'/places/skyline.jpg'}));
 const automatic=config.heroIncludeTopOffers===false?[]:postcardSlides({...config,heroSlides:[],heroIncludeTopOffers:true},confirmed).filter(s=>!custom.some(c=>c.dealId===s.dealId)).slice(0,3);
 return [...custom,...automatic].map(s=>({...s,videoUrl:directVenueVideo(s.videoUrl),imageUrl:safeMediaUrl(s.imageUrl)||'/places/skyline.jpg'})).slice(0,10);
}
