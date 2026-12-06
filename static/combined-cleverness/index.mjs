import {VectorClevernessAnalyser} from '../vector-cleverness/index.mjs?v=reviewed497-recovery-v2';
import {VOCABULARY_REFERENCE,EXPANDED_VOCABULARY} from '../vocabulary-release.mjs?v=vocabulary-expansion-v1';
import {activeClevernessKey,usesCombinedCleverness} from '../active-cleverness.mjs?v=reviewed497-recovery-v2';
import {RELEASE} from './release.mjs?v=reviewed497-recovery-v2';
import {MinimalGeometryStore,checkedBytes} from './geometry-store.mjs?v=combined-cleverness-v1';
import {SharedEvidenceStore} from './catalogue.mjs?v=reviewed497-recovery-v2';
import {scoreCandidate} from './candidate.mjs?v=reviewed497-recovery-v2';
export {RELEASE};
/** Production wrapper: authoritative native replay first, fixed learned head second. No silent score fallback. */
export class CombinedClevernessAnalyser{
 constructor(e,{modelSha,fetcher=(...args)=>fetch(...args),base=new URL('./',import.meta.url)}={}){
  this.e=e;this.modelSha=modelSha;this.base=base;this.fetcher=fetcher;this.cache=new Map();
  const geometry=name=>new MinimalGeometryStore(RELEASE.geometry[name],{base,fetcher});
  this.native=new VectorClevernessAnalyser(e,{modelSha,store:geometry(e.words.length===EXPANDED_VOCABULARY?'expanded':'original')});
  if(e.words.length===EXPANDED_VOCABULARY){const n=VOCABULARY_REFERENCE.base_vocabulary,reference=Object.create(e);Object.assign(reference,{words:e.words.slice(0,n),index:new Map(e.words.slice(0,n).map((w,i)=>[w,i])),vectors:e.vectors.subarray(0,n*e.dimensions),hubs:e.hubs?.subarray(0,n),referenceVocabulary:n});this.native.referenceAnalyser=new VectorClevernessAnalyser(reference,{modelSha:VOCABULARY_REFERENCE.base_vector_sha256,store:geometry('original')});}
 }
 async resources(){
  if(!this.loading)this.loading=(async()=>{
   const model=JSON.parse(new TextDecoder().decode(await checkedBytes(new URL(RELEASE.model.file,this.base),RELEASE.model.sha256,this.fetcher))),store=await new SharedEvidenceStore(new URL(RELEASE.catalogue.file,this.base),{fetcher:this.fetcher,manifestSha:RELEASE.catalogue.sha256}).init(this.e.words);
   return {model,store,expressions:await store.promotions()};
  })().catch(e=>{this.loading=null;throw e;});return this.loading;
 }
 warm(state){return this.native.warm(state);}
 async analyse(state){
  if(!usesCombinedCleverness(state))throw Error('Unsupported combined Cleverness rules.');
  const key=activeClevernessKey(state,this.modelSha);if(this.cache.has(key))return this.cache.get(key);
  const task=(async()=>{const native=await this.native.analyse(state),{model,store,expressions}=await this.resources(),result=await scoreCandidate(native,store,{recommended:model},expressions);return makeCombinedReport(state,native,result);})();
  this.cache.set(key,task);try{const report=await task;while(this.cache.size>12)this.cache.delete(this.cache.keys().next().value);return report;}catch(e){this.cache.delete(key);throw e;}
 }
}
export function makeCombinedReport(state,native,result){
 const value=result.scores.recommended;if(!Number.isFinite(value)||value<0||value>result.ceiling+1e-9||!result.mechanics_preserved)throw Error('Invalid combined Cleverness output.');
 return {...native,version:RELEASE.report_version,key:activeClevernessKey(state,native.model_sha),primary_scorer:RELEASE.score_version,primary_score:Math.round(value),formula_version:RELEASE.score_version,scorer_version:RELEASE.score_version,evidence_mode:'vectors-associations-reviewed-expressions',components:result.combined_components,opportunity:result.combined_opportunity,strongest_stage:result.selection.strongest_stage,strongest_sequence:result.selection.strongest_sequence,score:Math.round(value),unrounded_score:value,
  combined:{release_sha256:RELEASE.release_sha256,candidate_id:RELEASE.candidate_id,native_scorer:RELEASE.native_version,anchors:result.anchors,native_components:native.components,raw_ingenuity:result.raw_I,expression_credible_elegance_increment:result.expression_credible_E_increment,mechanics_preserved:true},
  band_free:{version:RELEASE.score_version,score:Math.round(value),unrounded_score:value,applied_factor:result.leg_factor,maximum_for_legs:result.ceiling,legs:native.band_free.legs,formula:'Fixed combined model within ±10 × leg factor of revised-ingenuity anchor, bounded by native leg ceiling.'}};
}
