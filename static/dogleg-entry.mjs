import previousV10 from './dogleg-entry-data-v10.mjs?v=off-removed-dec29-v1';
import previousV9 from './dogleg-entry-data-v9.mjs?v=off-removed-dec29-v1';
import previousV8 from './dogleg-entry-data-v8.mjs?v=off-removed-dec29-v1';
import previousV7 from './dogleg-entry-data-v7.mjs?v=off-removed-dec29-v1';
import previousV6 from './dogleg-entry-data-v6.mjs?v=off-removed-dec29-v1';
import previousV5 from './dogleg-entry-data-v5.mjs?v=off-removed-dec29-v1';
import previousV4 from './dogleg-entry-data-v4.mjs?v=off-removed-dec29-v1';
import {UNIFIED_PAIR_VERSION} from './unified-pairs.mjs?v=off-removed-dec29-v1';
/** Versioned setup-earned automatic finishing. Never changes a submitted shot. */
import previousV3 from './dogleg-entry-data-v3.mjs?v=off-removed-dec29-v1';
import data from './dogleg-entry-data.mjs?v=off-removed-dec29-v1';
import previous from './dogleg-entry-data-v1.mjs?v=off-removed-dec29-v1';
import previousV2 from './dogleg-entry-data-v2.mjs?v=off-removed-dec29-v1';
import {spellingIdentity} from './spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {standardContactEligible} from './contact-adjustments.mjs?v=off-removed-dec29-v1';
export const DOGLEG_ENTRY_VERSION=UNIFIED_PAIR_VERSION==='unified-pairs-v12'?'setup-earned-entry-v11':UNIFIED_PAIR_VERSION==='unified-pairs-v11'?'setup-earned-entry-v10':UNIFIED_PAIR_VERSION==='unified-pairs-v10'?'setup-earned-entry-v9':UNIFIED_PAIR_VERSION==='unified-pairs-v9'?'setup-earned-entry-v8':UNIFIED_PAIR_VERSION==='unified-pairs-v8'?'setup-earned-entry-v7':UNIFIED_PAIR_VERSION==='unified-pairs-v7'?'setup-earned-entry-v6':UNIFIED_PAIR_VERSION==='unified-pairs-v6'?'setup-earned-entry-v5':UNIFIED_PAIR_VERSION==='unified-pairs-v5'?'setup-earned-entry-v4':UNIFIED_PAIR_VERSION==='unified-pairs-v4'?'setup-earned-entry-v3':UNIFIED_PAIR_VERSION==='unified-pairs-v3'?'setup-earned-entry-v2':'setup-earned-entry-v1';
export const PREVIOUS_DOGLEG_ENTRY_VERSION='setup-earned-entry-v1';
export const DOGLEG_ENTRY_DATA_ID=DOGLEG_ENTRY_VERSION==='setup-earned-entry-v11'?data.id:DOGLEG_ENTRY_VERSION==='setup-earned-entry-v10'?previousV10.id:DOGLEG_ENTRY_VERSION==='setup-earned-entry-v9'?previousV9.id:DOGLEG_ENTRY_VERSION==='setup-earned-entry-v8'?previousV8.id:DOGLEG_ENTRY_VERSION==='setup-earned-entry-v7'?previousV7.id:DOGLEG_ENTRY_VERSION==='setup-earned-entry-v6'?previousV6.id:DOGLEG_ENTRY_VERSION==='setup-earned-entry-v5'?previousV5.id:DOGLEG_ENTRY_VERSION==='setup-earned-entry-v4'?previousV4.id:DOGLEG_ENTRY_VERSION==='setup-earned-entry-v3'?previousV3.id:DOGLEG_ENTRY_VERSION==='setup-earned-entry-v2'?previousV2.id:previous.id;
export const DOGLEG_ENTRY_BASE=.34, DOGLEG_ENTRY_PENALTY=.50, DOGLEG_ENTRY_GRADE23=.38;
export const DOGLEG_ENTRY_PENALTY_WORDS=Object.freeze([...data.words]);
const words=new Set(data.words),pairs=new Map(data.pairs),previousV10Pairs=new Map(previousV10.pairs),previousV9Pairs=new Map(previousV9.pairs),previousV8Pairs=new Map(previousV8.pairs),previousPairs=new Map(previous.pairs),previousV2Pairs=new Map(previousV2.pairs),previousV3Pairs=new Map(previousV3.pairs),previousV4Pairs=new Map(previousV4.pairs),previousV5Pairs=new Map(previousV5.pairs),previousV6Pairs=new Map(previousV6.pairs),previousV7Pairs=new Map(previousV7.pairs);
export const V5_DOGLEG_ENTRY_DATA_ID=previousV5.id;
export const V4_DOGLEG_ENTRY_DATA_ID=previousV4.id;
export const V3_DOGLEG_ENTRY_DATA_ID=previousV3.id;
export const V2_DOGLEG_ENTRY_DATA_ID=previousV2.id;
const entryRank=v=>({"setup-earned-entry-v1":1,"setup-earned-entry-v2":2,"setup-earned-entry-v3":3,"setup-earned-entry-v4":4,"setup-earned-entry-v5":5,"setup-earned-entry-v6":6,"setup-earned-entry-v7":7,"setup-earned-entry-v8":8,"setup-earned-entry-v9":9,"setup-earned-entry-v10":10,"setup-earned-entry-v11":11})[v];
export const PREVIOUS_DOGLEG_ENTRY_DATA_ID=previous.id;
if(data.version!=='setup-earned-entry-data-v11'||words.size!==66||words.has('form')||words.has('taken')||pairs.size!==data.pairs.length||data.pairs.some(([key,grade])=>key.split('|').length!==2||![2,3,4,5].includes(grade)))throw Error('Invalid dogleg-entry data.');
export const doglegEntryGrade=(a,b,version=DOGLEG_ENTRY_VERSION)=>(version==='setup-earned-entry-v1'?previousPairs:version==='setup-earned-entry-v2'?previousV2Pairs:version==='setup-earned-entry-v3'?previousV3Pairs:version==='setup-earned-entry-v4'?previousV4Pairs:version==='setup-earned-entry-v5'?previousV5Pairs:version==='setup-earned-entry-v6'?previousV6Pairs:version==='setup-earned-entry-v7'?previousV7Pairs:version==='setup-earned-entry-v8'?previousV8Pairs:version==='setup-earned-entry-v9'?previousV9Pairs:version==='setup-earned-entry-v10'?previousV10Pairs:pairs).get([a,b].map(spellingIdentity).sort().join('|'))??null;
export const doglegEntryListed=(...values)=>values.some(w=>words.has(spellingIdentity(w)));
export function doglegEntryEligible(s){return standardContactEligible(s)&&s.finish_mode==='range'&&!s.bunker_experiment&&(s.challenge?.par??5)===5&&(!s.challenge?.version||s.challenge.version==='stroke-play-v1')&&s.dogleg_finish_rule?.version==='hybrid-arrival-v2';}
export function doglegEntrySettings(value){
 if(value==null||value===false)return null;
 const expected=value.version==='setup-earned-entry-v11'?data.id:value.version==='setup-earned-entry-v10'?previousV10.id:value.version==='setup-earned-entry-v9'?previousV9.id:value.version==='setup-earned-entry-v8'?previousV8.id:value.version==='setup-earned-entry-v7'?previousV7.id:value.version==='setup-earned-entry-v6'?previousV6.id:value.version==='setup-earned-entry-v5'?previousV5.id:value.version==='setup-earned-entry-v4'?previousV4.id:value.version==='setup-earned-entry-v3'?previousV3.id:value.version==='setup-earned-entry-v2'?previousV2.id:value.version==='setup-earned-entry-v1'?previous.id:null;
 if(!expected||value.data!==expected||!Number.isInteger(value.after)||value.after<0)throw Error('Unknown dogleg-entry rule/data.');
 const rule={version:value.version,data:expected,after:value.after};
 if(value.previous){const old=doglegEntrySettings(value.previous);if(entryRank(old.version)>=entryRank(value.version)||old.after>=value.after)throw Error('Invalid previous dogleg-entry rule.');rule.previous=old;}return rule;
}
export function newDoglegEntry(after,previous=null){let old=doglegEntrySettings(previous);const rank=entryRank;if(old&&rank(old.version)>=rank(DOGLEG_ENTRY_VERSION)&&old.after<=after)return old;while(old&&old.after>=after)old=old.previous;if(old&&rank(old.version)>=rank(DOGLEG_ENTRY_VERSION))return old;return doglegEntrySettings({version:DOGLEG_ENTRY_VERSION,data:DOGLEG_ENTRY_DATA_ID,after,...(old?{previous:old}:{})});}
export const activeDoglegEntryRule=(rule,through)=>!rule?null:through>=rule.after?rule:activeDoglegEntryRule(rule.previous,through);
export function doglegEntryThreshold(entered,scoring,flag,existing,version=DOGLEG_ENTRY_VERSION){
 const listed=doglegEntryListed(entered,scoring),grade=doglegEntryGrade(entered,flag,version);
 return {listed,grade,threshold:!listed||grade>=4?DOGLEG_ENTRY_BASE:grade>=2?DOGLEG_ENTRY_GRADE23:Math.max(existing,DOGLEG_ENTRY_PENALTY)};
}
