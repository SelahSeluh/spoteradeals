import {safeMediaUrl} from './postcardSlides';
// Only actual media files may be played in HTML video. A YouTube or Vimeo page is not a video file.
export function directVenueVideo(value?:string):string|undefined {
 const safe=safeMediaUrl(value);if(!safe)return;
 try{const url=new URL(safe,'https://www.spoteradeals.com');if(/\.(mp4|webm|m4v|mov|ogv)$/i.test(url.pathname)||url.pathname==='/api/media'&&/\.(mp4|webm)$/i.test(url.searchParams.get('name')||''))return safe;}catch{}
}
