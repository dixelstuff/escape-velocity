import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {dailyManifest as active} from '../../static/public-manifest.mjs';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {hybridCatalogue} from '../../static/hybrid-arrival-catalogue.mjs';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {receiptIsCurrent} from '../../scripts/authoring-checks.mjs';
import {prepareAuthoringPool} from '../../scripts/authoring-pool.mjs';
import {exactCheck} from './exact.mjs';
import {holeWords,tripleKey,read} from './screen.mjs';
import {path,sha,write,approvedRows,reproduceEditorial,chooseAppendBatch} from './release-evidence.mjs';

const proof = read('archive-proof.json');
const fromBase = file => {
  const bytes = execFileSync('git',['show',proof.base+':static/'+file+'.mjs'],{maxBuffer:32*1024*1024});
  assert.equal(sha(bytes),proof.baseFileHashes[file]);
  return JSON.parse(bytes.toString().match(/export const \w+=(.*);/s)[1]);
};
const previous = fromBase('public-manifest');
const oldArchive = fromBase('daily-manifest');
const oldCertificates = fromBase('hybrid-arrival-catalogue');
const appended = read('new-holes.json');
assert.equal(appended.length,15);
assert.deepEqual(previous.holes.map(h=>h.id),proof.publicIds);
assert.deepEqual(active.holes,[...previous.holes,...appended]);
assert.deepEqual(archive.holes,[...oldArchive.holes,...appended]);
assert.equal(active.entryHoleId,appended[0].id);
assert.equal(new Set(archive.holes.map(h=>h.id)).size,archive.holes.length);
assert.deepEqual(Object.fromEntries(Object.entries(hybridCatalogue.holes).slice(0,Object.keys(oldCertificates.holes).length)),oldCertificates.holes);
const {selected,spacingRejections} = chooseAppendBatch(approvedRows(),previous.holes,15);
assert.deepEqual(spacingRejections,proof.spacingRejections);
const pool = read('pool.json');
assert.deepEqual(prepareAuthoringPool(oldArchive.holes),pool);
assert.equal(sha(fs.readFileSync(path('design-brief.md'))),pool.designSha256);
const existing = oldArchive.holes.map(h=>tripleKey(holeWords(h)));
const {e} = loadResearchModel();
const results = [];
for(const [i,h] of appended.entries()){
  const prior = read('publication-receipts/'+h.id+'.json');
  const candidate = selected[i];
  assert.deepEqual(holeWords(h),candidate.plan.words);
  assert.deepEqual(prior.plan,candidate.plan);
  assert.equal(prior.nomination,candidate.number);
  const exact = exactCheck(e,h.settings,pool.associations,existing);
  assert(exact.allowed,exact.reasons.join(', '));
  assert(receiptIsCurrent(exact.receipt,exact.receipt.binding));
  assert.deepEqual(exact.receipt.result,prior.proof.receipt.result);
  assert.deepEqual(exact.receipt.result.settings,h.settings);
  assert.deepEqual(exact.receipt.result.certificate,hybridCatalogue.holes[h.id]);
  assert.deepEqual(exact.live.replay,prior.proof.live.replay);
  assert.equal(exact.live.replay.directFinishes,0);
  const editorial = reproduceEditorial(e,candidate,exact);
  assert.deepEqual(editorial,prior.editorial);
  const updated = {...prior,proof:exact};
  if(process.argv.includes('--write')) write('publication-receipts/'+h.id+'.json',updated);
  else assert.deepEqual(prior,updated);
  results.push({number:proof.publicCount+i+1,id:h.id,nomination:candidate.number,binding:exact.receipt.bindingHash,
    directSubmissions:exact.live.replay.submitted,editorialEvidence:editorial.evidence.sha256});
}
const verification = {status:'passed',active:active.holes.length,retained:previous.holes.length,archive:archive.holes.length,
  directFinishes:0,verified:results};
if(process.argv.includes('--write')) write('final-verification.json',verification);
else assert.deepEqual(read('final-verification.json'),verification);
console.log('Exact append-only order, saved catalogue, and editorial and native authoring replays verified for 15 holes.');
