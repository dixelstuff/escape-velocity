/** Public gate for the reviewed scorer and exact prepared 14-identity pair bundle. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {RELEASE} from '../static/combined-cleverness/release.mjs';
import {RELEASE as V9} from '../static/combined-cleverness/release-v9.mjs';
import {UNIFIED_PAIR_ID,UNIFIED_PAIR_VERSION,unifiedPair} from '../static/unified-pairs.mjs';
import entry from '../static/dogleg-entry-data.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';import {certifiedCollection} from '../static/hybrid-arrival-collection.mjs';
const R=RELEASE.pair_release_report,read=p=>JSON.parse(fs.readFileSync(p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),fileSha=p=>sha(fs.readFileSync(p));
assert.equal(RELEASE.score_version,'combined-swow-monotone-target-norm-v10');assert.equal(UNIFIED_PAIR_VERSION,'unified-pairs-v6');assert.equal(UNIFIED_PAIR_ID,RELEASE.pair_catalogue_id);assert.equal(RELEASE.pair_version,UNIFIED_PAIR_VERSION);
assert.deepEqual(RELEASE.model,V9.model);assert.deepEqual(RELEASE.geometry,V9.geometry);assert.equal(RELEASE.native_version,V9.native_version);assert.deepEqual(RELEASE.linguistic_policy,{version:'watched-generic-target-soft6-v1',generic_max:.08,target_soft_max:6});
const build=read(R+'/build.json');assert.deepEqual(build.release,RELEASE);assert.equal(build.data_module_sha256,fileSha('static/unified-pair-data.mjs'));assert.equal(build.scoring_catalogue_sha256,fileSha(R+'/catalogue.json'));assert.equal(build.source_bindings_sha256,fileSha(R+'/source-bindings.json'));
for(const[p,h]of Object.entries(read(R+'/source-bindings.json')))assert.equal(fileSha(p),h,'Prepared pair source changed');
const words=read('static/model/'+read('static/model/config.json').words_file),index=new Map(words.map((w,i)=>[w,i])),decisions=read(R+'/prepared-pairs/whitelist.json').decisions,catalogue=read(R+'/catalogue.json').rows;
assert.equal(Object.keys(decisions).length,14);let added=0,removed=0;
for(const[key,decision]of Object.entries(decisions)){const pair=unifiedPair(...key.split('|'),index);
 if(decision.action==='remove_membership'){assert.equal(pair,null,key);assert(!catalogue[key]);assert(unifiedPair(...key.split('|'),index,'unified-pairs-v5'),'Historical membership retained');removed++;}
 else{assert.equal(pair.grade,decision.grade,key);assert(pair.basic);assert.equal(pair.high,decision.grade>=4);assert.equal(catalogue[key].weight,0,'No invented new recognition norms');assert.equal(unifiedPair(...key.split('|'),index,'unified-pairs-v5'),null);added++;}
}
assert.equal(added,4);assert.equal(removed,10);assert.equal(build.basic_pairs,50601);assert.equal(build.high_pairs,4865);assert.equal(RELEASE.reviewed_pairs,8730);assert.equal(RELEASE.positive_pairs,6650);assert.equal(entry.source,UNIFIED_PAIR_ID);assert.equal(entry.words.length,66);assert.equal(entry.pairs.length,8150);
const membership=read(R+'/membership.json'),prepared=read(R+'/prepared-pairs/proposed-membership.json');assert.deepEqual(membership.pairs,prepared.pairs);assert.deepEqual(catalogue,read(R+'/prepared-pairs/proposed-catalogue.json').rows);
for(const name of ['certification.json','certification-archive.json']){const c=read(R+'/'+name);assert.equal(c.status,'passed');assert.equal(c.partial,false);assert.equal(c.conflicts.length,0);assert.equal(c.endpoint_changes.length,0);for(const[p,h]of Object.entries(c.bindings))assert.equal(fileSha(p),h,'Stale '+name+': '+p);assert.equal(c.holes,name==='certification.json'?certifiedCollection(dailyManifest).holes.length:0);assert.equal(c.total_enumerated,c.holes*38128);}
const audit=read(R+'/complete-audit.json');assert.equal(audit.status,'passed');assert.equal(audit.entryData,entry.id);assert.equal(audit.activeHoles,654);assert.equal(audit.totalWordsConsidered,654*38128);assert.equal(audit.directAlbatrosses,0);assert(audit.allSavedMThresholdsPreserved);assert.equal(audit.historical.errors.length,0);for(const[p,h]of Object.entries(audit.bindings))assert.equal(fileSha(p),h,'Stale entry audit');
const scope=read(R+'/scope-check.json');assert(scope.passed);for(const row of scope.files){let bytes=fs.readFileSync(row.path);if(row.normalised){let s=bytes.toString().replace(/\?v=[A-Za-z0-9_.-]+/g,'?v=VERSION');if(row.path==='static/hybrid-arrival-policy.mjs')s=s.replace("'frequency-phrases-v8','frequency-phrases-v9'","'frequency-phrases-v8'");bytes=Buffer.from(s);}assert.equal(sha(bytes),row.baseline_sha256,'Unrelated product/mechanics change: '+row.path);}
console.log('Joint release gate passed: exact 14-identity pair scope, frozen model/mechanics, all retained-hole certificates and compatible historical membership.');
