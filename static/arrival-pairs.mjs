/** Versioned arrival permissions; older tables and saved boundaries remain frozen. */
import {ARRIVAL_PAIR_DATA as legacy} from './arrival-pair-data.mjs?v=unified-pairs-v1';
import {spellingIdentity} from './spelling-equivalence.mjs?v=unified-pairs-v1';
import {UNIFIED_PAIR_ID,unifiedArrivalGrade,PREVIOUS_UNIFIED_PAIR_ID} from './unified-pairs.mjs?v=pairs-refresh-v2';
export const LEGACY_ARRIVAL_VERSION=legacy.version;
export const LEGACY_ARRIVAL_DATA_ID=legacy.id;
export const ARRIVAL_VERSION='graded-recognised-arrival-v3';
export const PREVIOUS_ARRIVAL_VERSION='graded-recognised-arrival-v2';
export const PREVIOUS_ARRIVAL_DATA_ID=PREVIOUS_UNIFIED_PAIR_ID;
export const ARRIVAL_DATA_ID=UNIFIED_PAIR_ID;
export const ARRIVAL_ALLOWANCE=.025;
const membership=new Map(legacy.pairs),versions=[LEGACY_ARRIVAL_VERSION,PREVIOUS_ARRIVAL_VERSION,ARRIVAL_VERSION];
export const arrivalPair=(a,b,version=ARRIVAL_VERSION)=>version===LEGACY_ARRIVAL_VERSION?membership.get([a,b].map(spellingIdentity).sort().join('|'))??null:unifiedArrivalGrade(a,b,version===PREVIOUS_ARRIVAL_VERSION?"unified-pairs-v1":"unified-pairs-v2");
export function arrivalSettings(value){
 if(value==null||value===false)return null;
 const data=value.version===LEGACY_ARRIVAL_VERSION?LEGACY_ARRIVAL_DATA_ID:value.version===ARRIVAL_VERSION?ARRIVAL_DATA_ID:value.version===PREVIOUS_ARRIVAL_VERSION?PREVIOUS_ARRIVAL_DATA_ID:null;
 if(data===null||value.data!==data||value.allowance!==ARRIVAL_ALLOWANCE||!Number.isInteger(value.after)||value.after<0)throw Error('Unknown recognised-pair arrival rule/data.');
 const result={version:value.version,data,allowance:ARRIVAL_ALLOWANCE,after:value.after};
 if(value.previous!=null){const p=arrivalSettings(value.previous);if(versions.indexOf(p.version)>=versions.indexOf(value.version)||p.after>=value.after)throw Error('Invalid previous arrival rule.');result.previous=p;}
 return result;
}
export function newArrivalRule(after,previous=null){
 let old=arrivalSettings(previous);if(old?.version===ARRIVAL_VERSION&&old.after<=after)return old;
 while(old&&old.after>=after)old=old.previous;
 return arrivalSettings({version:ARRIVAL_VERSION,data:ARRIVAL_DATA_ID,allowance:ARRIVAL_ALLOWANCE,after,...(old?{previous:old}:{})});
}
export function arrivalRuleForRetry(rule,through){let old=arrivalSettings(rule);while(old&&old.after>through)old=old.previous;return old??null;}
export function activeArrivalRule(rule,through){if(!rule)return null;return through>=rule.after?rule:activeArrivalRule(rule.previous,through);}
export function arrivalEvidence(rule,through,word,target,raw,boundary,kind){
 const active=activeArrivalRule(rule,through),grade=active&&arrivalPair(word,target,active.version);if(!active||!grade)return null;
 const gap=boundary-raw;if(!(gap>1e-7&&gap<=ARRIVAL_ALLOWANCE+Number.EPSILON*8))return null;
 return {version:active.version,data:active.data,allowance:ARRIVAL_ALLOWANCE,kind,word,target,grade,raw,boundary,gap};
}
