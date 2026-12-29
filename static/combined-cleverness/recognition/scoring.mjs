import {pairMembershipExcluded} from '../../pair-membership-exclusions.mjs?v=off-removed-dec29-v1';
import {spellingIdentity} from '../../spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {unifiedPair} from '../../unified-pairs.mjs?v=off-removed-dec29-v1';

const gradeFactor=[0,0,.125,.25,.5,1];
const keyFor=(a,b)=>[spellingIdentity(a),spellingIdentity(b)].sort().join('|');

/** Keep synthetic familiarity in the reviewed-expression weights. */
export function recognitionScoring({base,index,pairVersion,catalogue,approvedGrades={},predictedShare,variantShare}){
  for(const share of [predictedShare,variantShare]){
    if(!Number.isFinite(share)||share<0||share>1)throw Error('Invalid recognition experiment share');
  }
  const allowed=key=>!pairMembershipExcluded(...key.split('|'),pairVersion);
  const expressions=Object.fromEntries(Object.entries(base).filter(([key])=>allowed(key))),overrides=new Map();
  const set=(key,grade,weight,evidence)=>{
    if(!allowed(key))return;
    expressions[key]={grade,weight};
    overrides.set(key,{pair:key,grade,weight,...evidence});
  };
  for(const [key,grade] of Object.entries(approvedGrades)){
    if(!allowed(key))continue;
    const row=catalogue.lookup(...key.split('|'));
    if(!row||row.grade!==grade||row.editorialFlag)continue;
    if(base[key]?.grade===grade&&base[key].weight>0)continue;
    const measured=row.measuredSupport;
    set(key,grade,gradeFactor[grade]*(measured??0),{source:measured===null?'approved-grade':'measured',support:measured});
  }
  for(const [key,{grade,weight}] of Object.entries(expressions)){
    if(!gradeFactor[grade]||weight>0)continue;
    const words=key.split('|'),row=catalogue.lookup(...words);
    if(!row||row.grade!==grade||row.editorialFlag||row.measuredSupport!==null)continue;
    if(approvedGrades[key]!==grade){
      const released=unifiedPair(...words,index,pairVersion);
      if(released?.grade!==grade||!(released.basic||released.high))continue;
    }
    const variant=row.variantEvidence,source=variant?'verified-variant':'predicted';
    const support=variant?.measuredSupport??row.predictedSupport,share=variant?variantShare:predictedShare;
    if(support===null||!(support*share>0))continue;
    set(key,grade,gradeFactor[grade]*support*share,{source,support,share,...(variant?{variant}: {})});
  }
  return {expressions,overrides};
}

export function routeRecognition(state,overrides){
  const route=state.route,turn=state.history.findIndex(shot=>shot.waypoint_reached)+1;
  const keys=new Set(route.slice(1).map((word,i)=>keyFor(route[i],word)));
  for(const [i,shot] of state.history.entries()){
    const target=shot.leg_target??(i<turn?state.waypoint.word:state.final_target);
    if(target)keys.add(keyFor(shot.word,target));
  }
  return [...keys].map(key=>overrides.get(key)).filter(Boolean);
}
