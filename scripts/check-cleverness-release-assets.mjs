import {RELEASE as FROZEN_V17} from '../static/combined-cleverness/release-v17.mjs';
import {SharedEvidenceStore} from '../static/combined-cleverness/catalogue.mjs';
import {PAIR_EXCLUSION_KEYS,PAIR_EXCLUSION_MANIFEST_SHA256} from '../static/pair-membership-exclusions.mjs';
/** Public release gate: complete asset integrity and frozen model bindings; no private research files needed. */
import {clevernessSourceHash} from './cleverness-source-hash.mjs';
import fs from 'node:fs';import zlib from 'node:zlib';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {RECOGNITION_PREDICTIONS,loadRecognitionPredictions} from '../static/combined-cleverness/recognition/catalogue.mjs';
import {fileURLToPath} from 'node:url';
import {RELEASE} from '../static/combined-cleverness/release.mjs';
const base='static/combined-cleverness/',sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function bound(binding){const bytes=fs.readFileSync(base+binding.file);assert.equal(sha(bytes),binding.sha256,binding.file);return JSON.parse(bytes);}
if(['combined-swow-monotone-target-norm-v13','combined-swow-monotone-target-norm-v14','combined-swow-monotone-target-norm-v15','combined-swow-monotone-target-norm-v16','combined-swow-monotone-target-norm-v17','combined-swow-monotone-target-norm-v18','combined-swow-monotone-target-norm-v19','combined-swow-monotone-target-norm-v20','combined-swow-monotone-target-norm-v21'].includes(RELEASE.score_version)){
 assert.equal(RELEASE.swow_singleton_presence,0.5);
 assert.equal(RELEASE.outgoing_contact_rule,RELEASE.pair_version==='unified-pairs-v12'?(RELEASE.outgoing_support_policy?.version==='smooth-distance-played-hub-v2'?'frequency-phrases-v22':'frequency-phrases-v21'):RELEASE.pair_version==='unified-pairs-v11'?'frequency-phrases-v19':RELEASE.pair_version==='unified-pairs-v10'?'frequency-phrases-v17':RELEASE.pair_version==='unified-pairs-v9'?'frequency-phrases-v14':'frequency-phrases-v12');
}
if(['combined-swow-monotone-target-norm-v14','combined-swow-monotone-target-norm-v15','combined-swow-monotone-target-norm-v16','combined-swow-monotone-target-norm-v17','combined-swow-monotone-target-norm-v18','combined-swow-monotone-target-norm-v19','combined-swow-monotone-target-norm-v20','combined-swow-monotone-target-norm-v21'].includes(RELEASE.score_version)){
 assert.deepEqual(RELEASE.route_reuse_policy,{cross_leg_repeat_points:4,named_dogleg_second_leg_points:4,cross_leg_repeat_taper:{start_score:75,end_score:95,max_points:10}});
 assert(RELEASE.linguistic_code['route-reuse.mjs']);
}
if(['combined-swow-monotone-target-norm-v15','combined-swow-monotone-target-norm-v16','combined-swow-monotone-target-norm-v17','combined-swow-monotone-target-norm-v18','combined-swow-monotone-target-norm-v19','combined-swow-monotone-target-norm-v20','combined-swow-monotone-target-norm-v21'].includes(RELEASE.score_version)){
 assert.deepEqual(RELEASE.common_pivot_policy,{score_floor:90,hub_start:.9,hub_full:.975,contrast_full:.15,share:.75});
 assert(RELEASE.linguistic_code['common-pivot.mjs']);
}
const m=bound(RELEASE.catalogue),model=bound(RELEASE.model),config=JSON.parse(fs.readFileSync('static/model/config.json')),words=JSON.parse(fs.readFileSync('static/model/'+config.words_file));
if(RELEASE.linguistic_policy){
 assert.deepEqual(RELEASE.linguistic_policy,{version:'watched-generic-target-soft6-v2',generic_max:.08,target_soft_max:6});
 assert.ok(RELEASE.linguistic_code&&Object.keys(RELEASE.linguistic_code).length>=7);
 for(const[file,digest]of Object.entries(RELEASE.linguistic_code))assert.equal(clevernessSourceHash(fs.readFileSync(base+file),file),digest,'Linguistic source binding '+file);
 const unsigned={...RELEASE};delete unsigned.release_sha256;assert.equal(sha(JSON.stringify(unsigned)),RELEASE.release_sha256,'Exact release identity');
}
assert.equal(m.model_sha256,config.vector_sha256);assert.equal(m.words_sha256,sha(Buffer.from(JSON.stringify(words))));assert.equal(m.vocabulary,words.length);assert.equal(m.version,'shared-word-evidence-v1');assert.equal(m.research_only,false);assert.equal(m.publication_basis.kind,'user-confirmed-permission');assert.equal(m.gameplay_asset,undefined,'Do not ship a duplicate frequency/contact view');assert.equal(model.feature_names.length,69);assert.equal(model.score_parameterisation,'interval-midpoint-v1');
for(const name of model.monotone_features)assert.ok(model.coefficients[model.feature_names.indexOf(name)]>=0);
let assets=0,compressed=0;function check(a,folder=''){
 const raw=fs.readFileSync(base+folder+a.file),gz=fs.readFileSync(base+folder+a.gzip);assert.equal(raw.length,a.bytes);assert.equal(gz.length,a.gzip_bytes);assert.equal(sha(raw),a.sha256,a.file);if(a.gzip_sha256)assert.equal(sha(gz),a.gzip_sha256);assert.deepEqual(zlib.gunzipSync(gz),raw);assets++;compressed+=gz.length;
}
for(const a of [m.common_tuple_asset,m.promotion_asset,...m.assets])check(a,'data/');
const promotion=fs.readFileSync(base+'data/'+m.promotion_asset.file),n=promotion.readUInt32LE(4);const cleanup=['unified-pairs-v10','unified-pairs-v11','unified-pairs-v12'].includes(RELEASE.pair_version),rawRelease=cleanup?FROZEN_V17:RELEASE;assert.equal(n,rawRelease.reviewed_pairs);let positive=0;for(let i=0;i<n;i++){const at=8+13*i;assert.ok(promotion[at+4]>=0&&promotion[at+4]<=5);const w=promotion.readDoubleLE(at+5);assert.ok(w>=0&&w<=1);if(promotion[at+4]===0)assert.equal(w,0);positive+=w>0;}assert.equal(positive,rawRelease.positive_pairs);
if(cleanup){
 assert.equal(PAIR_EXCLUSION_KEYS.length,['unified-pairs-v11','unified-pairs-v12'].includes(RELEASE.pair_version)?206:146);assert.equal(RELEASE.pair_exclusion_policy.manifest_sha256,PAIR_EXCLUSION_MANIFEST_SHA256);assert.equal(sha(fs.readFileSync('static/pair-membership-exclusions.mjs')),RELEASE.pair_exclusion_policy.reader_sha256);
 const store=await new SharedEvidenceStore(new URL('../static/combined-cleverness/'+RELEASE.catalogue.file,import.meta.url),{fetcher:async url=>new Response(fs.readFileSync(fileURLToPath(url))),manifestSha:RELEASE.catalogue.sha256,pairVersion:RELEASE.pair_version}).init(words),effective=await store.promotions(),excluded=new Set(PAIR_EXCLUSION_KEYS);
 assert.equal(Object.keys(effective).length,RELEASE.reviewed_pairs);assert.equal(Object.values(effective).filter(r=>r.weight>0).length,RELEASE.positive_pairs);
 for(let i=0;i<n;i++){const at=8+13*i,key=promotion.readUInt32LE(at),pair=[words[Math.floor(key/m.vocabulary)],words[key%m.vocabulary]].sort().join('|');assert.deepEqual(effective[pair],excluded.has(pair)?undefined:{grade:promotion[at+4]||null,weight:promotion.readDoubleLE(at+5)},pair);}
}
for(const binding of Object.values(RELEASE.geometry)){const geometry=bound(binding);assert.equal(geometry.model_sha,binding.model_sha);assert.equal(geometry.word_order_sha256,sha(Buffer.from(words.slice(0,geometry.vocabulary).join('\0'))));for(const a of geometry.files)check(a,'geometry/');}
if(['combined-swow-monotone-target-norm-v16','combined-swow-monotone-target-norm-v17','combined-swow-monotone-target-norm-v18'].includes(RELEASE.score_version)){
 const policy=RELEASE.recognition_experiment;
 assert.equal(RELEASE.removable_ceiling,90);
 assert.equal(policy.predictedShare,.5);
 assert.deepEqual(policy.binding,RECOGNITION_PREDICTIONS);
 const policyBytes=fs.readFileSync(RELEASE.recognition_policy_binding.file);
 assert.equal(sha(policyBytes),RELEASE.recognition_policy_binding.sha256);
 assert.deepEqual(policy,JSON.parse(policyBytes).recognitionExperiment);
 for(const name of ['removable-ceiling.mjs','recognition/binding.mjs','recognition/catalogue.mjs','recognition/scoring.mjs'])assert(RELEASE.linguistic_code[name]);
 check(policy.binding,'recognition/');
 const evidence=await loadRecognitionPredictions({binding:policy.binding,pairVersion:'unified-pairs-v9',fetcher:async url=>new Response(fs.readFileSync(fileURLToPath(url)))});
 assert.deepEqual(evidence.lookup('mating','call'),{grade:5,predictedSupport:.733537,measuredSupport:null,editorialFlag:false,variantEvidence:null});
 assert.equal(evidence.lookup('cut','sugar'),null);
 const intake=JSON.parse(fs.readFileSync('reports/cleverness-v16-combined-2026-12-20/pair-intake.json'));
 if(RELEASE.score_version==='combined-swow-monotone-target-norm-v16')assert.deepEqual(intake.asset,policy.binding);
 else{
  const external=JSON.parse(fs.readFileSync('reports/approved-external-pairs-release-2026-12-21/intake.json'));
  assert.deepEqual(external.asset,policy.binding);
  for(const {pair,after} of external.delta){
   const row=evidence.lookup(...pair.split('|'));
   assert.equal(row.grade,after[1],pair);
   assert.equal(row.predictedSupport,after[2]===null?null:after[2]/1e6,pair);
   assert.equal(row.measuredSupport,after[3]===null?null:after[3]/1e6,pair);
   assert.equal(row.editorialFlag,false,pair);
  }
  for(const key of external.exclusionsAlreadyAbsent)assert.equal(evidence.lookup(...key.split('|')),null,key);
 }
 for(const [key,grade] of Object.entries(intake.overlayGrades)){
  const [left,right]=key.split('|'),row=evidence.lookup(left,right);
  assert.equal(row,evidence.lookup(right,left));
  assert.equal(row.grade,grade,key);
  assert.equal(row.editorialFlag,false,key);
 }
 if(RELEASE.pair_version==='unified-pairs-v10'){
  const active=await loadRecognitionPredictions({binding:policy.binding,pairVersion:RELEASE.pair_version,fetcher:async url=>new Response(fs.readFileSync(fileURLToPath(url)))}),excluded=new Set(PAIR_EXCLUSION_KEYS),raw=JSON.parse(fs.readFileSync(base+'recognition/'+policy.binding.file));let retained=0;
  assert.equal(evidence.size,policy.binding.rows);
  for(const [key]of raw.rows){const pair=key.split('|'),expected=excluded.has(key)?null:evidence.lookup(...pair);assert.deepEqual(active.lookup(...pair),expected,key);assert.deepEqual(active.lookup(...pair.reverse()),expected,key+' reverse');retained+=expected!==null;}
  assert.equal(active.size,retained);assert.equal(active.sourceSize,policy.binding.rows);
 }
 for(const key of intake.measured_only){
  const row=evidence.lookup(...key.split('|'));
  assert.equal(row.predictedSupport,null,key);
  assert.notEqual(row.measuredSupport,null,key);
 }

}
console.log(`Combined Cleverness asset gate passed: ${assets} losslessly packed assets; ${compressed} gzip bytes across both geometry models and the full lazy evidence pack; ${n} raw reviewed / ${positive} raw promoted pairs; ${RELEASE.reviewed_pairs} effective reviewed / ${RELEASE.positive_pairs} effective promoted; all vocabulary, model and hash bindings exact.`);

