import type {DirectoryVenue} from './venueDirectory';
type Location={lat:number;lng:number;source:string;approximate?:boolean};
const map:Record<string,Location>={
 'alserkal-avenue':{lat:25.1421,lng:55.2255,source:'https://en.wikipedia.org/wiki/Alserkal_Avenue'},
 'time-out-market':{lat:25.1944,lng:55.27642,source:'https://mapcarta.com/N14050346865'},
 'dubai-opera':{lat:25.195611,lng:55.271889,source:'https://en.wikipedia.org/wiki/Dubai_Opera'},
 'city-walk':{lat:25.20853,lng:55.26096,source:'https://mapcarta.com/W454470413'},
 'museum-future':{lat:25.21911,lng:55.2818,source:'https://mapcarta.com/W1054289435'},
 'dubai-mall':{lat:25.19750,lng:55.27917,source:'https://en.wikipedia.org/wiki/Dubai_Mall'},
 'ski-birthday':{lat:25.11734,lng:55.19861,source:'https://mapcarta.com/W93632515'},
 'img':{lat:25.08139,lng:55.31835,source:'https://mapcarta.com/W360213180'},
 'louvre-ad':{lat:24.53367,lng:54.3987,source:'https://mapcarta.com/35900998'},
 'yas-mall':{lat:24.489998,lng:54.609653,source:'https://www.latlong.net/place/yas-mall-abu-dabi-uae-31097.html'}
};
// Mall-based listings show the documented shopping complex, not an invented shop entrance.
const complexes:[string[],Location][]=[
 [['play-dxb-mall','kidzania-dubai'],{...map['dubai-mall'],approximate:true}],
 [['al-fanar-yas','leo-yas','kidzania-ad','air-yas'],{...map['yas-mall'],approximate:true}],
 [['leo-dfc','bounce-dfc'],{lat:25.22139,lng:55.35028,source:'https://en.wikipedia.org/wiki/Dubai_Festival_City_Mall',approximate:true}],
 [['play-dxb-hills'],{lat:25.1016,lng:55.23968,source:'https://mapcarta.com/W797700047',approximate:true}],
 [['brass-monkey-ad','caboodle','caboodle-cafe'],{lat:24.501193,lng:54.389699,source:'https://rider.deliveroo.ae/support/new-riders/please-find-below-the-parking-areas-and-their-locations',approximate:true}],
];
for(const [ids,location] of complexes)for(const id of ids)map[id]=location;
export const getDirectoryLocation=(venue:Pick<DirectoryVenue,'id'>):Location|null=>Object.hasOwn(map,venue.id)?map[venue.id]:null;
export function directoryMapPoints(venues:readonly DirectoryVenue[]){
 return venues.flatMap(venue=>{const coords=getDirectoryLocation(venue);return coords?[{venue,coords}]:[]});
}
