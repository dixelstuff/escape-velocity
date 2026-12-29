/** Bind the reviewed linguistic policy and exact production code to its release. */
import {RECOGNITION_PREDICTIONS} from '../static/combined-cleverness/recognition/binding.mjs';
import {RELEASE as V15} from '../static/combined-cleverness/release-v15.mjs';
import {clevernessSourceHash,authoringSourceBytes} from './cleverness-source-hash.mjs';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const base='static/combined-cleverness/',file=base+'release.mjs',text=fs.readFileSync(file,'utf8'),release=JSON.parse(text.slice(text.indexOf('Object.freeze(')+14,text.lastIndexOf(');'))),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
if(release.app_word_removal?.version==='off-removed-v1'){await import('./bind-off-removal-release.mjs');process.exit(0);}
if(release.outgoing_support_policy?.version==='smooth-distance-played-hub-v2'){await import('./bind-stronger-outgoing-release.mjs');process.exit(0);}
if(release.score_version==='combined-swow-monotone-target-norm-v20'){await import('./build-nr05-scoring.mjs');process.exit(0);}
const pairText=fs.readFileSync('static/unified-pair-data.mjs','utf8'),pairs=JSON.parse(pairText.slice(pairText.indexOf('export default ')+15).trim().replace(/;$/,''));
assert.equal(pairs.id,release.pair_catalogue_id,'Pair data and release must be combined before binding scorer');
const sourceFiles=['catalogue.mjs','index.mjs','candidate.mjs','hooks.mjs','generic-word-policy.mjs','target-moment.mjs','bounded-head.mjs','linguistic-plans.mjs'];
function visit(folder){for(const entry of fs.readdirSync(base+folder,{withFileTypes:true})){const name=path.posix.join(folder,entry.name);if(entry.isDirectory())visit(name);else if(name.endsWith('.mjs'))sourceFiles.push(name);}}
if(release.route_reuse_policy){
 assert.deepEqual(release.route_reuse_policy,{cross_leg_repeat_points:4,named_dogleg_second_leg_points:4,cross_leg_repeat_taper:{start_score:75,end_score:95,max_points:10}});
 sourceFiles.push('route-reuse.mjs');
}
if(release.common_pivot_policy){
 assert(release.route_reuse_policy,'The common-pivot release also carries the approved route reuse treatment');
 assert.deepEqual(release.common_pivot_policy,{score_floor:90,hub_start:.9,hub_full:.975,contrast_full:.15,share:.75});
 sourceFiles.push('common-pivot.mjs');
}
const compoundRelease=release.score_version==='combined-swow-monotone-target-norm-v19';
if(compoundRelease){
 release.reader_compatibility={version:'spelling-bound-hold-reader-v1',engine_sha256:sha(authoringSourceBytes(fs.readFileSync('static/engine.mjs'),'@engine')),spelling_sha256:sha(fs.readFileSync('static/spelling-equivalence.mjs'))};
 const p='reports/compound-v3-app-release-2026-12-28/policy.json',bytes=fs.readFileSync(p),policy=JSON.parse(bytes),prior=(await import('../static/combined-cleverness/release-v18.mjs')).RELEASE;
 assert.deepEqual(policy.recognitionExperiment.binding,RECOGNITION_PREDICTIONS);assert.equal(policy.removableCeiling,90);assert.equal(policy.recognitionExperiment.predictedShare,.5);assert.equal(policy.recognitionExperiment.variantShare,prior.recognition_experiment.variantShare);assert.equal(policy.recognitionExperiment.approvalHash,prior.recognition_experiment.approvalHash);
 const delta=JSON.parse(fs.readFileSync('reports/compound-v3-app-release-2026-12-28/intake/approved-pair-delta.json')),expected={...prior.recognition_experiment.approvedGrades};for(const k of Object.keys(delta.membership_exclusions))delete expected[k];for(const[k,v]of Object.entries(delta.numerical_updates))expected[k]=v.grade;assert.deepEqual(policy.recognitionExperiment.approvedGrades,expected);
 release.recognition_experiment=policy.recognitionExperiment;release.recognition_policy_binding={file:p,sha256:sha(bytes)};release.pair_exclusion_policy={...policy.pairExclusionPolicy,reader_sha256:sha(fs.readFileSync('static/pair-membership-exclusions.mjs'))};sourceFiles.push('removable-ceiling.mjs');visit('recognition');
}
const cleanupRelease=release.score_version==='combined-swow-monotone-target-norm-v18';
const externalPairRelease=release.score_version==='combined-swow-monotone-target-norm-v17';
const recognitionRelease=cleanupRelease||externalPairRelease||release.score_version==='combined-swow-monotone-target-norm-v16';
if(recognitionRelease){
 const priorPolicyFile='reports/cleverness-v16-combined-2026-12-20/policy.json';
 const policyFile=cleanupRelease?'reports/pair-cleanup-runtime-2026-12-23/policy.json':externalPairRelease?'reports/approved-external-pairs-release-2026-12-21/policy.json':priorPolicyFile;
 const intake=JSON.parse(fs.readFileSync('reports/cleverness-v16-combined-2026-12-20/pair-intake.json'));
 const pinnedBytes=fs.readFileSync('reports/recognition-scoring-integration-2026-12-20/policy-50.json');
 assert.equal(sha(pinnedBytes),intake.pinned_pr02_sha256);
 const pinned=JSON.parse(pinnedBytes);
 const bytes=fs.readFileSync(policyFile),policy=JSON.parse(bytes);
 assert.equal(policy.publishedScorerRelease,V15.release_sha256);
 assert.equal(policy.removableCeiling,90);
 assert.deepEqual(policy.recognitionExperiment.binding,RECOGNITION_PREDICTIONS);
 assert.equal(policy.recognitionExperiment.predictedShare,.5);
 const priors=pinned.recognitionExperiment.approvedGrades,overlay=intake.overlayGrades;
 assert.equal(Object.keys(priors).length,37);
 assert.equal(Object.keys(overlay).length,660);
 assert(Object.keys(overlay).every(key=>!Object.hasOwn(priors,key)));
 const previous={...priors,...overlay};
 if(externalPairRelease||cleanupRelease){
  const external=JSON.parse(fs.readFileSync('reports/approved-external-pairs-release-2026-12-21/intake.json'));
  const priorBytes=fs.readFileSync(priorPolicyFile);
  assert.equal(sha(priorBytes),external.priorPolicySha256);
  assert.deepEqual(JSON.parse(priorBytes).recognitionExperiment.approvedGrades,previous);
  assert.equal(Object.keys(external.effectiveOverlay).length,236);
  assert(Object.keys(external.effectiveOverlay).every(key=>!Object.hasOwn(previous,key)));
  const approved={...previous,...external.effectiveOverlay};
  if(cleanupRelease){
   const removal=JSON.parse(fs.readFileSync('reports/pair-cleanup-runtime-2026-12-23/approved-removals.json'));
   assert.equal(removal.keys.length,146);
   assert.equal(policy.pairExclusionPolicy.manifest_sha256,removal.manifest_sha256);
   for(const key of removal.keys)delete approved[key];
   release.pair_exclusion_policy={...policy.pairExclusionPolicy,reader_sha256:sha(fs.readFileSync('static/pair-membership-exclusions.mjs'))};
  }
  assert.deepEqual(policy.recognitionExperiment.approvedGrades,approved);
  assert.deepEqual(policy.recognitionExperiment.binding,external.asset);
 }else{
  assert.deepEqual(policy.recognitionExperiment.approvedGrades,previous);
  assert.deepEqual(policy.recognitionExperiment.binding,intake.asset);
 }
 assert.equal(policy.recognitionExperiment.variantShare,pinned.recognitionExperiment.variantShare);
 assert.equal(policy.recognitionExperiment.approvalHash,pinned.recognitionExperiment.approvalHash);
 assert.equal(overlay['fill|glass'],2);
 assert.equal(overlay['delay|fill'],1);
 assert.equal(policy.recognitionExperiment.approvedGrades['call|mating'],5);
 assert.equal(policy.recognitionExperiment.approvedGrades['cut|sugar'],undefined);
 release.removable_ceiling=policy.removableCeiling;
 release.recognition_experiment=policy.recognitionExperiment;
 release.recognition_policy_binding={file:policyFile,sha256:sha(bytes)};
 sourceFiles.push('removable-ceiling.mjs');
 visit('recognition');
}
visit('scorer');sourceFiles.sort();
const singletonRelease=release.swow_singleton_presence!==undefined;
if(singletonRelease)assert.equal(release.swow_singleton_presence,0.5,'Expected the reviewed SWOW singleton weight');
Object.assign(release,{candidate_id:compoundRelease?'combined-linguistic-approved-compound-recovery-v19':cleanupRelease?'combined-linguistic-approved146-pair-cleanup-v18':externalPairRelease?'combined-linguistic-v16-approved-external-pairs-v17':recognitionRelease?'combined-linguistic-predicted-recognition50-removable90-v16':release.common_pivot_policy?'combined-linguistic-common-pivot-route-reuse-v15':release.route_reuse_policy?'combined-linguistic-route-reuse-taper-v14':singletonRelease?'combined-linguistic-swow-singleton50-v1':'combined-linguistic-watched28-nr02-v1',pair_version:pairs.version,
 linguistic_policy:{version:'watched-generic-target-soft6-v2',generic_max:.08,target_soft_max:6},
 linguistic_code:Object.fromEntries(sourceFiles.map(f=>[f,clevernessSourceHash(fs.readFileSync(base+f),f)]))});
delete release.release_sha256;release.release_sha256=sha(JSON.stringify(release));
const output='// Generated by scripts/build-linguistic-cleverness-release.mjs; native model and saved mechanics remain frozen.\nexport const RELEASE=Object.freeze('+JSON.stringify(release)+');\n';
if(process.argv.includes('--check'))assert.equal(text,output,'Linguistic release metadata/code binding is stale');else{
 fs.writeFileSync(file,output);
 const buildFile=release.pair_release_report+'/build.json';
 if(fs.existsSync(buildFile)){
  const build=JSON.parse(fs.readFileSync(buildFile));
  // A scoring-only release must leave the preceding pair-data receipt intact.
  if(!singletonRelease||build.release?.score_version===release.score_version){
   build.release=release;
   fs.writeFileSync(buildFile,JSON.stringify(build,null,2)+'\n');
  }
 }
}
console.log('Linguistic release',process.argv.includes('--check')?'checked':'bound',release.score_version,release.release_sha256);
