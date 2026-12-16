/** Browser-compatible policy and native-quality correction; no per-pair exceptions. */
export const WATCHED_WORDS=Object.freeze('big large small long short high low red blue green yellow black white brown gray good bad happy sad great basic kind more simple nice full hard hot'.split(' '));
const watched=new Set(WATCHED_WORDS),clip=x=>Math.max(0,Math.min(1,x));
export function watchedOccurrences(state,{identity=x=>x,pairLookup}){
 if(typeof pairLookup!=='function')throw Error('Released pair membership provider required');
 const route=state.route,history=state.history??[],landing=history.findIndex(h=>h.waypoint_reached)+1;
 if(!Array.isArray(route)||!Array.isArray(history)||state.waypoint&&landing<1)throw Error('Exact completed route and landing required');
 const occurrences=[];
 for(let position=1;position<=history.length;position++){
  const word=route[position];if(!word||!watched.has(identity(word)))continue;
  const target=state.waypoint&&position<=landing?state.waypoint.word:state.final_target??state.target;
  const matches=[];
  for(const [role,other]of [['incoming',route[position-1]],['active_target',target],['onward',route[position+1]]]){
   if(!other)continue;const pair=pairLookup(word,other);
   if(pair&&(pair.basic||pair.high))matches.push({role,words:[word,other],grade:pair.grade??null});
  }
  occurrences.push({position,word,target,leg:state.waypoint&&position<=landing?1:2,recognised_pairs:matches,protected:matches.length>0});
 }
 return {occurrences,affected:occurrences.some(o=>!o.protected),unprotected_positions:occurrences.filter(o=>!o.protected).map(o=>o.position)};
}

/** Replace, rather than stack with, the existing maximum generic-risk term. */
export function correctNativeAnchor({native,rawIngenuity,plan,strength,applyLive}){
 if(!Number.isFinite(strength)||strength<0||strength>.5)throw Error('Bounded elegance strength required');
 if(typeof applyLive!=='function')throw Error('Existing native live operator required');
 const original={...native,opportunity:{...native.opportunity,raw_ingenuity:rawIngenuity}};
 const before=applyLive(original),context=original.continuation_treatment?.context;
 if(!plan.affected||strength===0)return {anchor:before.band_free.unrounded_score,components:before.components,changed:false,old_generic_term:context?.elegance_terms?.generic_risk??null,new_generic_term:context?.elegance_terms?.generic_risk??null,elegance_delta:0};
 if(!context||!Number.isFinite(context.elegance_terms?.generic_risk))throw Error('Existing generic-risk context required');
 const old=context.elegance_terms.generic_risk,next=Math.min(old,-strength),delta=next-old;
 if(delta===0)return {anchor:before.band_free.unrounded_score,components:before.components,changed:false,old_generic_term:old,new_generic_term:next,elegance_delta:0};
 const terms={...context.elegance_terms,generic_risk:next};
 const corrected={...original,
  continuation_treatment:{...original.continuation_treatment,context:{...context,elegance_terms:terms,base_elegance:clip(Object.values(terms).reduce((a,b)=>a+b,0))}},
  diagnostics:{...original.diagnostics,coherence:{...original.diagnostics.coherence,terms:{...original.diagnostics.coherence.terms,generic_risk:next}}},
  components:{...original.components,route_elegance:clip(original.components.route_elegance+delta)}};
 const after=applyLive(corrected);
 if(Math.abs(before.components.semantic_ingenuity-after.components.semantic_ingenuity)>1e-12||Math.abs(before.components.strategic_effectiveness-after.components.strategic_effectiveness)>1e-12)throw Error('Native ingenuity and strategy must remain fixed');
 if(after.components.route_elegance>before.components.route_elegance+1e-12||after.band_free.unrounded_score>before.band_free.unrounded_score+1e-9)throw Error('Genericness correction cannot improve native score');
 return {anchor:after.band_free.unrounded_score,components:after.components,changed:after.band_free.unrounded_score<before.band_free.unrounded_score-1e-12,old_generic_term:old,new_generic_term:next,elegance_delta:after.components.route_elegance-before.components.route_elegance};
}
