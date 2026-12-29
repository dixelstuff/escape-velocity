import {RELEASE} from './combined-cleverness/release.mjs?v=off-removed-dec29-v1';
import {pairMembershipExcluded} from './pair-membership-exclusions.mjs?v=off-removed-dec29-v1';
/** Versioned submitted-contact policy; never chooses a semantic destination. */
import data from './contact-pair-table.mjs?v=off-removed-dec29-v1';
import recognized from './contact-recognized-pairs.mjs?v=wg19-combined-v13';
import {spellingIdentity} from './spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {unifiedPair,UNIFIED_PAIR_BINDING,PREVIOUS_UNIFIED_PAIR_ID,V2_UNIFIED_PAIR_ID,V3_UNIFIED_PAIR_ID,V4_UNIFIED_PAIR_ID,V5_UNIFIED_PAIR_ID,V6_UNIFIED_PAIR_ID,V7_UNIFIED_PAIR_ID,V8_UNIFIED_PAIR_ID,V9_UNIFIED_PAIR_ID,V10_UNIFIED_PAIR_ID,V11_UNIFIED_PAIR_ID,V12_UNIFIED_PAIR_ID,UNIFIED_PAIR_VERSION} from './unified-pairs.mjs?v=off-removed-dec29-v1';
export const CONTACT_ADJUSTMENT_VERSION=({'unified-pairs-v1':'frequency-phrases-v4','unified-pairs-v2':'frequency-phrases-v5','unified-pairs-v3':'frequency-phrases-v6','unified-pairs-v4':'frequency-phrases-v7','unified-pairs-v5':'frequency-phrases-v8','unified-pairs-v6':'frequency-phrases-v9','unified-pairs-v7':'frequency-phrases-v10','unified-pairs-v8':'frequency-phrases-v11','unified-pairs-v9':'frequency-phrases-v13','unified-pairs-v10':'frequency-phrases-v16','unified-pairs-v11':'frequency-phrases-v18','unified-pairs-v12':'frequency-phrases-v20'})[UNIFIED_PAIR_VERSION];
export const OUTGOING_CONTACT_BASE_VERSION='frequency-phrases-v11';
export const OUTGOING_CONTACT_VERSION='frequency-phrases-v12';
const V9_OUTGOING_CONTACT_VERSION='frequency-phrases-v14';
export const PREVIOUS_OUTGOING_CONTACT_VERSION=V9_OUTGOING_CONTACT_VERSION;
export const SMOOTH_OUTGOING_CONTACT_VERSION='frequency-phrases-v15';
export const CLEANUP_CONTACT_VERSION='frequency-phrases-v16';
export const CLEANUP_SMOOTH_CONTACT_VERSION='frequency-phrases-v17';
export const COMPOUND_CONTACT_VERSION='frequency-phrases-v18';
export const COMPOUND_SMOOTH_CONTACT_VERSION='frequency-phrases-v19';
export const NR05_CONTACT_VERSION='frequency-phrases-v20';
export const NR05_SMOOTH_CONTACT_VERSION='frequency-phrases-v21';
export const STRONGER_OUTGOING_CONTACT_VERSION='frequency-phrases-v22';
export const ACTIVE_OUTGOING_CONTACT_VERSION=UNIFIED_PAIR_VERSION==='unified-pairs-v12'?(RELEASE.outgoing_contact_rule===STRONGER_OUTGOING_CONTACT_VERSION?STRONGER_OUTGOING_CONTACT_VERSION:NR05_SMOOTH_CONTACT_VERSION):UNIFIED_PAIR_VERSION==='unified-pairs-v11'?COMPOUND_SMOOTH_CONTACT_VERSION:UNIFIED_PAIR_VERSION==='unified-pairs-v10'?CLEANUP_SMOOTH_CONTACT_VERSION:UNIFIED_PAIR_VERSION==='unified-pairs-v9'?SMOOTH_OUTGOING_CONTACT_VERSION:OUTGOING_CONTACT_VERSION;
export const isSmoothOutgoingContactVersion=version=>[SMOOTH_OUTGOING_CONTACT_VERSION,CLEANUP_SMOOTH_CONTACT_VERSION,COMPOUND_SMOOTH_CONTACT_VERSION,NR05_SMOOTH_CONTACT_VERSION,STRONGER_OUTGOING_CONTACT_VERSION].includes(version);
/** Rebase the reach-policy variant to the corresponding uncut data version. */
export function contactWithoutOutgoingCut(version){
 if(version===OUTGOING_CONTACT_VERSION)return OUTGOING_CONTACT_BASE_VERSION;
 if(version===V9_OUTGOING_CONTACT_VERSION)return 'frequency-phrases-v13';
 if(version===SMOOTH_OUTGOING_CONTACT_VERSION)return 'frequency-phrases-v13';
 if(version===CLEANUP_SMOOTH_CONTACT_VERSION)return CLEANUP_CONTACT_VERSION;
 if(version===COMPOUND_SMOOTH_CONTACT_VERSION)return COMPOUND_CONTACT_VERSION;
 if(version===NR05_SMOOTH_CONTACT_VERSION||version===STRONGER_OUTGOING_CONTACT_VERSION)return NR05_CONTACT_VERSION;
 return version;
}
export const V5_CONTACT_ADJUSTMENT_VERSION='frequency-phrases-v5';
export const PREVIOUS_UNIFIED_CONTACT_VERSION='frequency-phrases-v4';
export const SUPPLEMENT_CONTACT_ADJUSTMENT_VERSION='frequency-phrases-v3';
export const PREVIOUS_CONTACT_ADJUSTMENT_VERSION='frequency-phrases-v2';
export const LEGACY_CONTACT_ADJUSTMENT_VERSION='frequency-phrases-v1';
const pairVersions={['frequency-phrases-v4']:'unified-pairs-v1',['frequency-phrases-v5']:'unified-pairs-v2',['frequency-phrases-v6']:'unified-pairs-v3',['frequency-phrases-v7']:'unified-pairs-v4',['frequency-phrases-v8']:'unified-pairs-v5',['frequency-phrases-v9']:'unified-pairs-v6',['frequency-phrases-v10']:'unified-pairs-v7',['frequency-phrases-v11']:'unified-pairs-v8',[OUTGOING_CONTACT_VERSION]:'unified-pairs-v8',['frequency-phrases-v13']:'unified-pairs-v9',[V9_OUTGOING_CONTACT_VERSION]:'unified-pairs-v9',[SMOOTH_OUTGOING_CONTACT_VERSION]:'unified-pairs-v9',[CLEANUP_CONTACT_VERSION]:'unified-pairs-v10',[CLEANUP_SMOOTH_CONTACT_VERSION]:'unified-pairs-v10',[COMPOUND_CONTACT_VERSION]:'unified-pairs-v11',[COMPOUND_SMOOTH_CONTACT_VERSION]:'unified-pairs-v11',[NR05_CONTACT_VERSION]:'unified-pairs-v12',[NR05_SMOOTH_CONTACT_VERSION]:'unified-pairs-v12',[STRONGER_OUTGOING_CONTACT_VERSION]:'unified-pairs-v12'};
export const contactPairVersion=version=>pairVersions[version]??null;
const pairIds={['frequency-phrases-v4']:PREVIOUS_UNIFIED_PAIR_ID,['frequency-phrases-v5']:V2_UNIFIED_PAIR_ID,['frequency-phrases-v6']:V3_UNIFIED_PAIR_ID,['frequency-phrases-v7']:V4_UNIFIED_PAIR_ID,['frequency-phrases-v8']:V5_UNIFIED_PAIR_ID,['frequency-phrases-v9']:V6_UNIFIED_PAIR_ID,['frequency-phrases-v10']:V7_UNIFIED_PAIR_ID,['frequency-phrases-v11']:V8_UNIFIED_PAIR_ID,[OUTGOING_CONTACT_VERSION]:V8_UNIFIED_PAIR_ID,['frequency-phrases-v13']:V9_UNIFIED_PAIR_ID,[V9_OUTGOING_CONTACT_VERSION]:V9_UNIFIED_PAIR_ID,[SMOOTH_OUTGOING_CONTACT_VERSION]:V9_UNIFIED_PAIR_ID,[CLEANUP_CONTACT_VERSION]:V10_UNIFIED_PAIR_ID,[CLEANUP_SMOOTH_CONTACT_VERSION]:V10_UNIFIED_PAIR_ID,[COMPOUND_CONTACT_VERSION]:V11_UNIFIED_PAIR_ID,[COMPOUND_SMOOTH_CONTACT_VERSION]:V11_UNIFIED_PAIR_ID,[NR05_CONTACT_VERSION]:V12_UNIFIED_PAIR_ID,[NR05_SMOOTH_CONTACT_VERSION]:V12_UNIFIED_PAIR_ID,[STRONGER_OUTGOING_CONTACT_VERSION]:V12_UNIFIED_PAIR_ID};
const versions=['frequency-phrases-v1','frequency-phrases-v2','frequency-phrases-v3','frequency-phrases-v4','frequency-phrases-v5','frequency-phrases-v6','frequency-phrases-v7','frequency-phrases-v8','frequency-phrases-v9','frequency-phrases-v10','frequency-phrases-v11',OUTGOING_CONTACT_VERSION,'frequency-phrases-v13',V9_OUTGOING_CONTACT_VERSION,SMOOTH_OUTGOING_CONTACT_VERSION,CLEANUP_CONTACT_VERSION,CLEANUP_SMOOTH_CONTACT_VERSION,COMPOUND_CONTACT_VERSION,COMPOUND_SMOOTH_CONTACT_VERSION,NR05_CONTACT_VERSION,NR05_SMOOTH_CONTACT_VERSION,STRONGER_OUTGOING_CONTACT_VERSION];
if(UNIFIED_PAIR_BINDING.model!==data.model||UNIFIED_PAIR_BINDING.vocabulary!==data.vocabulary||UNIFIED_PAIR_BINDING.wordCount!==data.wordCount)throw Error('Unified pair data does not match the word model.');
if(recognized.version!==SUPPLEMENT_CONTACT_ADJUSTMENT_VERSION||recognized.vocabulary!==data.vocabulary||recognized.wordCount!==data.wordCount||recognized.model!==data.model||recognized.keys.length!==recognized.flags.length)throw Error('Recognized contact data does not match the word model.');
const unpack=base64=>Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
const encoded=unpack(data.keys),flags=unpack(data.flags),pairs=new Uint32Array(flags.length);
const frequencies=new DataView(unpack(data.frequencies).buffer);
let offset=0,total=0;
for(let i=0;i<pairs.length;i++){
 let delta=0,multiplier=1,byte;
 do{if(offset>=encoded.length)throw Error('Incomplete contact pair data.');byte=encoded[offset++];delta+=(byte&127)*multiplier;multiplier*=128;}while(byte&128);
 total+=delta;pairs[i]=total;
}
if(offset!==encoded.length||frequencies.byteLength!==data.wordCount*2)throw Error('Invalid contact pair data.');
// Cache-token imports can coexist in a worker/test realm. Share only the model
// vocabulary index, not rule state or pair data, across those module instances.
const registryKey=Symbol.for('word-golf.contact-vocabulary.'+data.vocabulary);
const registry=globalThis[registryKey]??(globalThis[registryKey]={models:new WeakMap(),bound:null});
const vocabularies=registry.models;
function fingerprint(words){let h=2166136261;for(const word of words){for(let i=0;i<word.length;i++)h=Math.imul(h^word.charCodeAt(i),16777619)>>>0;h=Math.imul(h^10,16777619)>>>0;}return h.toString(16).padStart(8,'0');}
export function bindContactModel(e){
 const words=e?.words;if(!Array.isArray(words))return null;
 const compatible=(data.compatibleVocabularies??[{wordCount:data.wordCount,vocabulary:data.vocabulary}]).find(v=>v.wordCount===words.length);if(!compatible)return null;
 let index=vocabularies.get(words);
 if(!index){
  if(fingerprint(words)!==compatible.vocabulary)throw Error('Contact data does not match the word model.');
  index=new Map();words.forEach((w,i)=>{const id=spellingIdentity(w);if(!index.has(id)||w===id&&(i<(data.baseWordCount??data.wordCount)||index.get(id)>=(data.baseWordCount??data.wordCount)))index.set(id,i);});vocabularies.set(words,index);
 }
 registry.bound=index;return index;
}
const vocabulary=e=>e?bindContactModel(e):registry.bound;
export function contactFrequency(word,e){const i=vocabulary(e)?.get(spellingIdentity(word));return i==null?null:frequencies.getUint16(i*2,true)/100;}
export function contactPairFlags(a,b,e){
 const index=vocabulary(e),x=index?.get(spellingIdentity(a)),y=index?.get(spellingIdentity(b));if(x==null||y==null||x===y)return 0;
 const key=Math.min(x,y)*65536+Math.max(x,y);let lo=0,hi=pairs.length-1;
 while(lo<=hi){const mid=(lo+hi)>>>1,value=pairs[mid];if(value===key)return flags[mid];if(value<key)lo=mid+1;else hi=mid-1;}return 0;
}
/** Additional reviewed roles only; old dictionary membership stays frozen. */
export function recognizedContactPairFlags(a,b,e){
 const index=vocabulary(e),x=index?.get(spellingIdentity(a)),y=index?.get(spellingIdentity(b));if(x==null||y==null||x===y)return 0;
 const key=Math.min(x,y)*65536+Math.max(x,y);let lo=0,hi=recognized.keys.length-1;
 while(lo<=hi){const mid=(lo+hi)>>>1,value=recognized.keys[mid];if(value===key)return recognized.flags[mid];if(value<key)lo=mid+1;else hi=mid-1;}return 0;
}
/** Frozen source bits remain available for exact v1 replay and diagnostics. */
export const contactPhraseSources=(a,b,e)=>contactPairFlags(a,b,e)&7;
const clip=x=>Math.max(0,Math.min(1,x));
export function contactAdjustmentTerms(e,origin,word,target,sourceMask=7,version=LEGACY_CONTACT_ADJUSTMENT_VERSION,settings={}){
 const frequency=contactFrequency(word,e),rawContact=e.cosine(origin,word);
 const incomingFlags=contactPairFlags(origin,word,e),outgoingFlags=contactPairFlags(word,target,e);
 let incoming,outgoing,unifiedIncoming=null;
 if(Object.hasOwn(pairVersions,version)&&sourceMask===7){
  const index=vocabulary(e),pairVersion=pairVersions[version];unifiedIncoming=unifiedPair(origin,word,index,pairVersion);
  incoming=!!unifiedIncoming?.basic;outgoing=!!unifiedPair(word,target,index,pairVersion)?.basic;
 }else if(version===LEGACY_CONTACT_ADJUSTMENT_VERSION){incoming=!!(incomingFlags&sourceMask);outgoing=!!(outgoingFlags&sourceMask);}
 else if(version===PREVIOUS_CONTACT_ADJUSTMENT_VERSION||version===SUPPLEMENT_CONTACT_ADJUSTMENT_VERSION||Object.hasOwn(pairVersions,version)){
  // Wider custom settings retain full membership, including old exclusions.
  const fallback=settings.launch_max>data.maximumBaseContact||settings.plural_tolerance>data.maximumPluralTolerance||settings.mode&&settings.mode!=='distance';
  incoming=fallback?!!incomingFlags:!!((incomingFlags>>3)&1);
  outgoing=fallback?!!outgoingFlags:!!((outgoingFlags>>3)&2);
  if(sourceMask!==7){incoming=incoming&&!!(incomingFlags&sourceMask);outgoing=outgoing&&!!(outgoingFlags&sourceMask);}
 }else throw Error('Unknown contact adjustment version.');
 if(pairMembershipExcluded(origin,word,pairVersions[version])){incoming=false;unifiedIncoming=null;}
 if(pairMembershipExcluded(word,target,pairVersions[version]))outgoing=false;
 const incomingReviewed=version===SUPPLEMENT_CONTACT_ADJUSTMENT_VERSION&&sourceMask===7&&!!(recognizedContactPairFlags(origin,word,e)&1);
 if(incomingReviewed)incoming=true;
 if(version===SUPPLEMENT_CONTACT_ADJUSTMENT_VERSION&&sourceMask===7&&(recognizedContactPairFlags(word,target,e)&2))outgoing=true;
 const rarity=frequency==null?0:.038*clip((4-frequency)/1.5),frequencyPenalty=frequency==null?0:.005*clip(frequency-5);
 const incomingAllowance=incoming?.130:0,outgoingAllowance=outgoing?.040*clip((rawContact-.10)/.15):0;
 return {frequency,rawContact,rarity,frequencyPenalty,incoming:incomingAllowance,outgoing:outgoingAllowance,net:rarity+incomingAllowance+outgoingAllowance-frequencyPenalty,...(incomingReviewed||unifiedIncoming?.high?{contact_floor:recognized.floor}:{})};
}
/** Keep raw cosine separate from credited contact. Never used for finishing. */
export function submittedContact(raw,ordinaryRequired,terms){
 if(terms?.contact_floor!=null)return {required:Math.max(0,ordinaryRequired-(terms.net-terms.incoming)),effective_contact:Math.max(raw+terms.incoming,terms.contact_floor),contact_floor:terms.contact_floor};
 return {required:terms?Math.max(0,ordinaryRequired-terms.net):ordinaryRequired};
}
export function contactAdjustmentSettings(value){
 if(value==null||value===false)return null;
 if(!versions.includes(value.version)||!Number.isInteger(value.after)||value.after<0)throw Error('Unknown contact adjustment rule.');
 const result={version:value.version,after:value.after};
 if(Object.hasOwn(pairVersions,value.version)){if(value.data!==pairIds[value.version])throw Error('Unknown unified contact data.');result.data=value.data;}
 if(value.previous!=null){
  const p=value.previous;
  if(!versions.includes(p.version)||versions.indexOf(p.version)>=versions.indexOf(value.version)||!Number.isInteger(p.after)||p.after<0||p.after>=value.after)throw Error('Unknown previous contact adjustment rule.');
  result.previous=contactAdjustmentSettings(p);
 }
 return result;
}
export function activeContactVersion(rule,through){
 if(!rule)return null;
 if(through>=rule.after)return rule.version;
 return activeContactVersion(rule.previous,through);
}
export function newContactRule(after,previous=null,version=CONTACT_ADJUSTMENT_VERSION){
 if(!Number.isInteger(after)||after<0)throw Error('Unknown contact adjustment boundary.');
 let old=contactAdjustmentSettings(previous);
 const rank=versions.indexOf(version);
 if(rank<0)throw Error('Unknown contact adjustment rule.');
 if(old&&versions.indexOf(old.version)>=rank&&old.after<=after)return old;
 while(old&&old.after>=after)old=old.previous;
 if(old&&versions.indexOf(old.version)>=rank)return old;
 return contactAdjustmentSettings({version,data:pairIds[version],after,...(old&&old.after<after?{previous:old}:{})});
}
export function contactRuleForRetry(rule,through){
 let old=contactAdjustmentSettings(rule);
 if(!Number.isInteger(through)||through<0)throw Error('Unknown contact adjustment boundary.');
 const retained=[CONTACT_ADJUSTMENT_VERSION,OUTGOING_CONTACT_VERSION,PREVIOUS_OUTGOING_CONTACT_VERSION,'frequency-phrases-v13',SMOOTH_OUTGOING_CONTACT_VERSION,CLEANUP_CONTACT_VERSION,CLEANUP_SMOOTH_CONTACT_VERSION,COMPOUND_CONTACT_VERSION,COMPOUND_SMOOTH_CONTACT_VERSION,NR05_CONTACT_VERSION,NR05_SMOOTH_CONTACT_VERSION,STRONGER_OUTGOING_CONTACT_VERSION,ACTIVE_OUTGOING_CONTACT_VERSION];
 while(old){
  if(retained.includes(old.version)&&through>=old.after)return old;
  if(old.after<through)break;
  old=old.previous;
 }
 return old;
}
export function standardContactEligible(s){return !!s.waypoint&&s.rules==='golf-distance-v3'&&(s.mode??'distance')==='distance'&&!s.semantic_bunker&&!s.headwind&&(!s.word_model||s.word_model==='current');}
