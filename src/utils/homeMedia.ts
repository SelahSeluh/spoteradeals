import type {Deal,HeroSlide,HomepageConfig} from '../types';
import {postcardSlides,safeMediaUrl} from './postcardSlides';
import {directVenueVideo} from './venueMedia';

const externalPromotions:Record<string,{url:string;badge:string;until:string}>={
 'picnic-ski-birthday':{url:'https://www.skidxb.com/en-ae/ski-dubai/free-birthday-pass',badge:'Free birthday pass',until:'2027-01-06T00:00:00+04:00'},
 'picnic-ski-dining':{url:'https://www.skidxb.com/en-ae/ski-dubai/offers',badge:'20% dining discount',until:'2027-01-06T00:00:00+04:00'},
};
export function officialPromotion(slide:HeroSlide,now=Date.now()){const promotion=externalPromotions[slide.id];return promotion&&now<Date.parse(promotion.until)?promotion:undefined;}
export const defaultHomeMediaSlides:HeroSlide[]=[
 {id:'picnic-cafe',title:'Food & Dining',subtitle:'Discover cafés and dining experiences.',imageUrl:'/home-media/cafe.jpg',videoUrl:'/home-media/cafe.mp4',mediaType:'video',buttonText:'Explore',buttonLink:'category:Restaurants',enabled:true,order:0},
 {id:'picnic-city',title:'Attractions',subtitle:'Discover new places across the UAE.',imageUrl:'/places/skyline.jpg',mediaType:'image',buttonText:'Explore',buttonLink:'category:Attractions',enabled:true,order:1},
 {id:'picnic-play',title:'Indoor Play',subtitle:'Find fun indoor experiences.',imageUrl:'/home-media/play.jpg',videoUrl:'/home-media/play.mp4',mediaType:'video',buttonText:'Explore',buttonLink:'category:Kids Play Areas',enabled:true,order:2},
 {id:'picnic-celebration',title:'Birthday & celebrations',subtitle:'Discover birthday outings for adults, friends and families.',imageUrl:'/home-media/celebration.jpg',videoUrl:'/home-media/celebration.mp4',mediaType:'video',buttonText:'Explore',buttonLink:'search:birthday',enabled:true,order:3},
 {id:'picnic-dubai-cafe',title:'Dubai cafés',subtitle:'Discover local dining and cafés.',imageUrl:'/home-media/dubai-cafe.jpg',mediaType:'image',buttonText:'Explore',buttonLink:'category:Restaurants',enabled:true,order:4},
 {id:'picnic-coast',title:'Waterparks',subtitle:'Find your next day out.',imageUrl:'/places/coast.jpg',mediaType:'image',buttonText:'Explore',buttonLink:'category:Waterparks',enabled:true,order:5},
];
const venuePromotions:HeroSlide[]=[
 {id:'picnic-ski-birthday',title:'Ski Dubai',subtitle:'Eligible birthday guests can claim a complimentary Snow Fun ticket. Check the venue conditions.',imageUrl:'/home-media/ski-dubai.jpg',mediaType:'image',buttonText:'Official venue offer',enabled:true,order:6},
 {id:'picnic-ski-dining',title:'Ski Dubai · North 28',subtitle:'Guys’ Night and Ladies’ Night packages include a restaurant discount. Check eligibility and times.',imageUrl:'/home-media/cafe.jpg',mediaType:'image',buttonText:'Official venue offer',enabled:true,order:7},
];
export const isEditorialSlide=(slide:HeroSlide)=>defaultHomeMediaSlides.some(s=>s.id===slide.id)&&!slide.dealId&&!slide.sponsored;
export function homeMediaSlides(config:HomepageConfig,deals:Deal[],now=Date.now()):HeroSlide[]{
 const mode=config.heroPostcardMode||'slideshow';
 if(mode!=='slideshow'){
  const image=safeMediaUrl(config.heroImageUrl)||'/places/skyline.jpg';
  return [{id:'custom-postcard',title:config.heroPostcardCaption||'Explore',subtitle:'',imageUrl:image,videoUrl:mode==='video'?directVenueVideo(config.heroVideoUrl):undefined,mediaType:mode==='video'&&directVenueVideo(config.heroVideoUrl)?'video':'image',buttonText:'Explore',enabled:true,order:0}];
 }
 const manual=config.heroSlides?.length?config.heroSlides:config.heroShowEditorialDefaults===false?[]:defaultHomeMediaSlides;
 const editorial=manual===defaultHomeMediaSlides?[...manual,...venuePromotions.filter(s=>officialPromotion(s,now))]:manual.filter(s=>!(s.id in externalPromotions)||officialPromotion(s,now));
 // Use only confirmed offers as automatically generated promotions. Unconfirmed previews remain in the clearly labeled offers list.
 const confirmed=deals.filter(d=>d.merchantConfirmed===true);
 const custom=postcardSlides({...config,heroSlides:editorial,heroIncludeTopOffers:false},deals).map(slide=>({...slide,videoUrl:directVenueVideo(slide.videoUrl),imageUrl:safeMediaUrl(slide.imageUrl)||'/places/skyline.jpg'}));
 const automatic=config.heroIncludeTopOffers===false?[]:postcardSlides({...config,heroSlides:[],heroIncludeTopOffers:true},confirmed).filter(s=>!custom.some(c=>c.dealId===s.dealId)).slice(0,3);
 return [...custom,...automatic].map(s=>({...s,videoUrl:directVenueVideo(s.videoUrl),imageUrl:safeMediaUrl(s.imageUrl)||'/places/skyline.jpg'})).slice(0,10);
}
