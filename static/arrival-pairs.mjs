/** Versioned arrival permissions; older tables and saved boundaries remain frozen. */
import {ARRIVAL_PAIR_DATA as legacy} from './arrival-pair-data.mjs?v=wg19-combined-v13';
import {spellingIdentity} from './spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {UNIFIED_PAIR_ID,unifiedArrivalGrade,PREVIOUS_UNIFIED_PAIR_ID,V2_UNIFIED_PAIR_ID,V3_UNIFIED_PAIR_ID,V4_UNIFIED_PAIR_ID,V5_UNIFIED_PAIR_ID,V6_UNIFIED_PAIR_ID,V7_UNIFIED_PAIR_ID,V8_UNIFIED_PAIR_ID,V9_UNIFIED_PAIR_ID,V10_UNIFIED_PAIR_ID,V11_UNIFIED_PAIR_ID,V12_UNIFIED_PAIR_ID,UNIFIED_PAIR_VERSION} from './unified-pairs.mjs?v=off-removed-dec29-v1';
export const LEGACY_ARRIVAL_VERSION=legacy.version;
export const LEGACY_ARRIVAL_DATA_ID=legacy.id;
export const ARRIVAL_VERSION=({'unified-pairs-v1':'graded-recognised-arrival-v2','unified-pairs-v2':'graded-recognised-arrival-v3','unified-pairs-v3':'graded-recognised-arrival-v4','unified-pairs-v4':'graded-recognised-arrival-v5','unified-pairs-v5':'graded-recognised-arrival-v6','unified-pairs-v6':'graded-recognised-arrival-v7','unified-pairs-v7':'graded-recognised-arrival-v8','unified-pairs-v8':'graded-recognised-arrival-v9','unified-pairs-v9':'graded-recognised-arrival-v10','unified-pairs-v10':'graded-recognised-arrival-v11','unified-pairs-v11':'graded-recognised-arrival-v12','unified-pairs-v12':'graded-recognised-arrival-v13'})[UNIFIED_PAIR_VERSION];
export const V3_ARRIVAL_VERSION='graded-recognised-arrival-v3';
export const PREVIOUS_ARRIVAL_VERSION='graded-recognised-arrival-v2';
export const PREVIOUS_ARRIVAL_DATA_ID=PREVIOUS_UNIFIED_PAIR_ID;
export const ARRIVAL_DATA_ID=UNIFIED_PAIR_ID;
export const ARRIVAL_ALLOWANCE=.025;
const membership=new Map(legacy.pairs),versions=['graded-recognised-arrival-v1','graded-recognised-arrival-v2','graded-recognised-arrival-v3','graded-recognised-arrival-v4','graded-recognised-arrival-v5','graded-recognised-arrival-v6','graded-recognised-arrival-v7','graded-recognised-arrival-v8','graded-recognised-arrival-v9','graded-recognised-arrival-v10','graded-recognised-arrival-v11','graded-recognised-arrival-v12','graded-recognised-arrival-v13'];
export const arrivalPair=(a,b,version=ARRIVAL_VERSION)=>version===LEGACY_ARRIVAL_VERSION?membership.get([a,b].map(spellingIdentity).sort().join('|'))??null:unifiedArrivalGrade(a,b,version===PREVIOUS_ARRIVAL_VERSION?"unified-pairs-v1":version===V3_ARRIVAL_VERSION?"unified-pairs-v2":version==="graded-recognised-arrival-v4"?"unified-pairs-v3":version==="graded-recognised-arrival-v5"?"unified-pairs-v4":version==="graded-recognised-arrival-v6"?"unified-pairs-v5":version==="graded-recognised-arrival-v7"?"unified-pairs-v6":version==="graded-recognised-arrival-v8"?"unified-pairs-v7":version==="graded-recognised-arrival-v13"?"unified-pairs-v12":version==="graded-recognised-arrival-v12"?"unified-pairs-v11":version==="graded-recognised-arrival-v11"?"unified-pairs-v10":version==="graded-recognised-arrival-v10"?"unified-pairs-v9":"unified-pairs-v8");
export function arrivalSettings(value){
 if(value==null||value===false)return null;
 const data=({'graded-recognised-arrival-v1':LEGACY_ARRIVAL_DATA_ID,'graded-recognised-arrival-v2':PREVIOUS_ARRIVAL_DATA_ID,'graded-recognised-arrival-v3':V2_UNIFIED_PAIR_ID,'graded-recognised-arrival-v4':V3_UNIFIED_PAIR_ID,'graded-recognised-arrival-v5':V4_UNIFIED_PAIR_ID,'graded-recognised-arrival-v6':V5_UNIFIED_PAIR_ID,'graded-recognised-arrival-v7':V6_UNIFIED_PAIR_ID,'graded-recognised-arrival-v8':V7_UNIFIED_PAIR_ID,'graded-recognised-arrival-v9':V8_UNIFIED_PAIR_ID,'graded-recognised-arrival-v10':V9_UNIFIED_PAIR_ID,'graded-recognised-arrival-v11':V10_UNIFIED_PAIR_ID,'graded-recognised-arrival-v12':V11_UNIFIED_PAIR_ID,'graded-recognised-arrival-v13':V12_UNIFIED_PAIR_ID})[value.version]??null;
 if(data===null||value.data!==data||value.allowance!==ARRIVAL_ALLOWANCE||!Number.isInteger(value.after)||value.after<0)throw Error('Unknown recognised-pair arrival rule/data.');
 const result={version:value.version,data,allowance:ARRIVAL_ALLOWANCE,after:value.after};
 if(value.previous!=null){const p=arrivalSettings(value.previous);if(versions.indexOf(p.version)>=versions.indexOf(value.version)||p.after>=value.after)throw Error('Invalid previous arrival rule.');result.previous=p;}
 return result;
}
export function newArrivalRule(after,previous=null){
 let old=arrivalSettings(previous);if(old&&versions.indexOf(old.version)>=versions.indexOf(ARRIVAL_VERSION)&&old.after<=after)return old;
 while(old&&old.after>=after)old=old.previous;
 if(old&&versions.indexOf(old.version)>=versions.indexOf(ARRIVAL_VERSION))return old;
 return arrivalSettings({version:ARRIVAL_VERSION,data:ARRIVAL_DATA_ID,allowance:ARRIVAL_ALLOWANCE,after,...(old?{previous:old}:{})});
}
export function arrivalRuleForRetry(rule,through){let old=arrivalSettings(rule);while(old&&old.after>through)old=old.previous;return old??null;}
export function activeArrivalRule(rule,through){if(!rule)return null;return through>=rule.after?rule:activeArrivalRule(rule.previous,through);}
export function arrivalEvidence(rule,through,word,target,raw,boundary,kind){
 const active=activeArrivalRule(rule,through),grade=active&&arrivalPair(word,target,active.version);if(!active||!grade)return null;
 const gap=boundary-raw;if(!(gap>1e-7&&gap<=ARRIVAL_ALLOWANCE+Number.EPSILON*8))return null;
 return {version:active.version,data:active.data,allowance:ARRIVAL_ALLOWANCE,kind,word,target,grade,raw,boundary,gap};
}
