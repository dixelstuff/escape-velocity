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
import {prepareAuthoringPool} from '../scripts/authoring-pool.mjs';
import {authoringBinding,authoringSettings,receiptIsCurrent} from '../scripts/authoring-checks.mjs';
import {holeWords,tripleKey} from '../reports/top500-thirty-2026-12-19/screen.mjs';

const folder='reports/top500-thirty-2026-12-19/',read=f=>JSON.parse(fs.readFileSync(folder+f));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const proof=read('archive-proof.json'),curation=read('curation.json'),added=read('new-holes.json');
const approved=read('reviewed-decisions.json').rows,review=read('review.json');
const previous=archive.holes.slice(0,proof.archiveCount);
const byId=new Map(previous.map(h=>[h.id,h]));
assert.equal(hash(JSON.stringify(previous)),proof.archiveDefinitionsSha256);
const previousCerts=Object.fromEntries(proof.originalCertificateIds.map(id=>[id,hybridCatalogue.holes[id]]));
assert.equal(hash(JSON.stringify(previousCerts)),proof.certificateSetSha256);
assert.deepEqual(archive.holes.slice(proof.archiveCount),added);
assert.equal(archive.holes.length,2027);
assert.deepEqual(pub.holes.slice(723),added);
assert.equal(pub.entryHoleId,added[0].id);
assert.equal(pub.holes.length,753);
assert.equal(new Set(pub.holes.map(h=>h.id)).size,753);

const kept=curation.promotedIds,withdrawn=curation.withdrawnIds;
assert.equal(kept.length,26);
assert.deepEqual([...kept].sort(),approved.filter(r=>r.rating>=4).map(r=>r.id).sort());
assert.deepEqual(withdrawn,approved.filter(r=>r.rating<=3).map(r=>r.id));
const moved=new Set([...kept,...withdrawn]);
const retained=pub.holes.slice(0,723);
assert.deepEqual(retained.filter(h=>!moved.has(h.id)).map(h=>h.id),proof.originalPublicIds.filter(id=>!moved.has(id)));
const publicById=new Map([...retained,...withdrawn.map(id=>byId.get(id))].map(h=>[h.id,h]));
assert.equal(hash(JSON.stringify(proof.originalPublicIds.map(id=>publicById.get(id)))),proof.originalPublicDefinitionsSha256);
for(const [i,id] of kept.entries()){
  const position=curation.promotionPositions[i];
  assert(position>=1&&position<=500);
  assert.deepEqual(pub.holes[position-1],byId.get(id));
}
for(const id of withdrawn){
  assert(!pub.holes.some(h=>h.id===id));
  assert(byId.has(id));
}
assert.deepEqual(activeHoleSelection(pub).holes,pub.holes);
assert.deepEqual(adminHoleOrder(archive,pub).holes,pub.holes);

const pool=prepareAuthoringPool(previous);
assert.deepEqual(pool,read('pool.json'));
assert.equal(pool.designSha256,hash(fs.readFileSync(folder+'design-brief.md')));
assert.equal(pool.bankSha256,review.bankSha256);
assert.deepEqual(added.map(holeWords),review.accepted.map(row=>row.words));
const existingTriples=previous.map(h=>tripleKey(holeWords(h)));
const unique=new Set(existingTriples);
const exactChecker=hash(fs.readFileSync(folder+'exact.mjs'));
const liveChecker=hash(fs.readFileSync(folder+'screen.mjs'));
for(const h of added){
  const [tee,dogleg]=holeWords(h);
  assert(!unique.has(tripleKey(holeWords(h))));
  unique.add(tripleKey(holeWords(h)));
  const {receipt,live,allowed,exactCheckerSha256,liveCheckerSha256}=read('publication-receipts/'+h.id+'.json');
  assert.equal(exactCheckerSha256,exactChecker);
  assert.equal(liveCheckerSha256,liveChecker);
  const binding=authoringBinding(authoringSettings(h.settings),pool.associations[tee].ideas,{
    doglegSynonyms:pool.associations[dogleg].synonyms,existingTriples,
  });
  assert(receiptIsCurrent(receipt,binding),h.id);
  assert(allowed&&receipt.result.allowed&&live.allowed,h.id);
  for(const legs of [receipt.result.access.legs,live.access.legs]){
    assert.equal(legs.length,2);
    assert(legs.every(leg=>!leg.direct));
    assert.equal(legs[1].hypothetical_lie,true);
  }
  assert.deepEqual(receipt.result.certificate,hybridCatalogue.holes[h.id]);
  assert.equal(live.settings.breadth_eligibility.version,'authored-breadth-v1');
  assert.equal(live.settings.contact_adjustment.version,'frequency-phrases-v12');
  assert.equal(live.settings.dogleg_finish_rule.threshold,h.settings.dogleg_finish_rule.threshold);
  assert.equal(live.replay.requiredThreshold,h.settings.dogleg_finish_rule.threshold);
  assert.equal(live.replay.wordsConsidered,38128);
  assert.equal(live.replay.directFinishes,0);
}

for(const id of [kept[0],...withdrawn]){
  const selected=byId.get(id);
  const data={version:1,selected:selected.date,holes:{[id]:{
    id,bestStrokes:{strokes:4,route:['saved','route'],scoreVersion:ACTIVE_CLEVERNESS_VERSION},
    bestCleverness:{score:82,unrounded:82,version:ACTIVE_CLEVERNESS_VERSION},
  }},customHoles:[{id:'custom-unchanged',settings:{start:'saved'}}]};
  const raw=JSON.stringify(data), memory=new Map([[DAILY_KEY,raw]]);
  const store={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
  const game=new DailyGame(store,pub);
  assert.equal(memory.get(DAILY_KEY),raw);
  assert.equal(game.selected().id,id===kept[0]?id:pub.entryHoleId);
  game.save();
  const reloaded=new DailyGame(store,pub);
  assert.deepEqual(reloaded.data.holes,data.holes);
  assert.deepEqual(reloaded.data.customHoles,data.customHoles);
}
await import('../scripts/verify-breadth-selection.mjs');
console.log('Verified 26 top-500 promotions, four archive-preserving withdrawals, 30 appended holes and saved progress.');