if(RELEASE.pair_version==='unified-pairs-v11'){
 const prior=(await import('../static/combined-cleverness/release-v18.mjs')).RELEASE;assert.deepEqual(RELEASE.model,prior.model);assert.deepEqual(RELEASE.geometry,prior.geometry);assert.deepEqual(RELEASE.linguistic_policy,prior.linguistic_policy);assert.equal(RELEASE.removable_ceiling,90);assert.equal(RELEASE.recognition_experiment.predictedShare,.5);assert.equal(RELEASE.recognition_experiment.variantShare,prior.recognition_experiment.variantShare);assert.deepEqual(RELEASE.recognition_experiment.binding,RECOGNITION_PREDICTIONS);check(RELEASE.recognition_experiment.binding,'recognition/');for(const [name,hash]of Object.entries(prior.linguistic_code))if(name!=='recognition/binding.mjs')assert.equal(RELEASE.linguistic_code[name],hash,'Frozen formula code '+name);
}

if(RELEASE.pair_version==='unified-pairs-v12'&&!RELEASE.app_word_removal){const prior=(await import('../static/combined-cleverness/release-v19.mjs')).RELEASE;assert.deepEqual(RELEASE.model,prior.model);assert.deepEqual(RELEASE.geometry,prior.geometry);assert.equal(RELEASE.recognition_experiment.predictedShare,.5);assert.deepEqual(RELEASE.recognition_experiment.binding,RECOGNITION_PREDICTIONS);check(RELEASE.recognition_experiment.binding,'recognition/');for(const[name,hash]of Object.entries(prior.linguistic_code))if(name!=='recognition/binding.mjs')assert.equal(RELEASE.linguistic_code[name],hash,'Frozen formula code '+name);}

if(RELEASE.outgoing_support_policy&&!RELEASE.app_word_removal){const before=(await import('../static/combined-cleverness/release-v20.mjs')).RELEASE;for(const k of ['score_version','report_version','model','geometry','catalogue','linguistic_code','recognition_experiment','pair_version','pair_catalogue_id','linguistic_policy','route_reuse_policy','common_pivot_policy','removable_ceiling','swow_singleton_presence'])assert.deepEqual(RELEASE[k],before[k],'Fixed scorer20 '+k);assert.equal(RELEASE.outgoing_contact_rule,'frequency-phrases-v22');assert.equal(RELEASE.outgoing_support_policy.base_cut,.6127450980392157);assert.equal(RELEASE.outgoing_support_policy.hub_cut,.1);assert.equal(RELEASE.outgoing_support_policy.curve_sha256,sha(fs.readFileSync('static/outgoing-support-curve.mjs')));}
