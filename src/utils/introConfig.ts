import type {IntroAnimationConfig} from '../types';
export const originalIntroVideo='/spotera-map-intro-4k.mp4';
const legacy=(config:IntroAnimationConfig)=>config.backgroundType==='video'&&config.videoUrl==='/spotera-intro.mp4'&&String(config.publishedAt||'').startsWith('2026-10-22');
export function originalIntro(config:IntroAnimationConfig|null|undefined){
 return !config||config.backgroundType==='image'&&config.backgroundImageUrl==='/find-your-next/map-4k.webp'||config.backgroundType==='video'&&(config.videoUrl===originalIntroVideo||legacy(config));
}
export function restoreOriginalIntro(config:IntroAnimationConfig|null|undefined):IntroAnimationConfig|null{
 if(!config)return null;
 return legacy(config)?{...config,backgroundType:'video',videoUrl:originalIntroVideo,durationSeconds:2.6,videoLoop:false}:config;
}

