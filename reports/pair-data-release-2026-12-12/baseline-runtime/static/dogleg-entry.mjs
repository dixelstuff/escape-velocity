/** Versioned setup-earned automatic finishing. Never changes a submitted shot. */
import data from './dogleg-entry-data.mjs?v=pairs-refresh-v2';
import {spellingIdentity} from './spelling-equivalence.mjs?v=unified-pairs-v1';
import {standardContactEligible} from './contact-adjustments.mjs?v=pairs-refresh-v2';
export const DOGLEG_ENTRY_VERSION='setup-earned-entry-v1';
export const DOGLEG_ENTRY_DATA_ID=data.id;
export const DOGLEG_ENTRY_BASE=.34, DOGLEG_ENTRY_PENALTY=.50, DOGLEG_ENTRY_GRADE23=.38;
export const DOGLEG_ENTRY_PENALTY_WORDS=Object.freeze([...data.words]);
const words=new Set(data.words),pairs=new Map(data.pairs);
if(data.version!=='setup-earned-entry-data-v1'||words.size!==66||words.has('form')||words.has('taken')||pairs.size!==data.pairs.length||data.pairs.some(([key,grade])=>key.split('|').length!==2||![2,3,4,5].includes(grade)))throw Error('Invalid dogleg-entry data.');
export const doglegEntryGrade=(a,b)=>pairs.get([a,b].map(spellingIdentity).sort().join('|'))??null;
export const doglegEntryListed=(...values)=>values.some(w=>words.has(spellingIdentity(w)));
export function doglegEntryEligible(s){return standardContactEligible(s)&&s.finish_mode==='range'&&!s.bunker_experiment&&(s.challenge?.par??5)===5&&(!s.challenge?.version||s.challenge.version==='stroke-play-v1')&&s.dogleg_finish_rule?.version==='hybrid-arrival-v2';}
export function doglegEntrySettings(value){
 if(value==null||value===false)return null;
 if(value.version!==DOGLEG_ENTRY_VERSION||value.data!==DOGLEG_ENTRY_DATA_ID||!Number.isInteger(value.after)||value.after<0)throw Error('Unknown dogleg-entry rule/data.');
 return {version:DOGLEG_ENTRY_VERSION,data:DOGLEG_ENTRY_DATA_ID,after:value.after};
}
export const newDoglegEntry=after=>doglegEntrySettings({version:DOGLEG_ENTRY_VERSION,data:DOGLEG_ENTRY_DATA_ID,after});
export function doglegEntryThreshold(entered,scoring,flag,existing){
 const listed=doglegEntryListed(entered,scoring),grade=doglegEntryGrade(entered,flag);
 return {listed,grade,threshold:!listed||grade>=4?DOGLEG_ENTRY_BASE:grade>=2?DOGLEG_ENTRY_GRADE23:Math.max(existing,DOGLEG_ENTRY_PENALTY)};
}
