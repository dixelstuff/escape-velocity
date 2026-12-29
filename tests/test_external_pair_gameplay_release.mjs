/** Check the complete mechanical membership, independent of Cleverness weights. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {UNIFIED_PAIR_ID,UNIFIED_PAIR_COUNTS,V9_UNIFIED_PAIR_ID,V8_UNIFIED_PAIR_ID,unifiedPair} from '../static/unified-pairs.mjs';
import {arrivalPair,ARRIVAL_VERSION} from '../static/arrival-pairs.mjs';
import {DOGLEG_ENTRY_VERSION,doglegEntryGrade} from '../static/dogleg-entry.mjs';
import {contactAdjustmentTerms,bindContactModel} from '../static/contact-adjustments.mjs';
import table from '../static/unified-pair-data-v9.mjs';
const historicalArrival='graded-recognised-arrival-v10',historicalEntry='setup-earned-entry-v8';
import {RELEASE} from '../static/combined-cleverness/release.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';

const read=file=>JSON.parse(fs.readFileSync(file));
const dir='reports/approved-external-pairs-release-2026-12-21/';
const intake=read(dir+'gameplay-intake.json');
const published=read('reports/cc09-cc11-live-pairs-2026-12-18/membership.json');
const {e}=loadResearchModel(),index=bindContactModel(e);
const membership=new Map(published.pairs.map(([key,grade,flags])=>[key,[grade,flags]]));
const before=new Map(membership);
assert.equal(published.id,V8_UNIFIED_PAIR_ID);
assert.equal(RELEASE.pair_catalogue_id,UNIFIED_PAIR_ID);
assert.equal(intake.id,V9_UNIFIED_PAIR_ID);
const {id,...payload}=table;
assert.equal(id,intake.id);assert.equal(table.app_word_removal.version,'off-removed-v1');assert.equal(createHash('sha256').update(fs.readFileSync('static/unified-pair-data-v9.mjs')).digest('hex'),read('reports/off-complete-removal-2026-12-29/purge.json').changes.find(x=>x.file==='static/unified-pair-data-v9.mjs').after);
assert.equal(intake.changes.length,263);
assert.equal(intake.mechanicalHold,'play|test');
assert.equal(intake.changes.filter(x=>x.decision==='approve_returned_grade').length,221);
for(const row of intake.changes){
 assert.deepEqual(before.get(row.key)??null,row.before,row.key);
 if(row.after)membership.set(row.key,row.after);else membership.delete(row.key);
 const pair=row.key.split('|');
 assert.equal(doglegEntryGrade(...pair,historicalEntry),pair.includes('off')?null:row.entryAfter,row.key);
 assert.equal(doglegEntryGrade(...pair,'setup-earned-entry-v7'),pair.includes('off')?null:row.entryBefore,row.key);
 if(!row.after){
  assert.equal(arrivalPair(...pair,historicalArrival),null,row.key);
  assert.equal(unifiedPair(...pair,index,'unified-pairs-v9'),null,row.key);
 }
}
const match=([grade,flags])=>({grade,basic:!!(flags&1),high:!!(flags&2)});
let high=0;
for(const [key,value] of membership){if(key.split('|').includes('off'))continue;
 const [a,b]=key.split('|'),expected=match(value);
 high+=expected.high;
 for(const [x,y] of [[a,b],[b,a]]){
  assert.deepEqual(unifiedPair(x,y,index,'unified-pairs-v9'),expected,key);
  assert.equal(arrivalPair(x,y,historicalArrival),expected.high?expected.grade:null,key);
  const terms=contactAdjustmentTerms(e,x,y,'grass',7,'frequency-phrases-v14');
  assert.equal(terms.incoming,.13,key);
  assert.equal(terms.contact_floor,expected.high?.18:undefined,key);
 }
}
for(const [key,value] of before){if(key.split('|').includes('off'))continue;
 const pair=key.split('|');
 assert.deepEqual(unifiedPair(...pair,index,'unified-pairs-v8'),match(value),key);
 assert.equal(arrivalPair(...pair,'graded-recognised-arrival-v9'),value[1]&2?value[0]:null,key);
}
assert.deepEqual({basic:table.pairs,high:table.highPairs.length},{basic:[...membership.keys()].filter(k=>!k.split('|').includes('off')).length,high});
assert.equal(unifiedPair('play','test',index,'unified-pairs-v9'),null);
assert.equal(arrivalPair('play','test',historicalArrival),null);
assert.equal(doglegEntryGrade('play','test',historicalEntry),null);
const heldContact=contactAdjustmentTerms(e,'play','test','sample',7,'frequency-phrases-v14');
assert.equal(heldContact.incoming,0);
assert.equal(heldContact.contact_floor,undefined);
assert.equal(RELEASE.recognition_experiment.approvedGrades['play|test'],5);
assert.equal(RELEASE.recognition_experiment.approvedGrades['accelerate|off'],undefined);
console.log('Approved pair delta, held gameplay pair, excluded pairs and frozen v8 mechanics verified.');
