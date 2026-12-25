// Historical receipt counts replay their frozen pre-cleanup input vocabulary.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {dailyManifest as currentPub} from '../static/public-manifest.mjs';
import {hybridCatalogue} from '../static/hybrid-arrival-catalogue.mjs';
import {activeHoleSelection} from '../static/hole-selection-policy.mjs';
import {adminHoleOrder} from '../static/admin-hole-order.mjs';
import {DailyGame, DAILY_KEY} from '../static/daily-game.mjs';
import {ACTIVE_CLEVERNESS_VERSION} from '../static/active-cleverness.mjs';
import {Game} from '../static/engine.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
import {isBlockedProofWord as isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {prepareAuthoringPool} from '../scripts/authoring-pool.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {authoringBinding, authoringSettings, receiptIsCurrent} from '../scripts/authoring-checks.mjs';

const D = 'reports/flow-replacement-thirty-2026-12-17/';
const read = file => JSON.parse(fs.readFileSync(D + file));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const words = h => [h.settings.start, h.settings.waypoint.word, h.settings.target];
const triple = h => words(h).map(spellingIdentity).join('|');
const later = 'reports/breadth-replacement-thirty-2026-12-17/';
const pub = JSON.parse(fs.readFileSync(later+'before.json')).public;
const previousBindings = JSON.parse(fs.readFileSync(later+'publication-before-files.json'));
const before = read('before.json'), c = read('curation.json'), n = read('new-holes.json');
const priorArchive = archive.holes.slice(0,1877), old = before.public.holes.slice(647);
assert(archive.holes.length>=1907);
assert.equal(sha(JSON.stringify(priorArchive)), before.archiveDefinitionsSha256);
assert.deepEqual(archive.holes.slice(1877,1907), n);
assert.deepEqual(old.map(h=>h.id), c.withdrawnIds);
assert.equal(c.withdrawnIds.length,30); assert.deepEqual(c.promotedIds,[]);
assert.equal(n.length,30); assert.equal(new Set(n.map(h=>h.id)).size,30);
assert.deepEqual(pub.holes.slice(0,647),before.public.holes.slice(0,647));
assert.deepEqual(pub.holes.slice(647),n); assert.equal(pub.entryHoleId,n[0].id);
assert.deepEqual(activeHoleSelection(currentPub).holes,currentPub.holes);
assert.deepEqual(adminHoleOrder(archive,currentPub).holes,currentPub.holes);
for (const h of old) {
  assert(!pub.holes.some(x=>x.id===h.id));
  assert.deepEqual(priorArchive.find(x=>x.id===h.id),h);
}
const historical = read('preserved-baseline.json');
for (const [id,digest] of Object.entries(historical.certificateHashes)) {
  assert.equal(sha(JSON.stringify(hybridCatalogue.holes[id])),digest,id);
}
for (const [file,digest] of Object.entries(historical.protectedRuntime)) {
  const bytes=fs.readFileSync(file);
  if (file!=='static/reset-personal-play.mjs') assert.equal(sha(bytes),digest,file);
  assert.equal(sha(bytes.toString().replace(/\?v=[\w.-]+/g,'?v=cache')),historical.normalizedRuntime[file],file);
}
const pointer=JSON.parse(fs.readFileSync(later+'previous-certification-pointer.json'));
assert.equal(pointer.certificationRoot,D+'audits'); assert.equal(pointer.entryRoot,D+'audits');
assert.equal(pointer.scopeOverlay,D+'pair-scope-overlay.json');
for (const value of [pointer.certificationRoot,pointer.entryRoot,pointer.scopeOverlay,...Object.values(read('pair-scope-overlay.json').files).map(r=>r.baseline)]) assert(!path.isAbsolute(value));
assert.equal(fs.readFileSync(later+'workflow-before.yml','utf8').replace('          node tests/test_flow_replacement_thirty.mjs\n',''),fs.readFileSync(D+'workflow-before.yml','utf8'));

// Prove the same brief, canonical current archive, bank, weights and random order
// were used all the way through; reserved records cannot silently become nominees.
const prepared=prepareAuthoringPool(priorArchive,{bankPath:later+'prior-word-pool.json',designPath:D+'design-brief.md'}), bank=read('fixed-word-associations.json');
assert.deepEqual(prepared.associations,bank); delete prepared.associations;
assert.deepEqual(prepared,read('pool.json'));
assert.equal(prepared.designSha256,sha(fs.readFileSync(D+'design-brief.md')));
execFileSync('python3',[D+'nominate.py','--verify']);
const review=read('review.json');
assert.deepEqual(review.records.filter(r=>r.editorialReason.startsWith('Accept: ')).map(r=>r.candidate),review.accepted);
assert.deepEqual(n.map(words),review.accepted.map(i=>review.records.find(r=>r.candidate===i).words));
assert(n.every(h=>words(h).every(w=>Object.hasOwn(bank,w))));
const known=new Set(priorArchive.map(triple)),{e}=loadResearchModel(),rows=[];
for (const h of n) {
  assert(!known.has(triple(h))); known.add(triple(h));
  assert(!priorArchive.some(x=>x.id===h.id));
  const receipt=read('publication-receipts/'+h.id+'.json');
  const binding=authoringBinding(authoringSettings(h.settings),bank[h.settings.start].ideas,{
    existingTriples:priorArchive.map(triple),doglegSynonyms:bank[h.settings.waypoint.word].synonyms,designFile:D+'design-brief.md',
  });
  for (const [file,digest] of Object.entries(previousBindings)) if (file in binding.bindings) binding.bindings[file]=digest;
  assert(receiptIsCurrent(receipt,binding),h.id);
  assert(receipt.result.allowed && receipt.result.synonyms.allowed);
  assert(receipt.binding.synonymChecks && receipt.binding.colourChecks && receipt.binding.directionChecks);
  assert.deepEqual(receipt.result.certificate,hybridCatalogue.holes[h.id]);
  assert.equal(h.settings.contact_adjustment.version,'frequency-phrases-v10');
  assert.equal(h.settings.pair_arrival.version,'graded-recognised-arrival-v8');
  assert.equal(h.settings.dogleg_entry.version,'setup-earned-entry-v6');
  let maximum=null,arrivals=0;
  for (const w of e.words) {
    if(isBlockedPlayWord(w))continue;
    const g=new Game(e,h.settings.start,h.settings.target,h.settings.threshold,h.settings);
    if(g.sameWord(w,h.settings.start))continue;
    g.no_direct_completion=false; // The backstop must not hide an unsafe certificate.
    const hit=g.submit(w); assert(!g.won,`${h.id}/${w} direct albatross`);
    if(hit.waypoint_reached){arrivals++;maximum=Math.max(maximum??-1,g.e.cosine(hit.scoring_word??w,h.settings.target));}
  }
  assert.equal(maximum,receipt.result.certificate.maximum); assert.equal(arrivals,receipt.result.certificate.arrivals);
  assert.equal(h.settings.dogleg_finish_rule.threshold,Math.max(.4,(maximum??-1)+.01));
  rows.push({id:h.id,words:words(h),vocabulary:e.words.length,maximum,arrivals,directCompletions:0});
}
assert.deepEqual(rows,read('independent-replay.json')); // Preserve the historical replay receipt.

// Fallback from a withdrawn selection preserves old bests, routes and customs.
const records=Object.fromEntries([pub.holes[0],...old].map(h=>[h.id,{id:h.id,bestStrokes:{strokes:4,route:['saved','route'],scoreVersion:ACTIVE_CLEVERNESS_VERSION},bestCleverness:{score:82,version:ACTIVE_CLEVERNESS_VERSION}}]));
const data={version:1,selected:old[0].date,holes:records,customHoles:[{id:'custom-untouched',settings:{start:'saved'}}]};
const raw=JSON.stringify(data),memory=new Map([[DAILY_KEY,raw]]);
const store={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
const g=new DailyGame(store,currentPub);
assert.equal(memory.get(DAILY_KEY),raw); assert.deepEqual(g.data,data);
assert.equal(g.selected().id,currentPub.entryHoleId); assert.equal(g.definition(old[0].date),undefined);
g.save(); const restored=new DailyGame(store,currentPub); assert.deepEqual(restored.data.holes,records);
assert.deepEqual(restored.data.customHoles,data.customHoles);
console.log('Flow replacement passed: exact first 647, thirty withdrawals, thirty new IDs #648–677, preserved archive/thresholds/progress, frozen brief/pool/order and 30 independent full-vocabulary replays.');
