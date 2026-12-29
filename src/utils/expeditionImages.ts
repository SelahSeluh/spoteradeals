/** Category photos are fallbacks, never replacements for supplied venue imagery. */
export function expeditionImage(subject = ''): string {
  const text = subject.toLowerCase();
  if (/food|dining|restaurant|brunch|café|cafe|meal|coffee/.test(text)) return /coffee|café|cafe/.test(text) ? '/places/cafe.jpg' : '/places/dining.jpg';
  if (/climb|boulder/.test(text)) return '/places/indoor-climbing.jpg';
  if (/kidzania|role.?play|indoor play|soft play|kids play/.test(text)) return '/places/indoor-roleplay.jpg';
  if (/waterpark|water park|waterworld|aquapark/.test(text)) return '/places/yas-waterworld.jpg';
  if (/water|splash|aqua|pool|beach|wadi/.test(text)) return '/places/coast.jpg';
  return '/places/skyline.jpg';
}
export function safeImageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  try { if (new URL(value).protocol === 'https:') return value; } catch { /* invalid */ }
}
export function expeditionCatalog<T extends {title?: string; name?: string; category?: string; imageUrl?: string; images?: string[]}>(items: T[]): T[] {
  return items.map(item => {
    const images = (Array.isArray(item.images) ? item.images : []).map(safeImageUrl).filter((url): url is string => Boolean(url));
    const image = safeImageUrl(item.imageUrl) || images[0] || expeditionImage(`${item.title || item.name || ''} ${item.category || ''}`);
    return {...item, imageUrl: image, images: images.length ? images : [image]};
  });
}

const previewPhotos:Record<string,string>={
 'deal_yas_waterworld_1':'/places/yas-waterworld.jpg',
 'deal_kidz_climbing':'/places/indoor-climbing.jpg',
 'deal_kidzania_1':'/places/indoor-roleplay.jpg',
};
type OfferMedia={id?:string; title?:string; category?:string; merchantConfirmed?:boolean; imageUrl?:string; images?:string[]};
export function offerImageFallback(deal:OfferMedia):string {
 const subject=(deal.title||'')+' '+(deal.category||'');
 return previewPhotos[deal.id||''] || expeditionImage(subject);
}
export function offerImages(deal:OfferMedia):string[]{
 const raw=[deal.imageUrl,...(deal.images||[])].map(safeImageUrl).filter((url):url is string=>Boolean(url));
 const images=[...new Set(raw)].filter(url=>!url.startsWith('/expedition/')&&!/\.(svg|gif|apng)(?:[?#]|$)/i.test(url));
 const previewPhoto=previewPhotos[deal.id||''];
 const vetted=previewPhoto&&!deal.merchantConfirmed?images.filter(url=>!url.includes('images.unsplash.com/')&&!url.startsWith('/places/')):images;
 return vetted.length?vetted:[offerImageFallback(deal)];
}
export function isIllustrativeImage(url:string):boolean {
 return url.startsWith('/places/')||url.startsWith('/expedition/')||url.includes('images.unsplash.com/');
}
