import {scoreVectorInput} from './scorer/vector-cleverness/index.mjs?v=reviewed497-recovery-v2';
import {applyLiveCleverness} from '../cleverness-live-score.mjs?v=reviewed497-recovery-v2';
import {research} from './hooks.mjs?v=combined-cleverness-v1';
import {infer} from './inference.mjs?v=combined-cleverness-v1';
import {spellingIdentity} from '../spelling-equivalence.mjs?v=combined-cleverness-v1';
const clip=x=>Math.max(0,Math.min(1,x)),mean=values=>values.reduce((a,b)=>a+b,0)/values.length;
let queue=Promise.resolve();
function oldHead(model,features,anchors,L,ceiling){
 let u=0;for(let i=0;i<model.feature_names.length;i++){const f=features[model.feature_names[i]];if(!Number.isFinite(f))throw Error('Missing feature');u+=(f-model.center[i])/model.scale[i]*model.coefficients[i];}
 const anchor=anchors[model.anchor];if(model.kind==='linear')return Math.max(0,Math.min(ceiling,anchor+10*L*Math.max(-1,Math.min(1,u))));
 const low=Math.max(0,anchor-10*L),high=Math.min(ceiling,anchor+10*L),p=(anchor-low)/(high-low);
 if(!(p>0&&p<1))return null;
 return low+(high-low)/(1+Math.exp(-Math.max(-40,Math.min(40,Math.log(p/(1-p))+2*u))));
}
function coherence(report){const c=report.diagnostics.coherence,values=c.pairs.map(p=>p.value).concat(c.waypoint?[c.waypoint.value]:[]);return .4*Math.min(...values)+.6*mean(values);}
export function scoreModels(models,features,anchors,L,ceiling){
 const scores={current:anchors.current};
 for(const[name,model]of Object.entries(models))scores[name]=model.score_parameterisation==='interval-midpoint-v1'?infer(model,features,anchors[model.anchor],L,ceiling):oldHead(model,features,anchors,L,ceiling);
 return scores;
}
export function scoreCandidate(report,store,models,expressions){
 const work=queue.then(()=>score(report,store,models,expressions));queue=work.catch(()=>{});return work;
}
async function score(original,store,models,expressions){
 if(original.primary_scorer!=='band-free-harmonic-v9-finishing-role82'||!original.reproducibility?.input||!original.reproducibility?.evidence)throw Error('Complete current native evidence required');
 const before=JSON.stringify(original),started=performance.now(),base=applyLiveCleverness(original),roles=new Map();
 if(base.primary_scorer!==original.primary_scorer)throw Error('Native mechanical evidence is incomplete');
 for(const stage of Object.values(original.diagnostics.stages))for(const w of stage.word_evidence){const r=w.relevance,e=w.evidence,eligible=!!r?.eligible&&!r.verified_removable&&e.removable!==true;roles.set(w.position,{q:eligible?Math.max(r.objective_progress_fraction??0,(e.necessary_next||e.objective_switch)?1:0):0});}
 const variants={current:base},raw={current:base.opportunity.raw_ingenuity},oldCoherence=coherence(original);let delta=0;
 const state=original.reproducibility.input.state,landingPosition=state.history.findIndex(h=>h.waypoint_reached)+1;
 research.setRoleContext({manualLength:state.history.length,finishingRole:!!original.finishing_role.applied,landingPosition,landingWord:state.route[landingPosition],waypoint:state.waypoint?.word});
 const expressionRelevant=true||original.route.some((word,i)=>i>0&&(roles.get(i)?.q??0)>0&&(expressions[[original.route[i-1],word].map(spellingIdentity).sort().join('|')]?.weight??0)>0);
 let previousGenerated;
 try{
  for(const mode of ['ingenuity','expressions']){
   research.set(mode,roles,expressions);const {input,evidence}=original.reproducibility,generated=mode==='expressions'&&!expressionRelevant?previousGenerated:await scoreVectorInput(input,evidence,original.model_sha),report=structuredClone(original);previousGenerated=generated;raw[mode]=generated.opportunity.raw_ingenuity;report.opportunity.raw_ingenuity=raw[mode];
   if(mode==='expressions'){
    delta=1.4*(coherence(generated)-oldCoherence);const context=report.continuation_treatment.context;
    context.elegance_terms.credible_links+=delta;context.base_elegance=clip(Object.values(context.elegance_terms).reduce((a,b)=>a+b,0));report.components.route_elegance=clip(original.components.route_elegance+delta);report.diagnostics.coherence.terms.credible_links+=delta;
   }
   variants[mode]=applyLiveCleverness(report);
   if(variants[mode].components.strategic_effectiveness!==base.components.strategic_effectiveness)throw Error('Strategy altered');
  }
 }finally{research.set('baseline',new Map(),{});}
 const componentsMs=performance.now()-started,featureStart=performance.now(),edges=[];
 for(let i=0;i<original.diagnostics.coherence.pairs.length;i++){
  const p=original.diagnostics.coherence.pairs[i],features=await store.pairFeatures(original.route[i],original.route[i+1],p.cosine,p.value),removed=original.diagnostics.coherence.charged_removal_positions;
  edges.push({features,removal:removed.some(position=>position===i||position===i+1)});
 }
 if(!edges.length)throw Error('No played edges');const features={};
 for(const name of Object.keys(edges[0].features)){const values=edges.map(e=>e.features[name]);features[name+'_mean']=mean(values);features[name+'_min']=Math.min(...values);}
 features.removal_incident_fraction=mean(edges.map(e=>Number(e.removal)));
 Object.assign(features,{native_I:base.components.semantic_ingenuity,native_S:base.components.strategic_effectiveness,native_E:base.components.route_elegance,revised_raw_I_increment:raw.ingenuity-raw.current,expression_raw_I_increment:raw.expressions-raw.ingenuity,expression_credible_E_increment:delta});
 const anchors=Object.fromEntries(Object.entries(variants).map(([key,r])=>[key,r.band_free.unrounded_score])),L=base.band_free.applied_factor,ceiling=base.band_free.maximum_for_legs,scores=scoreModels(models,features,anchors,L,ceiling);
 if(JSON.stringify(original)!==before)throw Error('Native evidence mutated');
 return {scores,anchors,features,combined_components:variants.expressions.components,combined_opportunity:variants.expressions.opportunity,selection:{strongest_stage:previousGenerated.strongest_stage,strongest_sequence:previousGenerated.strongest_sequence},raw_I:raw,expression_credible_E_increment:delta,leg_factor:L,ceiling,mechanics_preserved:true,timing:{components_ms:componentsMs,association_and_inference_ms:performance.now()-featureStart,total_ms:performance.now()-started}};
}
