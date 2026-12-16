import {assertPairReleaseScope} from './pair-selection-scope.mjs';
import {dailyManifest as publicManifest} from '../static/public-manifest.mjs';
import {certifiedCollection} from '../static/hybrid-arrival-collection.mjs';
/** Exact owner-approved delta, retained historical views and complete current certificates. */
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {RELEASE} from '../static/combined-cleverness/release.mjs';
import {RELEASE as OLD} from '../static/combined-cleverness/release-v10.mjs';
import {WATCHED_WORDS} from '../static/combined-cleverness/generic-word-policy.mjs';
import {bindContactModel,CONTACT_ADJUSTMENT_VERSION,contactAdjustmentTerms} from '../static/contact-adjustments.mjs';
import {UNIFIED_PAIR_ID,UNIFIED_PAIR_VERSION,unifiedPair,UNIFIED_PAIR_COUNTS,V6_UNIFIED_PAIR_ID} from '../static/unified-pairs.mjs';
import {arrivalPair,ARRIVAL_VERSION} from '../static/arrival-pairs.mjs';
import {DOGLEG_ENTRY_VERSION,doglegEntryGrade} from '../static/dogleg-entry.mjs';
import entry from '../static/dogleg-entry-data.mjs';import oldEntry from '../static/dogleg-entry-data-v5.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
const R=RELEASE.pair_release_report,read=p=>JSON.parse(fs.readFileSync(p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),hash=p=>sha(fs.readFileSync(p));
const pointer=fs.existsSync('reports/hole-certification/current.json')?read('reports/hole-certification/current.json'):null,overlay=pointer?.scopeOverlay?read(pointer.scopeOverlay):null,certRoot=overlay?pointer.certificationRoot:R,entryRoot=overlay?pointer.entryRoot:R,activeCount=certifiedCollection(publicManifest).holes.length;
assert.equal(RELEASE.score_version,'combined-swow-monotone-target-norm-v11');assert.equal(RELEASE.report_version,'live-combined-cleverness-v11');
assert.equal(UNIFIED_PAIR_VERSION,'unified-pairs-v7');assert.equal(CONTACT_ADJUSTMENT_VERSION,'frequency-phrases-v10');assert.equal(ARRIVAL_VERSION,'graded-recognised-arrival-v8');assert.equal(DOGLEG_ENTRY_VERSION,'setup-earned-entry-v6');
assert.equal(UNIFIED_PAIR_ID,RELEASE.pair_catalogue_id);assert.equal(V6_UNIFIED_PAIR_ID,OLD.pair_catalogue_id);assert.deepEqual(RELEASE.model,OLD.model);assert.deepEqual(RELEASE.geometry,OLD.geometry);assert.equal(RELEASE.native_version,OLD.native_version);
assert.deepEqual(RELEASE.linguistic_policy,{version:'watched-generic-target-soft6-v2',generic_max:.08,target_soft_max:6});
assert.deepEqual(WATCHED_WORDS,'big large small long short high low red blue green yellow black white brown gray good bad happy sad great basic kind more simple nice full hard hot'.split(' '));
const before=read('reports/joint-cleverness-release-2026-12-16/membership.json'),after=read(R+'/membership.json'),b=new Map(before.pairs.map(([k,g,f])=>[k,[g,f]])),a=new Map(after.pairs.map(([k,g,f])=>[k,[g,f]]));
const expected={'hot|pipe':2,'cold|pipe':2,'drink|soft':5,'plastic|soft':3,'plastics|soft':4};assert.deepEqual(read(R+'/decisions.json').decisions,Object.fromEntries(Object.entries(expected).map(([k,g])=>[k,{action:'accept_grade',grade:g}])));
assert.equal(a.size,b.size+4);assert.deepEqual(UNIFIED_PAIR_COUNTS,{basic:50605,high:4867});
for(const [k,v]of b)if(!Object.hasOwn(expected,k))assert.deepEqual(a.get(k),v,'Unrelated membership '+k);
for(const [k,v]of a)if(!b.has(k))assert(Object.hasOwn(expected,k),'Unexpected new membership '+k);
const {e}=loadResearchModel(),index=bindContactModel(e),oldProm=read('reports/joint-cleverness-release-2026-12-16/catalogue.json').rows,prom=read(R+'/catalogue.json').rows;
for(const [k,v]of Object.entries(oldProm))assert.deepEqual(prom[k],v,'Previous reviewed row '+k);
assert.equal(Object.keys(prom).length,Object.keys(oldProm).length+5);
for(const [k,g]of Object.entries(expected)){
 const pair=k.split('|');assert.deepEqual(a.get(k),[g,g>=4?3:1]);assert.deepEqual(unifiedPair(...pair,index),{grade:g,basic:true,high:g>=4});
 assert.equal(unifiedPair(...pair,index,'unified-pairs-v6')?.grade??null,b.get(k)?.[0]??null);
 assert.equal(arrivalPair(...pair),g>=4?g:null);assert.equal(doglegEntryGrade(...pair),g);
 assert.equal(contactAdjustmentTerms(e,...pair,'grass',7,CONTACT_ADJUSTMENT_VERSION).contact_floor,g>=4?.18:undefined);
 assert.equal(prom[k].grade,g);assert(Math.abs(prom[k].weight-(k==='drink|soft'?6/7:0))<1e-15);assert.equal(prom[k].locked,true);
}
assert.equal(RELEASE.reviewed_pairs,8735);assert.equal(RELEASE.positive_pairs,6651);assert.equal(entry.source,UNIFIED_PAIR_ID);assert.deepEqual(entry.words,oldEntry.words);assert.equal(entry.words.length,66);
const ep=new Map(oldEntry.pairs);for(const [k,g]of Object.entries(expected))ep.set(k,g);assert.deepEqual(entry.pairs,[...ep].sort((a,b)=>a[0].localeCompare(b[0])));
for(const [p,h]of Object.entries(read(R+'/source-bindings.json')))assert.equal(hash(p),h,'Accepted source changed '+p);
const build=read(R+'/build.json');assert.deepEqual(build.release,RELEASE);assert.equal(build.id,UNIFIED_PAIR_ID);assert.equal(build.data_module_sha256,hash('static/unified-pair-data.mjs'));assert.equal(build.scoring_catalogue_sha256,hash(R+'/catalogue.json'));
for(const name of ['certification.json','certification-archive.json']){
 const c=read(certRoot+'/'+name);assert.equal(c.status,'passed');assert.equal(c.partial,false);assert.equal(c.conflicts.length,0);assert.equal(c.endpoint_changes.length,0);assert.equal(c.holes,name==='certification.json'?activeCount:0);assert.equal(c.total_enumerated,c.holes*38128);for(const[p,h]of Object.entries(c.bindings))assert.equal(hash(p),h,'Stale certificate '+p);
}
const audit=read(entryRoot+'/complete-audit.json');assert.equal(audit.status,'passed');assert.equal(audit.entryData,entry.id);assert.equal(audit.activeHoles,activeCount);assert.equal(audit.totalWordsConsidered,activeCount*38128);assert.equal(audit.directAlbatrosses,0);assert(audit.allSavedMThresholdsPreserved);assert.equal(audit.historical.errors.length,0);for(const[p,h]of Object.entries(audit.bindings))assert.equal(hash(p),h,'Stale audit '+p);
const scope=read(R+'/scope-check.json');assert(scope.passed);for(const r of scope.files)assertPairReleaseScope(r.path,r.sha256,overlay,p=>fs.readFileSync(p));
console.log('Watched28/NR02 gate passed: exact 9-word/5-pair scope, unchanged model/geometry/native formulas, retained versions and complete current-collection certificates.');
