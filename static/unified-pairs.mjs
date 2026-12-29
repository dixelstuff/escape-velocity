import previousV11 from './unified-pair-data-v11.mjs?v=off-removed-dec29-v1';
import previousV10 from './unified-pair-data-v10.mjs?v=off-removed-dec29-v1';
import previousV9 from './unified-pair-data-v9.mjs?v=off-removed-dec29-v1';
import {RELEASE} from './combined-cleverness/release.mjs?v=off-removed-dec29-v1';
/** Generated views of a single frozen source. No linguistic evidence is loaded here. */
import data from './unified-pair-data.mjs?v=off-removed-dec29-v1';
import previous from './unified-pair-data-v1.mjs?v=off-removed-dec29-v1';
import previousV2 from './unified-pair-data-v2.mjs?v=off-removed-dec29-v1';
import previousV3 from './unified-pair-data-v3.mjs?v=off-removed-dec29-v1';
import {spellingIdentity} from './spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import previousV4 from './unified-pair-data-v4.mjs?v=off-removed-dec29-v1';
import previousV6 from './unified-pair-data-v6.mjs?v=off-removed-dec29-v1';
import previousV5 from './unified-pair-data-v5.mjs?v=off-removed-dec29-v1';
import previousV7 from './unified-pair-data-v7.mjs?v=off-removed-dec29-v1';
import previousV8 from './unified-pair-data-v8.mjs?v=off-removed-dec29-v1';
const catalogues=[data,previousV11,previousV10,previousV9,previousV8,previous,previousV2,previousV3,previousV4,previousV5,previousV6,previousV7];
const selected=catalogues.find(catalogue=>catalogue.id===RELEASE.pair_catalogue_id);
if(!selected)throw Error('Unknown released pair catalogue.');
const catalogueByVersion=new Map(catalogues.map(catalogue=>[catalogue.version,catalogue]));
export const V3_UNIFIED_PAIR_ID=previousV3.id;
export const V4_UNIFIED_PAIR_ID=previousV4.id;
export const V5_UNIFIED_PAIR_ID=previousV5.id;
export const V6_UNIFIED_PAIR_ID=previousV6.id;
export const V7_UNIFIED_PAIR_ID=previousV7.id;
export const V8_UNIFIED_PAIR_ID=previousV8.id;
export const V9_UNIFIED_PAIR_ID=previousV9.id;
export const V10_UNIFIED_PAIR_ID=previousV10.id;
export const V11_UNIFIED_PAIR_ID=previousV11.id;
export const V12_UNIFIED_PAIR_ID=data.id;
export const UNIFIED_PAIR_ID=selected.id;
export const UNIFIED_PAIR_VERSION=selected.version;
export const UNIFIED_PAIR_BINDING=Object.freeze({model:selected.model,vocabulary:selected.vocabulary,wordCount:selected.wordCount});
export const UNIFIED_PAIR_COUNTS=Object.freeze({basic:selected.pairs,high:selected.highPairs.length});
function decode(data){
const bytes=Uint8Array.from(atob(data.keys),c=>c.charCodeAt(0)),grades=Uint8Array.from(atob(data.grades),c=>c.charCodeAt(0)),flags=Uint8Array.from(atob(data.flags),c=>c.charCodeAt(0));
if(grades.length!==data.pairs||flags.length!==data.pairs)throw Error('Invalid unified pair data.');
const keys=new Uint32Array(data.pairs);let at=0,key=0;
for(let i=0;i<keys.length;i++){let value=0,multiplier=1,byte;do{if(at>=bytes.length)throw Error('Incomplete unified pair data.');byte=bytes[at++];value+=(byte&127)*multiplier;multiplier*=128;}while(byte&128);key+=value;keys[i]=key;if(i&&keys[i]<=keys[i-1])throw Error('Unsorted unified pairs.');}
if(at!==bytes.length)throw Error('Invalid unified pair stream.');

return {keys,grades,flags,arrivals:new Map(data.highPairs)};
}
export const V2_UNIFIED_PAIR_ID=previousV2.id;
export const PREVIOUS_UNIFIED_PAIR_ID=previous.id;
export const PREVIOUS_UNIFIED_PAIR_VERSION=previous.version;

// A fresh game uses one catalogue. Keep the saved versions available and
// unpack each only when a route asks for it.
const decodedViews=new Map();
function viewFor(version){
  const catalogue=catalogueByVersion.get(version);
  if(!catalogue)throw Error("Unknown unified pair version.");
  if(!decodedViews.has(catalogue))decodedViews.set(catalogue,decode(catalogue));
  return decodedViews.get(catalogue);
}
export function unifiedPair(a,b,index,version=selected.version){
  const {keys,grades,flags}=viewFor(version);
  const x=index?.get(spellingIdentity(a)),y=index?.get(spellingIdentity(b));if(x==null||y==null||x===y)return null;
  const k=Math.min(x,y)*65536+Math.max(x,y);let low=0,high=keys.length-1;
  while(low<=high){const mid=(low+high)>>>1;if(keys[mid]===k)return {grade:grades[mid]||null,basic:!!(flags[mid]&1),high:!!(flags[mid]&2)};if(keys[mid]<k)low=mid+1;else high=mid-1;}return null;
}
export const unifiedArrivalGrade=(a,b,version=selected.version)=>viewFor(version).arrivals.get([a,b].map(spellingIdentity).sort().join('|'))??null;
