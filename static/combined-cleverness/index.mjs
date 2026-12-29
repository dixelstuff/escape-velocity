import {hasRemovedWord} from '../off-removal.mjs?v=off-removed-dec29-v1';
import {VectorClevernessAnalyser} from '../vector-cleverness/index.mjs?v=off-removed-dec29-v1';
import {VOCABULARY_REFERENCE,EXPANDED_VOCABULARY} from '../vocabulary-release.mjs?v=wg19-combined-v13';
import {activeClevernessKey,usesCombinedCleverness} from '../active-cleverness.mjs?v=off-removed-dec29-v1';
import {RELEASE} from './release.mjs?v=off-removed-dec29-v1';
import {MinimalGeometryStore,checkedBytes} from './geometry-store.mjs?v=wg19-combined-v13';
import {SharedEvidenceStore} from './catalogue.mjs?v=off-removed-dec29-v1';
import {scoreCandidate} from './candidate.mjs?v=off-removed-dec29-v1';
import {linguisticPlans} from './linguistic-plans.mjs?v=off-removed-dec29-v1';
import {spellingIdentity} from '../spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {routeReuseTreatment} from './route-reuse.mjs?v=compound-v3-dec28-v1';
import {commonPivotTreatment} from './common-pivot.mjs?v=off-removed-dec29-v1';
import {applyRemovableCeiling} from './removable-ceiling.mjs?v=off-removed-dec29-v1';
import {loadRecognitionPredictions} from './recognition/catalogue.mjs?v=off-removed-dec29-v1';
import {recognitionScoring,routeRecognition} from './recognition/scoring.mjs?v=off-removed-dec29-v1';
export {RELEASE};
const CURRENT_RELEASE=RELEASE;
/** Production wrapper: authoritative native replay first, fixed learned head second. No silent score fallback. */
export class CombinedClevernessAnalyser{
 constructor(e,{modelSha,fetcher=(...args)=>fetch(...args),base=new URL('./',import.meta.url),release=RELEASE}={}){
  this.release=release;this.e=e;this.modelSha=modelSha;this.base=base;this.fetcher=fetcher;this.cache=new Map();this.pending=new Map();
  const geometry=name=>new MinimalGeometryStore(release.geometry[name],{base,fetcher});
  this.native=new VectorClevernessAnalyser(e,{modelSha,store:geometry(e.words.length===EXPANDED_VOCABULARY?'expanded':'original')});
  if(e.words.length===EXPANDED_VOCABULARY){const n=VOCABULARY_REFERENCE.base_vocabulary,reference=Object.create(e);Object.assign(reference,{words:e.words.slice(0,n),index:new Map(e.words.slice(0,n).map((w,i)=>[w,i])),vectors:e.vectors.subarray(0,n*e.dimensions),hubs:e.hubs?.subarray(0,n),referenceVocabulary:n,mechanicalEmbeddings:e.mechanicalEmbeddings??e});this.native.referenceAnalyser=new VectorClevernessAnalyser(reference,{modelSha:VOCABULARY_REFERENCE.base_vector_sha256,store:geometry('original')});}
 }
 async resources(){
  const RELEASE=this.release;
  if(!this.loading)this.loading=(async()=>{
   const model=JSON.parse(new TextDecoder().decode(await checkedBytes(new URL(RELEASE.model.file,this.base),RELEASE.model.sha256,this.fetcher))),store=await new SharedEvidenceStore(new URL(RELEASE.catalogue.file,this.base),{fetcher:this.fetcher,manifestSha:RELEASE.catalogue.sha256,pairVersion:RELEASE.pair_version}).init(this.e.words);
   const policy=RELEASE.recognition_experiment;
   if(!policy)return {model,store,expressions:await store.promotions()};
   if(!policy.binding)throw Error('Recognition experiment requires a bound catalogue');
   const [base,catalogue]=await Promise.all([
    store.promotions(),loadRecognitionPredictions({fetcher:this.fetcher,binding:policy.binding,pairVersion:RELEASE.pair_version}),
   ]);
   const {expressions,overrides}=recognitionScoring({...policy,base,index:store.index,pairVersion:RELEASE.pair_version,catalogue});
   return {model,store,expressions,recognitionOverrides:overrides};
  })().catch(e=>{this.loading=null;throw e;});return this.loading;
 }
 warm(state){return this.native.warm(state);}
 async linguistic(state,native,resources){
  if(!this.release.linguistic_policy)return undefined;
  const reference=this.native.referenceFor(state)??this.native,v4=reference.v5.v4,emb=v4.semantic.e,resolve=w=>emb.index.has(spellingIdentity(w))?spellingIdentity(w):w;
  return linguisticPlans(state,native,{expressions:resources.expressions,index:resources.store.index,pairVersion:this.release.pair_version,contextFor:async(ball,played,target)=>{
   ball=resolve(ball);played=resolve(played);target=resolve(target);
   const profile=(await v4.store.forWords(emb,[played])).get(played),context=v4.contextTriple(ball,played,target,profile),s=context.scales.find(s=>s.k===200);
   const l=s.incoming.mass,r=s.outgoing.mass,balance=l+r?2*Math.min(l,r)/(l+r):0,reliability=Math.max(0,Math.min(1,Math.min(l,r)/2));
   return {incomingCosine:emb.cosine(ball,played),targetCosine:emb.cosine(played,target),ballTargetCosine:emb.cosine(ball,target),targetContrast:Math.max(0,Math.min(1,balance*reliability*(s.exclusive_cluster_difference??0)))};
  }});
 }
 async analyse(state){
  if(hasRemovedWord(state))throw Error('This route contains a removed word. Start a new route.');
  if(!usesCombinedCleverness(state))throw Error('Unsupported combined Cleverness rules.');
  const key=reportKey(state,this.modelSha,this.release);if(this.cache.has(key))return this.cache.get(key);
  if(this.pending.has(key))return this.pending.get(key);
  const task=(async()=>{
   const native=await this.native.analyse(state),resources=await this.resources();
   const {model,store,expressions}=resources,plans=await this.linguistic(state,native,resources);
   const result=await scoreCandidate(native,store,{recommended:model},expressions,{
    plans,policy:this.release.linguistic_policy,pairVersion:this.release.pair_version,singletonPresence:this.release.swow_singleton_presence,
   });
   const commonPivot=commonPivotTreatment(native,result,this.release,store.index);
   const report=makeCombinedReport(state,native,result,this.release,commonPivot);
   if(resources.recognitionOverrides){
    const evidence=routeRecognition(state,resources.recognitionOverrides);
    if(evidence.length)report.combined.recognition_experiment=evidence;
   }
   return applyRemovableCeiling(report,state,this.e,this.release.removable_ceiling,shorter=>this.analyse(shorter));
  })();
  this.pending.set(key,task);
  try{const report=await task;this.cache.set(key,report);while(this.cache.size>12)this.cache.delete(this.cache.keys().next().value);return report;}
  finally{this.pending.delete(key);}
 }
}
function reportKey(state,sha,release){const parts=JSON.parse(activeClevernessKey(state,sha));parts[0]=release.report_version;parts[1]=release.release_sha256;return JSON.stringify(parts);}
export function makeCombinedReport(state,native,result,RELEASE=undefined,commonPivot=null){
 RELEASE??=CURRENT_RELEASE;
 const score=result.scores.recommended;
 if(!Number.isFinite(score)||score<0||score>result.ceiling+1e-9||!result.mechanics_preserved)throw Error('Invalid combined Cleverness output.');
 const routeReuse=RELEASE.route_reuse_policy?routeReuseTreatment(state,RELEASE.route_reuse_policy,score):null;
 const value=Math.max(0,score-(routeReuse?.applied_points??0)-(commonPivot?.applied_points??0));
 return {...native,version:RELEASE.report_version,key:reportKey(state,native.model_sha,RELEASE),primary_scorer:RELEASE.score_version,primary_score:Math.round(value),formula_version:RELEASE.score_version,scorer_version:RELEASE.score_version,evidence_mode:'vectors-associations-reviewed-expressions',components:result.combined_components,opportunity:result.combined_opportunity,strongest_stage:result.selection.strongest_stage,strongest_sequence:result.selection.strongest_sequence,score:Math.round(value),unrounded_score:value,
  combined:{release_sha256:RELEASE.release_sha256,candidate_id:RELEASE.candidate_id,native_scorer:RELEASE.native_version,anchors:result.anchors,native_components:native.components,raw_ingenuity:result.raw_I,expression_credible_elegance_increment:result.expression_credible_E_increment,mechanics_preserved:true,...(result.linguistic_treatment?{linguistic_treatment:result.linguistic_treatment}:{}),...(routeReuse?{route_reuse:routeReuse}:{}),...(commonPivot?{common_pivot:commonPivot}:{})},
  band_free:{version:RELEASE.score_version,score:Math.round(value),unrounded_score:value,applied_factor:result.leg_factor,maximum_for_legs:result.ceiling,legs:native.band_free.legs,formula:'Fixed combined model within ±10 × leg factor of revised-ingenuity anchor, bounded by native leg ceiling.'+(RELEASE.common_pivot_policy?' Apply the guarded high-score pivot reduction.':'')+(routeReuse?' Apply route reuse deductions calculated from the original combined score.':'')}};
}
