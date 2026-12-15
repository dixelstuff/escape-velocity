/** Complete-vocabulary retained-hole audit; never adjusts a threshold or hole. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {fullGameLegAccess} from './authoring-checks.mjs';
import {Game,WAYPOINT_RESCUE_GEOMETRY} from '../static/engine.mjs';
import {pairHybridSettings,hybridThreshold} from '../static/hybrid-arrival-policy.mjs';
import {hybridCatalogue} from '../static/hybrid-arrival-catalogue.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
import {dailyManifest as archiveManifest} from '../static/daily-manifest.mjs';
import {adminHoleOrder} from '../static/admin-hole-order.mjs';
import {certifiedCollection} from '../static/hybrid-arrival-collection.mjs';
import {isRetiredHole} from '../static/hole-retirement.mjs';
import {isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
const outArg=process.argv.indexOf('--out'),OUT=outArg<0?'reports/cc-pair-release-2026-12-16':process.argv[outArg+1],sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
fs.mkdirSync(OUT,{recursive:true});
const {e,config}=loadResearchModel(),rawCos=e.cosine.bind(e),model=Object.create(e),columns=new Map(),formCache=new Map();let active=[];
function column(word){if(columns.has(word)){const x=columns.get(word);columns.delete(word);columns.set(word,x);return x;}const x=new Float64Array(e.words.length);x.fill(NaN);columns.set(word,x);if(columns.size>64)columns.delete(columns.keys().next().value);return x;}
model.cosine=(a,b)=>{
  for(const [pivot,values]of active){const other=a===pivot?b:b===pivot?a:null;if(other!==null){const id=e.index.get(other);if(id===undefined)return rawCos(a,b);let value=values[id];if(Number.isNaN(value))values[id]=value=rawCos(a,b);return value;}}
  const ai=e.index.get(a),bi=e.index.get(b),key=Math.min(ai,bi)*65536+Math.max(ai,bi);
  if(formCache.has(key))return formCache.get(key);const value=rawCos(a,b);formCache.set(key,value);if(formCache.size>200000)formCache.delete(formCache.keys().next().value);return value;
};
const archiveOnly=process.argv.includes('--archive-only'),publicHoles=certifiedCollection(dailyManifest).holes,publicIds=new Set(publicHoles.map(h=>h.id)),all=archiveOnly?adminHoleOrder(archiveManifest,certifiedCollection(dailyManifest)).holes.filter(h=>!publicIds.has(h.id)&&!isRetiredHole(h)):publicHoles,limitIndex=process.argv.indexOf('--limit'),holes=limitIndex<0?all:all.slice(0,Number(process.argv[limitIndex+1]));
const rows=[],conflicts=[],endpointChanges=[],started=Date.now();let filterCrosschecks=0,totalEnumerated=0,totalSubmissions=0;
const paths=['static/combined-cleverness/release.mjs','static/engine.mjs','static/contact-adjustments.mjs','static/unified-pairs.mjs','static/unified-pair-data.mjs','static/unified-pair-data-v2.mjs','static/unified-pair-data-v3.mjs','static/unified-pair-data-v4.mjs','static/dogleg-entry.mjs','static/dogleg-entry-data.mjs','static/dogleg-entry-data-v1.mjs','static/dogleg-entry-data-v2.mjs','static/dogleg-entry-data-v3.mjs','static/arrival-pairs.mjs','static/arrival-pair-data.mjs',
  'static/hole-selection-exclusions.mjs','static/hole-selection-policy.mjs','static/hybrid-arrival-policy.mjs','static/admin-hole-order.mjs','static/hybrid-arrival-collection.mjs','static/hole-retirement.mjs','static/hybrid-arrival-catalogue.mjs','static/public-manifest.mjs','static/daily-manifest.mjs','static/spelling-equivalence.mjs','static/word-families.mjs',
  'static/flag-contact-curve.mjs','static/short-leg-recovery.mjs','scripts/authoring-checks.mjs','scripts/certify-cc-pair-data.mjs','static/model/config.json',...['vector_fallback','words_file','hub_file'].map(k=>'static/model/'+config[k])];
const bindings=Object.fromEntries(paths.map(p=>[p,sha(p)]));
for(const [i,h]of holes.entries()){
 const original=hybridCatalogue.holes[h.id];assert(original,'Missing retained certificate '+h.id);
 const s={...pairHybridSettings(h.settings),dogleg_finish_rule:{...original.rule}};
 const base=new Game(model,s.start,s.target,s.threshold,s),resolve=w=>base.e.resolveSpelling?.(w)??w;
 active=[...new Set([resolve(s.start),resolve(s.waypoint.word),resolve(s.target)])].map(w=>[w,column(w)]);
 assert.equal(base.stage,0);assert.equal(base.waypoint_rescue.version,WAYPOINT_RESCUE_GEOMETRY);assert.equal(base.waypoint_rescue.after,0);
 const initialState=JSON.stringify(base.state());
 const beforeAccess=fullGameLegAccess(model,{...s,contact_adjustment:{version:'frequency-phrases-v7',data:'89c366180dd9546f5ca2c612959f15f447b049a3ec4d6e74dd9637fe19b9f5ab',after:0},pair_arrival:{version:'graded-recognised-arrival-v5',data:'89c366180dd9546f5ca2c612959f15f447b049a3ec4d6e74dd9637fe19b9f5ab',allowance:.025,after:0}}),afterAccess=fullGameLegAccess(model,s);
 const newEndpointLegs=afterAccess.legs.filter((l,j)=>l.direct&&!beforeAccess.legs[j].direct).map(l=>({start:l.start,target:l.target,screen:l.screen,event:l.event}));
 if(newEndpointLegs.length)endpointChanges.push({id:h.id,start:s.start,dogleg:s.waypoint.word,flag:s.target,legs:newEndpointLegs});
 let maximum=null,witness=null,arrivals=0,submitted=0,blocked=0,sameLie=0,geometryRejected=0;
 const make=()=>Object.assign(Object.create(Game.prototype),base,{history:[],route:base.route.slice(),automatic_shots:[]});
 for(const word of e.words){
  totalEnumerated++;
  if(isBlockedPlayWord(word)){blocked++;continue;}if(base.sameWord(word,base.start)){sameLie++;continue;}
  const dest=base.waypointDestination(word).destination;
  const possible=dest+1e-7>=base.threshold||!!base.pairArrivalEvidence(word,'dogleg',false);
  // Under fixed-destination-v1, contact rescue cannot move a word across the
  // dogleg boundary. The first three holes also verify every rejection by submit.
  if(!possible&&i>=3){geometryRejected++;continue;}
  const g=make(),event=g.submit(word);submitted++;totalSubmissions++;
  if(!possible){filterCrosschecks++;assert(!event.waypoint_reached,'Geometry rejection omitted an arrival');geometryRejected++;}
  assert(!g.won,'One submitted word bypassed direct-completion guard: '+h.id);
  if(!event.waypoint_reached)continue;
  arrivals++;const qualifying=event.scoring_word??word,flag=g.e.cosine(qualifying,s.target);
  if(maximum===null||flag>maximum){maximum=flag;witness={word,landing:g.leg_start,qualifying_word:qualifying,flag_connection:flag,actual_landing_flag_connection:g.e.cosine(g.leg_start,s.target),contact:event.launch,required:event.required,...(event.pair_arrival?{pair_arrival:event.pair_arrival}:{})};}
 }
 assert.equal(blocked+sameLie+geometryRejected+(submitted-(i<3?geometryRejected:0)),e.words.length,'Vocabulary coverage accounting');
 assert.equal(JSON.stringify(base.state()),initialState,'Certification template was mutated');
 const assigned=hybridThreshold(maximum),saved=original.rule.threshold;
 const row={id:h.id,start:s.start,dogleg:s.waypoint.word,flag:s.target,vocabulary:e.words.length,blocked,same_lie:sameLie,
   geometry_rejections:geometryRejected,submitted_checks:submitted,arrivals,maximum,witness,saved_threshold:saved,new_authoring_threshold:assigned,
   hard_rejection:maximum!==null&&maximum+1e-7>=.50,requires_threshold_increase:assigned>saved+1e-12,
   direct_completion_blocked:true,threshold_preserved:true};
 rows.push(row);if(row.hard_rejection||row.requires_threshold_increase)conflicts.push(row);
 if((i+1)%10===0||i===holes.length-1){fs.writeFileSync(OUT+(archiveOnly?'/certification-archive-progress.json':'/certification-progress.json'),JSON.stringify({completed:rows.length,total:holes.length,elapsed_ms:Date.now()-started,conflicts:conflicts.length},null,2)+'\n');console.log({completed:rows.length,total:holes.length,conflicts:conflicts.length,seconds:Math.round((Date.now()-started)/1000)});}
}
for(const [p,h]of Object.entries(bindings))assert.equal(sha(p),h,'Input changed during certification '+p);
const report={version:'unified-retained-hole-certification-v1',status:conflicts.length||endpointChanges.length?'hole_decisions_required':'passed',scope:archiveOnly?'admin-only-playable-archive':'public',partial:limitIndex>=0,
  bindings,model:config.vector_sha256,holes:holes.length,vocabulary:e.words.length,total_enumerated:totalEnumerated,total_submissions:totalSubmissions,
  geometry_filter_naive_crosschecks:filterCrosschecks,elapsed_ms:Date.now()-started,conflicts,endpoint_changes:endpointChanges,rows,
  method:'Enumerate every vocabulary word per retained public hole. Fixed-destination rejection is exact; first three holes also submit all such rejections. Submit every possible arrival with the authoritative engine. Preserve per-hole thresholds. No player data or hole changes.'};
const name=limitIndex<0?(archiveOnly?'certification-archive.json':'certification.json'):'certification-sample.json';fs.writeFileSync(OUT+'/'+name,JSON.stringify(report,null,2)+'\n');
console.log({status:report.status,holes:rows.length,conflicts:conflicts.length,total_enumerated:totalEnumerated,seconds:Math.round(report.elapsed_ms/1000)});
