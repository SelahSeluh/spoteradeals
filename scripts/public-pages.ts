import {findDirectoryVenues} from '../src/lib/venueDirectory';
import type {Plugin} from 'vite';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import release from '../public/release.json';
import {publicSeoPages,publicNavigation} from '../src/lib/publicSeo';
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function publicPages():Plugin{let outDir:string;return {name:'spotera-public-pages',apply:'build',configResolved(config){outDir=path.resolve(config.root,config.build.outDir)},async closeBundle(){
 const source=await readFile(path.join(outDir,'index.html'),'utf8');
 // Fail the build if bundling alters the tiny CSP-approved first-paint script.
 const prepaint=source.match(/<script id="spotera-prepaint">([\s\S]*?)<\/script>/)?.[1];
 const config=await readFile(path.resolve(outDir,'../vercel.json'),'utf8');
 const picture=source.match(/<script id="spotera-launch-picture">([\s\S]*?)<\/script>/)?.[1];
 if([prepaint,picture].some(script=>!script||!config.includes('sha256-'+createHash('sha256').update(script).digest('base64'))))throw new Error('First-paint script CSP hash mismatch');
 for(const [route,meta] of Object.entries(publicSeoPages)){
  let html=source.replace(/<title>[\s\S]*?<\/title>/,`<title>${escape(meta.title)}</title>`);
  for(const name of ['description','og:description','twitter:description'])html=html.replace(new RegExp(`(<meta (?:name|property)="${name}" content=")[^"]*("[^>]*>)`),`$1${escape(meta.description)}$2`);
  for(const name of ['og:title','twitter:title'])html=html.replace(new RegExp(`(<meta (?:name|property)="${name}" content=")[^"]*("[^>]*>)`),`$1${escape(meta.title)}$2`);
  html=html.replace(/(<link rel="canonical" href=")[^"]*"/,`$1https://spoteradeals.com${route}"`).replace(/(<meta property="og:url" content=")[^"]*"/,`$1https://spoteradeals.com${route}"`);
  const listings=['/','/dubai','/abu-dhabi','/dining','/explore'].includes(route)
    ?findDirectoryVenues('',route==='/dubai'?'Dubai':route==='/abu-dhabi'?'Abu Dhabi':'All',route==='/dining'?'Restaurants':'All'):[];
  const visibleListings=route==='/'?listings.slice(0,12):listings;
  const directory=visibleListings.length?`<section><h2>Places to discover</h2><p>Independent listings. Check prices and availability directly with each venue.</p><ul>${visibleListings.map(v=>`<li><a href="${escape(v.source)}">${escape(v.name)}</a> · ${escape(v.area)}, ${escape(v.city)}<br>${escape(v.description)}</li>`).join('')}</ul></section>`:'';
  const content=`<div id="root"><noscript><main id="spotera-initial-loader" style="max-width:860px;margin:0 auto;padding:32px 20px;color:#123469;background:#fff;font:16px/1.6 Arial,sans-serif"><p style="font-size:25px;font-weight:800">Spotera<span style="color:#ff7417">Deals</span></p><h1>${escape(meta.heading)}</h1><p>${escape(meta.description)}</p><p>Plan your next day out at family-friendly places across the UAE. Browse offers as a guest and review each venue’s availability, pricing and booking terms.</p><nav aria-label="SpoteraDeals public pages" style="display:flex;flex-wrap:wrap;gap:16px"><a href="/">Home</a>${publicNavigation.map(link=>`<a href="${link.path}">${escape(link.label)}</a>`).join('')}</nav>${directory}<p>Search, filters, sign-in and bookings require JavaScript. Venue websites and discovery links above remain available.</p></main></noscript></div>`;
  // Preserve the public no-JavaScript page without exposing it as a loading screen.
  if(route==='/'){
    html=html.replace(/<!-- SEO-FALLBACK-START -->[\s\S]*?<!-- SEO-FALLBACK-END -->/,content.replace(/^<div id="root">/,'').replace(/<\/div>$/,''));
  }else{
    html=html.replace(/<!-- PUBLIC-CONTENT-START -->[\s\S]*?<!-- PUBLIC-CONTENT-END -->/,`<!-- PUBLIC-CONTENT-START -->${content}<!-- PUBLIC-CONTENT-END -->`);
  }
  if(!html.includes('<noscript><main id="spotera-initial-loader"')||html.includes('Loading SpoteraDeals…'))throw new Error('Public fallback must never be interactive loading UI');
  const destination=route==='/'?outDir:path.join(outDir,route.slice(1));await mkdir(destination,{recursive:true});await writeFile(path.join(destination,'index.html'),html);
 }
 const commit = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA;
 await writeFile(
  path.join(outDir, 'release.json'),
  JSON.stringify({...release, ...(commit ? {version: commit} : {})}) + '\n',
 );

}}}

