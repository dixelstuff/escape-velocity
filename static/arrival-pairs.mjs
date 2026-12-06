/** Frozen mechanics view. No SWOW, dictionary or scoring resources are loaded. */
import {ARRIVAL_PAIR_DATA as data} from './arrival-pair-data.mjs?v=pair-arrival-v1';
import {spellingIdentity} from './spelling-equivalence.mjs?v=vocabulary-expansion-v1';
export const ARRIVAL_VERSION=data.version;
export const ARRIVAL_DATA_ID=data.id;
export const ARRIVAL_ALLOWANCE=.025;
const membership=new Map(data.pairs);
export const arrivalPair=(a,b)=>membership.get([a,b].map(spellingIdentity).sort().join('|'))??null;
export function arrivalSettings(value){
 if(value==null||value===false)return null;
 if(value.version!==ARRIVAL_VERSION||value.data!==ARRIVAL_DATA_ID||value.allowance!==ARRIVAL_ALLOWANCE||!Number.isInteger(value.after)||value.after<0)throw Error('Unknown recognised-pair arrival rule/data.');
 return {version:ARRIVAL_VERSION,data:ARRIVAL_DATA_ID,allowance:ARRIVAL_ALLOWANCE,after:value.after};
}
export const newArrivalRule=after=>arrivalSettings({version:ARRIVAL_VERSION,data:ARRIVAL_DATA_ID,allowance:ARRIVAL_ALLOWANCE,after});
export const arrivalRuleForRetry=(rule,through)=>rule&&rule.after<=through?arrivalSettings(rule):newArrivalRule(through);
export function arrivalEvidence(rule,through,word,target,raw,boundary,kind){
 if(!rule||through<rule.after||!arrivalPair(word,target))return null;
 const gap=boundary-raw;
 // Only floating-point roundoff is tolerated, never an extra gameplay margin.
 if(!(gap>1e-7&&gap<=rule.allowance+Number.EPSILON*8))return null;
 return {version:rule.version,data:rule.data,allowance:rule.allowance,kind,word,target,grade:arrivalPair(word,target),raw,boundary,gap};
}
