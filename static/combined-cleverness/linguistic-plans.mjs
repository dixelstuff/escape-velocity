/** Actual-occurrence linguistic evidence, using already loaded native resources. */
import {spellingIdentity} from '../spelling-equivalence.mjs?v=cc12-watched28-nr02-v11';
import {unifiedPair} from '../unified-pairs.mjs?v=cc12-watched28-nr02-v11';
import {watchedOccurrences} from './generic-word-policy.mjs?v=cc12-watched28-nr02-v11';
const key=(a,b)=>[a,b].map(spellingIdentity).sort().join('|'),clip=x=>Math.max(0,Math.min(1,x));
export async function linguisticPlans(state,native,{expressions,index,contextFor,pairVersion}){
 const canonical=native.reproducibility.input.state,landing=native.reproducibility.evidence.position,roles=new Map(),route=canonical.route;
 for(const stage of Object.values(native.diagnostics.stages))for(const word of stage.word_evidence){
  const r=word.relevance,e=word.evidence,eligible=!!r?.eligible&&!r.verified_removable&&e.removable!==true;
  roles.set(word.position,{q:eligible?clip(Math.max(r.objective_progress_fraction??0,(e.necessary_next||e.objective_switch)?1:0)):0,
   eligible,removable:!!r?.verified_removable||e.removable===true});
 }
 const scope=new Set(route.slice(1).map((w,i)=>key(route[i],w)));scope.add(key(route[landing],canonical.waypoint.word));
 const generic=watchedOccurrences(state,{identity:spellingIdentity,pairLookup:(a,b)=>unifiedPair(a,b,index,pairVersion)}),targets=[];
 for(let position=1;position<=canonical.history.length;position++){
  const played=route[position],target=position<=landing?canonical.waypoint.word:canonical.final_target??canonical.target,pair_key=key(played,target),entry=expressions[pair_key],role=roles.get(position);
  if(position===landing||key(played,played)===pair_key||spellingIdentity(route[position+1]??'')===spellingIdentity(target)||scope.has(pair_key)||![4,5].includes(entry?.grade)||!role?.eligible||role.removable||role.q<=0)continue;
  const ball=route[position-1],context=await contextFor(ball,played,target);
  targets.push({stage:position<landing?'approach':'departure',ball,played,target,...context,
   occurrence:{position,word:played,target,pair_key,grade:entry.grade,weight:entry.weight??0,q:role.q,role,missing_target_context:true,in_existing_pair_scope:false,self:false}});
 }
 return {generic,targets};
}
