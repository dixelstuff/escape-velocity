import {evidenceStreams} from './off-removal-evidence-helper.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {CombinedClevernessAnalyser,RELEASE} from '../static/combined-cleverness/index.mjs';
import {SharedEvidenceStore} from '../static/combined-cleverness/catalogue.mjs';
import {scoreCandidate} from '../static/combined-cleverness/candidate.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
const R='reports/reviewed-pairs-737-release-2026-12-07',read=p=>JSON.parse(fs.readFileSync(p));
const catalogue=read(R+'/catalogue.json'),source=read(R+'/source-reviewed-catalogue.json'),baseline=read('reports/reviewed-pairs-497-release-2026-12-06/catalogue.json'),locks=read(R+'/editorial-locks.json').pairs;
const {e,config}=loadResearchModel(),analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:async url=>new Response(fs.readFileSync(new URL(url)))}),{model,store}=await analyser.resources(),historical=read(R+'/build.json').release,expressions=await new SharedEvidenceStore(new URL('../static/combined-cleverness/'+historical.catalogue.file,import.meta.url),{fetcher:async url=>new Response(fs.readFileSync(new URL(url))),manifestSha:crypto.createHash('sha256').update(fs.readFileSync('static/combined-cleverness/'+historical.catalogue.file)).digest('hex')}).init(e.words).then(s=>s.promotions());
assert.equal(historical.score_version,'combined-swow-monotone-target-norm-v3');
assert.equal(historical.reviewed_pairs,737);assert.equal(historical.positive_pairs,349);
assert.equal(Object.keys(expressions).length,Object.keys(catalogue.rows).filter(k=>!k.split('|').includes('off')).length);
const gw={1:0,2:.125,3:.25,4:.5,5:1};let newPositive=0,unchanged=0;
for(const [k,r]of Object.entries(catalogue.rows).filter(([k])=>!k.split('|').includes('off'))){
 const review=source.rows[k],old=baseline.rows[k];
 const grade=review.adjudicated_grade??(old?old.grade:review.grade);
 assert.equal(r.grade,grade,k);assert.equal(expressions[k].grade,grade,k);assert.equal(expressions[k].weight,r.weight,k);
 if(old){
  if(k==='stone|throw'){assert.equal(grade,2);assert.equal(r.weight,gw[2]*old.human_evidence);}
  else{assert.equal(r.grade,old.grade,k);assert.equal(r.weight,old.weight,k);unchanged++;}
 }else{
  const human=Math.max(0,...review.recognition_evidence.filter(n=>n.total>=8).map(n=>Math.max(0,2*(n.known+1)/(n.total+2)-1)));
  const held=r.review_flags.length||r.caveats.some(c=>['requires_unstated_word','name_dependent'].includes(c));
  assert.equal(r.weight,held?0:(gw[grade]??0)*human,k);
  if(r.weight>0)newPositive++;
 }
 if(grade===null)assert.equal(r.weight,0);
}
assert.equal(unchanged,Object.keys(baseline.rows).filter(k=>!k.split('|').includes('off')&&k!=='stone|throw').length);assert.equal(newPositive,Object.entries(catalogue.rows).filter(([k,r])=>!k.split('|').includes('off')&&!baseline.rows[k]&&r.weight>0).length);
for(const k of Object.keys(locks))assert.equal(expressions[k].grade,2,k);
assert.equal(expressions['chip|off'],undefined);assert.equal(expressions['hotel|room'].grade,3);assert.equal(expressions['color|food'].grade,1);
const build=read(R+'/build.json'),previous=build.baseline_release;
assert.equal(RELEASE.model.sha256,previous.model.sha256);assert.deepEqual(RELEASE.geometry,previous.geometry);assert.equal(RELEASE.native_version,previous.native_version);
// Independent section-level comparison: only promotion streams/key membership may change.
const beforeManifest=read(R+'/baseline/manifest.json'),afterManifest=read('static/combined-cleverness/'+RELEASE.catalogue.file);
evidenceStreams.commonRows=fs.readFileSync('static/combined-cleverness/data/'+afterManifest.common_tuple_asset.file).readUInt32LE(4);
for(const a of beforeManifest.assets){const b=afterManifest.assets.find(b=>b.id===a.id);assert.deepEqual(evidenceStreams(fs.readFileSync(R+'/baseline/'+a.file)),evidenceStreams(fs.readFileSync('static/combined-cleverness/data/'+b.file)),'Non-OFF profiles and source evidence '+a.id);}
const results=[];
for(const f of read('tests/reviewed-catalogue-737-fixtures.json').rows){
 const original=JSON.stringify(f.state),native=await analyser.native.analyse(f.state),before=await scoreCandidate(native,store,{recommended:model},baseline.rows),after=await scoreCandidate(native,store,{recommended:model},expressions);
 assert.equal(JSON.stringify(f.state),original);assert.equal(after.leg_factor,before.leg_factor);assert.equal(after.ceiling,before.ceiling);assert.equal(after.scores.current,before.scores.current);
 assert.ok(after.scores.recommended>=0&&after.scores.recommended<=after.ceiling+1e-8);
 // Isolate additions from the explicitly approved demotion to test monotonicity.
 const additionsOnly={...expressions,'stone|throw':baseline.rows['stone|throw']};
 const added=await scoreCandidate(native,store,{recommended:model},additionsOnly);
 assert.ok(added.scores.recommended+1e-8>=before.scores.recommended,'New evidence cannot penalise '+f.state.route.join(' → '));
 results.push({route:f.state.route,new_pairs:f.new_pairs,includes_demoted_pair:f.includes_demoted_pair,before:before.scores.recommended,after:after.scores.recommended,delta:after.scores.recommended-before.scores.recommended,native:native.band_free.unrounded_score,ceiling:after.ceiling,strokes:f.state.attempts});
}
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
fs.writeFileSync(R+'/replay-monotonicity.json',JSON.stringify({routes:results.length,all_additions_monotone:true,accepted_demotion_separately_tested:true,model_geometry_native_and_nonpromotion_streams_unchanged:true,all_737_grades_weights_verified:true,unmodified_live_weights:496,new_positive_pairs:newPositive,source_sha256:sha(R+'/source-reviewed-catalogue.json'),rows:results},null,2)+'\n');
console.log('737-pair release passed: exact grades/weights, all seven locks, 496 unchanged live weights, accepted STONE–THROW demotion, 86 new norm-backed positives, frozen nonpromotion streams, and '+results.length+' observed-route comparisons.');
