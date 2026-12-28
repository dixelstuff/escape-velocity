/** Bounded data-only recognition overlay using the established fixed scoring pipeline. */
import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';import assert from 'node:assert/strict';
import {clevernessSourceHash} from './cleverness-source-hash.mjs';
const checking=process.argv.includes('--check');
const emit=(p,b)=>{if(!checking)return fs.writeFileSync(p,b);const actual=fs.readFileSync(p),expected=Buffer.from(b);assert(actual.equals(expected),'Stale generated artifact '+p+'; actual SHA256 '+crypto.createHash('sha256').update(actual).digest('hex')+'; expected SHA256 '+crypto.createHash('sha256').update(expected).digest('hex'));};
const R='reports/nr05-app-release-2026-12-28',read=p=>JSON.parse(fs.readFileSync(p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),json=d=>JSON.stringify(d,null,2)+'\n';
const oldText=fs.readFileSync('static/combined-cleverness/release-v19.mjs','utf8'),prior=JSON.parse(oldText.split('Object.freeze(')[1].slice(0,-3));
const delta=read(R+'/intake/approved-pair-delta.json'),support=read(R+'/intake/recognition-support.json').rows,policy=read('reports/compound-v3-app-release-2026-12-28/policy.json');
assert.deepEqual(policy.recognitionExperiment,prior.recognition_experiment);
const oldAsset=prior.recognition_experiment.binding,oldBytes=fs.readFileSync('static/combined-cleverness/recognition/'+oldAsset.file);assert.equal(sha(oldBytes),oldAsset.sha256);const old=JSON.parse(oldBytes),rows=new Map(old.rows.map(r=>[r[0],r]));
for(const [key,v]of Object.entries(delta.numerical_updates)){
 const s=support[key],previous=rows.get(key);assert.equal(s.grade,v.grade);
 if(s.predicted_support===null){assert(previous&&previous[3]!==null,'Existing direct native support required '+key);rows.set(key,[key,v.grade,previous[2],previous[3],0,previous[5]]);}
 else rows.set(key,[key,v.grade,Math.round(s.predicted_support*old.scale),null,0,null]);
}
for(const r of old.rows)if(!Object.hasOwn(delta.numerical_updates,r[0]))assert.deepEqual(rows.get(r[0]),r,'Unrelated sidecar row '+r[0]);
const pairOrder=([a],[b])=>{const[x,y]=a.split('|'),[u,v]=b.split('|');return x<u?-1:x>u?1:y<v?-1:y>v?1:0;};
const payload={...old,rows:[...rows.values()].sort(pairOrder)},bytes=Buffer.from(JSON.stringify(payload)+'\n'),file='predictions-v1-'+sha(bytes).slice(0,16)+'.json';
// Gzip encodings are not canonical across zlib versions. Check the exact frozen
// compressed bytes through the binding and their decoded content; never recompress.
const gz=checking?fs.readFileSync('static/combined-cleverness/recognition/'+file+'.gz'):zlib.gzipSync(bytes,{level:9});
assert(zlib.gunzipSync(gz).equals(bytes),'Frozen recognition gzip does not decode to the approved raw data');
emit('static/combined-cleverness/recognition/'+file,bytes);emit('static/combined-cleverness/recognition/'+file+'.gz',gz);
const binding={...oldAsset,file,sha256:sha(bytes),bytes:bytes.length,gzip:file+'.gz',gzip_sha256:sha(gz),gzip_bytes:gz.length,rows:rows.size};
emit('static/combined-cleverness/recognition/binding.mjs','/** Versioned approved recognition data; frozen predictor and measured norms preserved. */\nexport const RECOGNITION_PREDICTIONS=Object.freeze('+JSON.stringify(binding)+');\n');
policy.recognitionExperiment.binding=binding;
for(const k of Object.keys(delta.membership_exclusions))delete policy.recognitionExperiment.approvedGrades[k];
for(const [k,v]of Object.entries(delta.numerical_updates))policy.recognitionExperiment.approvedGrades[k]=v.grade;
emit(R+'/policy.json',json(policy));
const pairData=JSON.parse(fs.readFileSync('static/unified-pair-data.mjs','utf8').split('export default ')[1].trim().replace(/;$/,''));
const release={...prior,score_version:'combined-swow-monotone-target-norm-v20',report_version:'live-combined-cleverness-v20',candidate_id:'combined-linguistic-approved-nr05-v20',pair_version:pairData.version,pair_catalogue_id:pairData.id,pair_release_report:R,outgoing_contact_rule:'frequency-phrases-v21',recognition_experiment:policy.recognitionExperiment,recognition_policy_binding:{file:R+'/policy.json',sha256:sha(fs.readFileSync(R+'/policy.json'))},pair_exclusion_policy:{...policy.pairExclusionPolicy,reader_sha256:sha(fs.readFileSync('static/pair-membership-exclusions.mjs'))}};
// The prior promotion binary remains frozen; active exclusions are applied by its native reader.
const {SharedEvidenceStore}=await import('../static/combined-cleverness/catalogue.mjs?build');const words=read('static/model/words.json'),store=await new SharedEvidenceStore(new URL('../static/combined-cleverness/'+prior.catalogue.file,import.meta.url),{fetcher:async u=>new Response(fs.readFileSync(new URL(u))),manifestSha:prior.catalogue.sha256,pairVersion:'unified-pairs-v12'}).init(words),promotions=await store.promotions();
release.reviewed_pairs=Object.keys(promotions).length;release.positive_pairs=Object.values(promotions).filter(r=>r.weight>0).length;
const sourceFiles=Object.keys(prior.linguistic_code);release.linguistic_code=Object.fromEntries(sourceFiles.map(f=>[f,clevernessSourceHash(fs.readFileSync('static/combined-cleverness/'+f),f)]));delete release.release_sha256;release.release_sha256=sha(JSON.stringify(release));
emit('static/combined-cleverness/release.mjs','// Versioned approved pair data; fixed model, coefficients and formula pipeline retained.\nexport const RELEASE=Object.freeze('+JSON.stringify(release)+');\n');
emit(R+'/scoring-build.json',json({binding,sidecarBefore:old.rows.length,sidecarAfter:rows.size,numericalDecisions:15,measuredPreserved:3,predictedUpdated:12,reviewed:release.reviewed_pairs,positive:release.positive_pairs,priorModel:prior.model,model:release.model,priorCatalogue:prior.catalogue,catalogue:release.catalogue,release_sha256:release.release_sha256}));console.log({sidecar:rows.size,reviewed:release.reviewed_pairs,positive:release.positive_pairs,release:release.release_sha256});
