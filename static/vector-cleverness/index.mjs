import {VOCABULARY_REFERENCE,EXPANDED_VOCABULARY} from '../vocabulary-release.mjs?v=cc12-watched28-nr02-v11';
import {SemanticProfileStore} from '../semantic-profile-store.mjs?v=cc12-watched28-nr02-v11';
import {CONTINUATION_VERSION} from '../dogleg-continuation.mjs?v=cc12-authored-breadth-v1';
import {SPELLING_EQUIVALENCE,canonicalSpellingState} from '../spelling-equivalence.mjs?v=cc12-watched28-nr02-v11';
import {applyLiveCleverness} from '../cleverness-live-score.mjs?v=cc12-authored-breadth-v1';
/** Standalone vector-only scoring. Runs inside the game's assessment worker. */
import {ClevernessV5Analyser} from './cleverness-v5.mjs?v=cc12-authored-breadth-v1';
import {buildLiveEvidence,evidenceFor,replayCompleted} from './evidence.mjs?v=cc12-authored-breadth-v1';
import {scoreV6,selectMoments,opportunityCorrection,applyLegEfficiency} from './cleverness-v6.mjs?v=cc12-watched28-nr02-v11';
import {relevance,stageAssessment,PARAMETERS as P} from './cleverness-v6.5.mjs?v=cc12-watched28-nr02-v11';
import {aggregateStages} from './cleverness-v6.6.mjs?v=cc12-watched28-nr02-v11';
import {rescoreV66} from './cleverness-v6.7.mjs?v=cc12-watched28-nr02-v11';
import {makePlaytestReport,playtestKey,playtestHoleKey} from '../cleverness-playtest-data.mjs?v=cc12-authored-breadth-v1';
import {restoreFinishingRole,FINISHING_ROLE_VERSION} from '../finishing-role.mjs?v=cc12-authored-breadth-v1';
export function vectorInput(input){const out=structuredClone(input);for(const pair of out.pairs)delete pair.lexical;if(out.waypoint_pair)delete out.waypoint_pair.lexical;for(const b of out.diagnostics.bridges){const e=b.association_evidence;if(e){delete e.incoming_wordnet;delete e.outgoing_wordnet;}}return out;}
export function vectorEvidence(evidence){const out=structuredClone(evidence);if(out.dogleg_context)out.dogleg_context.lexical=Object.fromEntries(Object.keys(out.dogleg_context.lexical).map(k=>[k,null]));return out;}
export async function scoreVectorInput(input,evidence,modelSha){
 const clean=restoreFinishingRole(vectorInput(input),evidence?.finishing_role),baseline=scoreV6(clean);let score;
 if(clean.state.waypoint){const {scoreV66}=await import('./cleverness-v6.6.mjs?v=cc12-watched28-nr02-v11');score=rescoreV66(scoreV66(clean,vectorEvidence(evidence)),'harmonic');}
 else{
  // A straight hole has one actual departure stage; no invented dogleg or approach credit.
  const c=baseline.config,words=baseline.word_breakdown.map(w=>{const r=relevance(w,null,P);return {...w,stage:'departure',raw_semantic_ingenuity:w.ingenuity,relevance:r,ingenuity:w.ingenuity*r.value};}),candidates=words.filter(w=>w.semantic_available&&w.relevance.eligible).map(w=>({...w,id:'strategic-'+w.id,type:'pivot'}));
  for(const seq of baseline.sequence_breakdown){const members=seq.positions.map(i=>words.find(w=>w.position===i));if(members.some(w=>!w?.semantic_available||!w.relevance.eligible))continue;const peak=Math.max(...members.map(w=>w.ingenuity)),extra=seq.evidence.complement*Math.min(...members.map(w=>w.relevance.value));candidates.push({...seq,stage:'departure',ingenuity:Math.min(1,peak+extra)});}
  const departure=stageAssessment('departure',baseline.route,candidates,words,baseline.coherence.pairs.map(p=>p.value),c,P),aggregation=aggregateStages({departure},c),opportunity=opportunityCorrection(aggregation.raw_ingenuity,baseline.route.length-2,c);
  score=rescoreV66({...baseline,version:'cleverness-score-v6.6-candidate',components:{semantic_ingenuity:opportunity.adjusted_ingenuity,strategic_effectiveness:departure.effectiveness,route_elegance:baseline.components.route_elegance},stages:{departure},aggregation,opportunity,strongest_stage:'departure',strongest_moment:departure.strongest,corner_contribution:null},'harmonic');
 }
 const r=applyLiveCleverness({...makePlaytestReport(clean.state,score,baseline,modelSha),finishing_role:evidence?.finishing_role??(!clean.state.waypoint?{version:FINISHING_ROLE_VERSION,available:true,applied:false,route:[...clean.state.route],reason:'No dogleg'}:null),dogleg_continuation:evidence?.dogleg_continuation??{version:CONTINUATION_VERSION,available:!clean.state.waypoint,classification:'unchanged',route:[...clean.state.route],reason:clean.state.waypoint?'Continuation evidence unavailable':'No dogleg'},dogleg_access:evidence?.dogleg_access??{available:!clean.state.waypoint,eligible:false,reason:clean.state.waypoint?'Mechanical access evidence unavailable':'No dogleg'}});r.evidence_mode='vectors-only';r.formula_version=r.primary_scorer;r.scorer_version='vector-harmonic-finishing-role82-v1';r.baseline_label='V6.2 vector-only comparison';r.reproducibility={input:clean,evidence:clean.state.waypoint?vectorEvidence(evidence):null};return r;
}
export class VectorClevernessAnalyser{
 constructor(e,options={}){this.options=options;this.e=e;this.modelSha=options.modelSha;this.v5=new ClevernessV5Analyser(e,undefined,undefined,options);this.cache=new Map();}
 referenceFor(state){
  if(this.e.words.length!==EXPANDED_VOCABULARY)return null;
  const n=VOCABULARY_REFERENCE.base_vocabulary,canonical=canonicalSpellingState(state,this.e),words=[canonical.start,canonical.final_target??canonical.target,canonical.waypoint?.word,...(canonical.history??[]).map(h=>h.word),...(canonical.route??[])].filter(Boolean);
  if(words.some(w=>this.e.index.get(w)==null||this.e.index.get(w)>=n))return null;
  if(!this.referenceAnalyser){
   const e=Object.create(this.e);Object.assign(e,{words:this.e.words.slice(0,n),index:new Map(this.e.words.slice(0,n).map((w,i)=>[w,i])),vectors:this.e.vectors.subarray(0,n*this.e.dimensions),hubs:this.e.hubs?.subarray(0,n),referenceVocabulary:n,mechanicalEmbeddings:this.e.mechanicalEmbeddings??this.e});
   const store=new SemanticProfileStore({modelSha:VOCABULARY_REFERENCE.base_vector_sha256,manifestFile:VOCABULARY_REFERENCE.base_profile_manifest,fetcher:this.options.store?.fetcher,base:this.options.store?.base});
   this.referenceAnalyser=new VectorClevernessAnalyser(e,{modelSha:VOCABULARY_REFERENCE.base_vector_sha256,store});
  }
  return this.referenceAnalyser;
 }
 async warm(state){
  const reference=this.referenceFor(state);if(reference)return reference.warm(state);
  state=canonicalSpellingState(state,this.e);
  const words=[...new Set([state.start,...(state.route??[]),state.waypoint?.word,state.final_target??state.target].filter(w=>this.e.index.has(w)))];
  const v4=this.v5.v4,profiles=await v4.store.forWords(this.e,words);
  for(const word of words){v4.semantic.nearest(word);v4.local(word,profiles.get(word));await new Promise(resolve=>setTimeout(resolve,0));}
  return {prepared:words.length};
 }
 async analyse(original){
  const reference=this.referenceFor(original);
  if(reference){const report=await reference.analyse(original);return {...report,key:playtestKey(original,this.modelSha),model_sha:this.modelSha,vocabulary_reference_model_sha:VOCABULARY_REFERENCE.base_vector_sha256};}
  const key=playtestKey(original,this.modelSha);if(this.cache.has(key))return this.cache.get(key);
  const state=canonicalSpellingState(original,this.e),task=(async()=>{
   let report;
   if(!state.waypoint){replayCompleted(this.e,state);const diagnostics=await this.v5.analyse(state);report=await scoreVectorInput(evidenceFor(state,diagnostics,this.e),null,this.modelSha);}
   else{const {input,evidence}=await buildLiveEvidence(this.e,this.v5,state,async triples=>triples.map(triple=>({triple,distinct_senses_supported:false,uncertainty:[]})));report=await scoreVectorInput(input,evidence,this.modelSha);}
   if(original.spelling_equivalence===SPELLING_EQUIVALENCE){
    const sequence=report.strongest_sequence??[],at=state.route.findIndex((_,i)=>sequence.every((w,j)=>state.route[i+j]===w));
    report.spelling_equivalence={version:SPELLING_EQUIVALENCE,canonical_route:[...state.route],canonical_waypoint:state.waypoint?.word??null};
    report.key=key;report.hole_key=playtestHoleKey(original);report.tee=original.start;report.waypoint=original.waypoint?.word??null;report.flag=original.final_target??original.target;report.route=[...original.route];
    report.landing=original.history.find(h=>h.waypoint_reached)?.word??null;
    if(at>=0)report.strongest_sequence=original.route.slice(at,at+sequence.length);
   }
   return report;
  })();
  this.cache.set(key,task);try{const r=await task;if(this.cache.size>12)this.cache.delete(this.cache.keys().next().value);return r;}catch(e){this.cache.delete(key);throw e;}
 }

}
