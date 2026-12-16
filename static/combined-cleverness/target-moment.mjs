/** Alternative interpretation of an actual shot, not a score bonus or invented played word. */
const clip=x=>Math.max(0,Math.min(1,x));
export function targetMoment({word,occurrence,incomingCredibility,targetVectorCredibility,ballTargetCosine,targetContrast,config,variant}){
 const p=occurrence;if(!p.missing_target_context||p.in_existing_pair_scope||p.self||![4,5].includes(p.grade)||p.q<=0||p.role?.removable||!word.relevance?.eligible)return null;
 let targetCredibility=targetVectorCredibility;
 if(variant==='existing_expression_weight')targetCredibility+=.5*(1-targetCredibility)*p.q*p.weight;
 else if(variant==='attested_floor')targetCredibility+=p.q*Math.max(0,config.pair.lexical_floor-targetCredibility);
 else if(variant!=='target_vector_only')throw Error('Unknown contextual-rescue variant');
 const endpointGap=Math.sqrt(1-clip((ballTargetCosine-config.pivot.gap_distant)/(config.pivot.gap_similar-config.pivot.gap_distant))),credibility=Math.min(incomingCredibility,targetCredibility),context=clip(targetContrast),raw=clip(endpointGap*credibility*(config.pivot.base_context+config.pivot.context_weight*context)),strength=raw*word.relevance.value;
 return {...structuredClone(word),id:'target-context-'+p.position,type:'recognised-target-context',sequence:[...word.sequence],positions:[p.position],ingenuity:strength,raw_semantic_ingenuity:raw,
  evidence:{...word.evidence,target_context:{active_target:p.target,pair_grade:p.grade,frozen_expression_weight:p.weight,variant,q:p.q,incoming_credibility:incomingCredibility,target_vector_credibility:targetVectorCredibility,target_credibility:targetCredibility,endpoint_gap:endpointGap,ball_target_cosine:ballTargetCosine,supported_contrast:context,raw_strength:raw,relevance:word.relevance.value,final_moment_strength:strength,actual_route_sequence:[...word.sequence],interpretation:'Same actual shot/edge slot; named target is context, not an inserted route word.'}}};
}
