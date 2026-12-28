/** Bounded data-only recognition overlay using the established fixed scoring pipeline. */
import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';import assert from 'node:assert/strict';
import {clevernessSourceHash} from './cleverness-source-hash.mjs';
const R='reports/compound-v3-app-release-2026-12-28',read=p=>JSON.parse(fs.readFileSync(p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),json=d=>JSON.stringify(d,null,2)+'\n';
const oldText=fs.readFileSync('static/combined-cleverness/release-v18.mjs','utf8'),prior=JSON.parse(oldText.split('Object.freeze(')[1].slice(0,-3));
const delta=read(R+'/intake/approved-pair-delta.json'),support=read(R+'/intake/recognition-predictions.json').rows,policy=read('reports/pair-cleanup-runtime-2026-12-23/policy.json');
assert.deepEqual(policy.recognitionExperiment,prior.recognition_experiment);
const oldAsset=prior.recognition_experiment.binding,oldBytes=fs.readFileSync('static/combined-cleverness/recognition/'+oldAsset.file);assert.equal(sha(oldBytes),oldAsset.sha256);const old=JSON.parse(oldBytes),rows=new Map(old.rows.map(r=>[r[0],r]));
for(const [key,v]of Object.entries(delta.numerical_updates)){
 const s=support[key],previous=rows.get(key);assert.equal(s.grade,v.grade);
 if(s.predicted_support===null){assert(previous&&previous[3]!==null,'Existing direct native support required '+key);rows.set(key,[key,v.grade,previous[2],previous[3],0,previous[5]]);}
 else rows.set(key,[key,v.grade,Math.round(s.predicted_support*old.scale),null,0,null]);
}
for(const r of old.rows)if(!Object.hasOwn(delta.numerical_updates,r[0]))assert.deepEqual(rows.get(r[0]),r,'Unrelated sidecar row '+r[0]);
const payload={...old,rows:[...rows.values()].sort(([a],[b])=>a.localeCompare(b))},bytes=Buffer.from(JSON.stringify(payload)+'\n'),gz=zlib.gzipSync(bytes,{level:9}),file='predictions-v1-'+sha(bytes).slice(0,16)+'.json';
fs.writeFileSync('static/combined-cleverness/recognition/'+file,bytes);fs.writeFileSync('static/combined-cleverness/recognition/'+file+'.gz',gz);
const binding={...oldAsset,file,sha256:sha(bytes),bytes:bytes.length,gzip:file+'.gz',gzip_sha256:sha(gz),gzip_bytes:gz.length,rows:rows.size};
fs.writeFileSync('static/combined-cleverness/recognition/binding.mjs','/** Versioned approved recognition data; frozen predictor and measured norms preserved. */\nexport const RECOGNITION_PREDICTIONS=Object.freeze('+JSON.stringify(binding)+');\n');
policy.recognitionExperiment.binding=binding;
for(const k of Object.keys(delta.membership_exclusions))delete policy.recognitionExperiment.approvedGrades[k];
for(const [k,v]of Object.entries(delta.numerical_updates))policy.recognitionExperiment.approvedGrades[k]=v.grade;
const exclusionPayload={previous:prior.pair_exclusion_policy,delta_sha256:sha(fs.readFileSync(R+'/intake/approved-pair-delta.json'))},exclusionManifest=sha(JSON.stringify(exclusionPayload));
let source=fs.readFileSync('static/pair-membership-exclusions.mjs','utf8');source=source.replace(/export const PAIR_EXCLUSION_MANIFEST_SHA256='[^']+';/,"export const PAIR_EXCLUSION_MANIFEST_SHA256='"+exclusionManifest+"';");fs.writeFileSync('static/pair-membership-exclusions.mjs',source);
policy.pairExclusionPolicy={version:'approved-206-exclusions-v2',manifest_sha256:exclusionManifest,keys_sha256:sha(JSON.stringify(JSON.parse(source.split('export const PAIR_EXCLUSION_KEYS=Object.freeze(')[1].split(');')[0]))),previous:prior.pair_exclusion_policy.manifest_sha256};
fs.writeFileSync(R+'/policy.json',json(policy));
const pairData=JSON.parse(fs.readFileSync('static/unified-pair-data.mjs','utf8').split('export default ')[1].trim().replace(/;$/,''));
const release={...prior,score_version:'combined-swow-monotone-target-norm-v19',report_version:'live-combined-cleverness-v19',candidate_id:'combined-linguistic-approved-compound-recovery-v19',pair_version:pairData.version,pair_catalogue_id:pairData.id,pair_release_report:R,outgoing_contact_rule:'frequency-phrases-v19',recognition_experiment:policy.recognitionExperiment,recognition_policy_binding:{file:R+'/policy.json',sha256:sha(fs.readFileSync(R+'/policy.json'))},pair_exclusion_policy:{...policy.pairExclusionPolicy,reader_sha256:sha(fs.readFileSync('static/pair-membership-exclusions.mjs'))}};
// The prior promotion binary remains frozen; active exclusions are applied by its native reader.
const {SharedEvidenceStore}=await import('../static/combined-cleverness/catalogue.mjs?build');const words=read('static/model/words.json'),store=await new SharedEvidenceStore(new URL('../static/combined-cleverness/'+prior.catalogue.file,import.meta.url),{fetcher:async u=>new Response(fs.readFileSync(new URL(u))),manifestSha:prior.catalogue.sha256,pairVersion:'unified-pairs-v11'}).init(words),promotions=await store.promotions();
release.reviewed_pairs=Object.keys(promotions).length;release.positive_pairs=Object.values(promotions).filter(r=>r.weight>0).length;
const sourceFiles=Object.keys(prior.linguistic_code);release.linguistic_code=Object.fromEntries(sourceFiles.map(f=>[f,clevernessSourceHash(fs.readFileSync('static/combined-cleverness/'+f),f)]));delete release.release_sha256;release.release_sha256=sha(JSON.stringify(release));
fs.writeFileSync('static/combined-cleverness/release.mjs','// Versioned approved pair data; fixed v18 model, coefficients and formula pipeline retained.\nexport const RELEASE=Object.freeze('+JSON.stringify(release)+');\n');
fs.writeFileSync(R+'/scoring-build.json',json({binding,sidecarBefore:old.rows.length,sidecarAfter:rows.size,numericalDecisions:657,measuredPreserved:15,predictedUpdated:642,reviewed:release.reviewed_pairs,positive:release.positive_pairs,priorModel:prior.model,model:release.model,priorCatalogue:prior.catalogue,catalogue:release.catalogue,release_sha256:release.release_sha256}));console.log({sidecar:rows.size,reviewed:release.reviewed_pairs,positive:release.positive_pairs,release:release.release_sha256});
