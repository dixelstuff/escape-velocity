import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {ACTIVE_CLEVERNESS_VERSION} from '../static/active-cleverness.mjs';
import {DailyGame,DAILY_KEY} from '../static/daily-game.mjs';
import {dailyManifest as pub} from '../static/public-manifest.mjs';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {hybridCatalogue} from '../static/hybrid-arrival-catalogue.mjs';
import {activeHoleSelection} from '../static/hole-selection-policy.mjs';
import {adminHoleOrder} from '../static/admin-hole-order.mjs';
import {isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
import {prepareAuthoringPool} from '../scripts/authoring-pool.mjs';
import {authoringBinding,authoringSettings,receiptIsCurrent} from '../scripts/authoring-checks.mjs';

const folder='reports/top450-thirty-2026-12-18/', read=f=>JSON.parse(fs.readFileSync(folder+f));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const words=h=>[h.settings.start,h.settings.waypoint.word,h.settings.target];
const triple=h=>words(h).map(spellingIdentity).join('|');

const original=read('before.json').public, proof=read('archive-proof.json'), approved=read('reviewed-decisions.json');
const curation=read('curation.json'), kept=curation.promotedIds, withdrawn=curation.withdrawnIds, added=read('new-holes.json');
const locked=new Set([...kept,...withdrawn]);
const previousArchive=archive.holes.slice(0,proof.archiveCount);
assert.equal(proof.archiveCount,1967);
assert.equal(hash(JSON.stringify(previousArchive)),proof.archiveDefinitionsSha256);
assert.equal(archive.holes.length,1997);
assert.deepEqual(archive.holes.slice(proof.archiveCount),added);
for(const [id,digest] of Object.entries(proof.certificateHashes)){
  assert.equal(hash(JSON.stringify(hybridCatalogue.holes[id])),digest,id);
}
assert.equal(pub.holes.length,727);
assert.equal(new Set(pub.holes.map(h=>h.id)).size,727);
assert.deepEqual(pub.holes.slice(697),added);
assert.equal(pub.entryHoleId,added[0].id);
assert.equal(kept.length,25);
assert.deepEqual([...kept].sort(),approved.keep.map(n=>original.holes[n-1].id).sort());
assert.deepEqual(withdrawn,approved.remove.map(n=>original.holes[n-1].id));
assert.deepEqual(pub.holes.slice(0,697).filter(h=>!locked.has(h.id)),original.holes.filter(h=>!locked.has(h.id)));
for(const [i,id] of kept.entries()){
  const position=curation.promotionPositions[i];
  assert(position>=1&&position<=450);
  assert.deepEqual(pub.holes[position-1],original.holes.find(h=>h.id===id));
}
for(const id of withdrawn){
  assert(!pub.holes.some(h=>h.id===id));
  assert.deepEqual(previousArchive.find(h=>h.id===id),original.holes.find(h=>h.id===id));
}
assert.deepEqual(activeHoleSelection(pub).holes,pub.holes);
assert.deepEqual(adminHoleOrder(archive,pub).holes,pub.holes);
assert(pub.holes.every(h=>!words(h).some(w=>spellingIdentity(w)==='ramble')));
assert(!isBlockedPlayWord('ramble')&&!isBlockedPlayWord('carve'));
assert(added.every(h=>!words(h).includes('carve')));
const prepared=prepareAuthoringPool(previousArchive);
assert.deepEqual(prepared,read('pool.json'));
assert(!prepared.pool.includes('ramble')&&!prepared.pool.includes('carve'));
assert.equal(prepared.pool.length,1063);
assert.equal(prepared.designSha256,hash(fs.readFileSync(folder+'design-brief.md')));
const review=read('review.json');
assert.deepEqual(review.accepted.map(r=>r.words),added.map(words));

const existingTriples=previousArchive.map(triple), unique=new Set(existingTriples);
const checkerHash=hash(fs.readFileSync(folder+'live-check.mjs'));
for(const hole of added){
  const [tee,dogleg]=words(hole);
  assert(!unique.has(triple(hole)));
  unique.add(triple(hole));
  const {receipt,live,liveCheckerSha256}=read('publication-receipts/'+hole.id+'.json');
  assert.equal(liveCheckerSha256,checkerHash);
  const binding=authoringBinding(authoringSettings(hole.settings),prepared.associations[tee].ideas,{
    doglegSynonyms:prepared.associations[dogleg].synonyms,existingTriples,
  });
  const frozenBindings=JSON.parse(fs.readFileSync('reports/cc09-cc11-live-pairs-2026-12-18/baseline-authoring.json'));
  const settings={...binding.settings,contact_adjustment:hole.settings.contact_adjustment,pair_arrival:hole.settings.pair_arrival};
  assert(receiptIsCurrent(receipt,{...binding,bindings:frozenBindings,settings}),hole.id);
  assert(receipt.result.allowed&&receipt.result.synonyms.allowed&&live.allowed&&live.synonyms.allowed);
  for(const legs of [receipt.result.access.legs,live.access.legs]){
    assert.equal(legs.length,2);
    assert.equal(legs[1].hypothetical_lie,true);
  }
  assert.deepEqual(receipt.result.certificate,hybridCatalogue.holes[hole.id]);
  assert.equal(live.settings.breadth_eligibility.version,'authored-breadth-v1');
  assert.equal(live.settings.dogleg_finish_rule.threshold,hole.settings.dogleg_finish_rule.threshold);
}

for(const id of [kept[0],...withdrawn]){
  const selected=original.holes.find(h=>h.id===id);
  const data={version:1,selected:selected.date,holes:{[id]:{
    id,bestStrokes:{strokes:4,route:['saved','route'],scoreVersion:ACTIVE_CLEVERNESS_VERSION},
    bestCleverness:{score:82,unrounded:82,version:ACTIVE_CLEVERNESS_VERSION},
  }},customHoles:[{id:'custom-unchanged',settings:{start:'saved'}}]};
  const raw=JSON.stringify(data), memory=new Map([[DAILY_KEY,raw]]);
  const store={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
  const game=new DailyGame(store,pub);
  assert.equal(memory.get(DAILY_KEY),raw);
  assert.equal(game.selected().id,id===kept[0]?id:pub.entryHoleId);
  game.save();
  const reloaded=new DailyGame(store,pub);
  assert.deepEqual(reloaded.data.holes,data.holes);
  assert.deepEqual(reloaded.data.customHoles,data.customHoles);
}
await import('../scripts/verify-breadth-selection.mjs');
console.log('Verified 25 scattered promotions, five archive-preserving withdrawals, 30 appended holes, saved progress and independent full-vocabulary checks.');
