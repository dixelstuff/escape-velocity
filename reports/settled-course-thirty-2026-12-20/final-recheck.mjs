import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dailyManifest as active} from '../../static/public-manifest.mjs';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {hybridCatalogue} from '../../static/hybrid-arrival-catalogue.mjs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {receiptIsCurrent} from '../../scripts/authoring-checks.mjs';
import {prepareAuthoringPool} from '../../scripts/authoring-pool.mjs';
import {exactCheck} from './exact.mjs';
import {standing,probeBranches} from './context.mjs';
import {holeWords,tripleKey,read} from './screen.mjs';

const folder=new URL('./',import.meta.url);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const sha=object=>hash(JSON.stringify(object));
const proof=read('archive-proof.json'),order=read('retained-order.json'),review=read('review.json');
const beforeFile=execFileSync('git',['show',proof.base+':static/public-manifest.mjs'],{maxBuffer:16*1024*1024});
assert.equal(hash(beforeFile),order.baseManifestSha256);
const before=JSON.parse(beforeFile.toString().match(/export const dailyManifest=(.*);/s)[1]);
const retained=order.ids.map(id=>before.holes.find(h=>h.id===id));
const appended=read('new-holes.json');
const originalArchive=archive.holes.slice(0,proof.archiveCount);
assert.equal(sha(originalArchive),proof.archiveDefinitionsSha256);
assert.equal(sha(Object.fromEntries(proof.certificateIds.map(id=>[id,hybridCatalogue.holes[id]]))),proof.certificatesSha256);
assert.deepEqual(active.holes,[...retained,...appended]);
assert.deepEqual(archive.holes.slice(proof.archiveCount),appended);
assert.deepEqual(active.holes.slice(0,5).map(holeWords),order.opening.slice(0,5).map(r=>r.words));
assert.equal(active.entryHoleId,appended[0].id);
assert.equal(new Set(archive.holes.map(h=>h.id)).size,archive.holes.length);
const labels=active.holes.map(h=>holeWords(h).map(spellingIdentity));
for(const [i,words] of labels.entries()){
  for(const following of labels.slice(i+1,i+13))
    assert(!words.some(w=>following.includes(w)), 'Nearby endpoint repeat at '+(i+1));
}
const pool=read('pool.json');
assert.deepEqual(prepareAuthoringPool(originalArchive),pool);
assert.equal(hash(fs.readFileSync('LEVEL_DESIGN.md')),review.designSha256);
assert.equal(hash(fs.readFileSync('authoring/word-pool.json')),review.bankSha256);
const existing=originalArchive.map(h=>tripleKey(holeWords(h)));
const {e}=loadResearchModel();
const completed=[];
const updated=[];
for(const [i,h] of appended.entries()){
  const summary=review.summary[i], prior=read('publication-receipts/'+h.id+'.json');
  const exact=exactCheck(e,h.settings,pool.associations,existing);
  assert(exact.allowed,exact.reasons.join(', '));
  assert(receiptIsCurrent(exact.receipt,exact.receipt.binding));
  assert.deepEqual(exact.receipt.result,prior.proof.receipt.result);
  assert.deepEqual(exact.receipt.result.settings,h.settings);
  assert.deepEqual(exact.receipt.result.certificate,hybridCatalogue.holes[h.id]);
  assert.deepEqual(exact.live.replay,summary.nativeDirectReplays);
  assert.equal(exact.live.replay.directFinishes,0);
  const geometry=standing(e,h.settings.waypoint.word,pool.associations[h.settings.waypoint.word].ideas);
  const onward=probeBranches(e,exact.live.settings,prior.branches);
  assert.deepEqual(geometry,prior.geometry);
  assert.deepEqual(onward,prior.onward);
  updated.push([h.id,{...prior,proof:exact}]);
  completed.push({id:h.id,number:785+i,binding:exact.receipt.bindingHash,enumerated:exact.live.replay.submitted});
  console.log(785+i,exact.receipt.bindingHash.slice(0,12));
}
for(const [id,receipt] of updated){
  const path=new URL('publication-receipts/'+id+'.json',folder);
  fs.writeFileSync(path,JSON.stringify(receipt)+'\n');
}
fs.writeFileSync(new URL('final-verification.json',folder),JSON.stringify({status:'passed',active:814,retained:784,
  archive:archive.holes.length,repeatGap:12,directFinishes:0,verified:completed},null,2)+'\n');
console.log('Reproduced the exact catalogue, retained archive, and 30 independently replayed current authoring receipts.');
