// Historical receipt counts replay their frozen pre-cleanup input vocabulary.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Game} from '../static/engine.mjs';
import {ACTIVE_CLEVERNESS_VERSION} from '../static/active-cleverness.mjs';
import {DailyGame,DAILY_KEY} from '../static/daily-game.mjs';
import {dailyManifest as pub} from '../static/public-manifest.mjs';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {hybridCatalogue} from '../static/hybrid-arrival-catalogue.mjs';
import {activeHoleSelection} from '../static/hole-selection-policy.mjs';
import {adminHoleOrder} from '../static/admin-hole-order.mjs';
import {isBlockedProofWord as isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
import {prepareAuthoringPool} from '../scripts/authoring-pool.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {authoringBinding,authoringSettings,receiptIsCurrent} from '../scripts/authoring-checks.mjs';

const folder='reports/top400-thirty-2026-12-18/', read=f=>JSON.parse(fs.readFileSync(folder+f));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const words=h=>[h.settings.start,h.settings.waypoint.word,h.settings.target];
const triple=h=>words(h).map(spellingIdentity).join('|');

const original=read('before.json').public, proof=read('archive-proof.json'), approved=read('reviewed-decisions.json');
const curation=read('curation.json'), kept=curation.promotedIds, withdrawn=curation.withdrawnIds, added=read('new-holes.json');
const locked=new Set([...kept,...withdrawn]);
const previousArchive=archive.holes.slice(0,proof.archiveCount);
assert.equal(proof.archiveCount,1937);
assert.equal(hash(JSON.stringify(previousArchive)),proof.archiveDefinitionsSha256);
assert.equal(archive.holes.length,1967);
assert.deepEqual(archive.holes.slice(proof.archiveCount),added);
for(const [id,digest] of Object.entries(proof.certificateHashes)){
  assert.equal(hash(JSON.stringify(hybridCatalogue.holes[id])),digest,id);
}
assert.equal(pub.holes.length,702);
assert.equal(new Set(pub.holes.map(h=>h.id)).size,702);
assert.deepEqual(pub.holes.slice(672),added);
assert.equal(pub.entryHoleId,added[0].id);
assert.equal(kept.length,25);
assert.deepEqual([...kept].sort(),approved.keep.map(n=>original.holes[n-1].id).sort());
assert.deepEqual(withdrawn,approved.remove.map(n=>original.holes[n-1].id));
assert.deepEqual(pub.holes.slice(0,672).filter(h=>!locked.has(h.id)),original.holes.filter(h=>!locked.has(h.id)));
for(const [i,id] of kept.entries()){
  const position=curation.promotionPositions[i];
  assert(position>=1&&position<=400);
  assert.deepEqual(pub.holes[position-1],original.holes.find(h=>h.id===id));
}
for(const id of withdrawn){
  assert(!pub.holes.some(h=>h.id===id));
  assert.deepEqual(previousArchive.find(h=>h.id===id),original.holes.find(h=>h.id===id));
}
assert.deepEqual(activeHoleSelection(pub).holes,pub.holes);
assert.deepEqual(adminHoleOrder(archive,pub).holes,pub.holes);
assert(pub.holes.every(h=>!words(h).some(w=>spellingIdentity(w)==='ramble')));
assert(!isBlockedPlayWord('ramble'));
const prepared=prepareAuthoringPool(previousArchive);
assert.deepEqual(prepared,read('pool.json'));
assert(!prepared.pool.includes('ramble'));
assert.equal(prepared.designSha256,hash(fs.readFileSync(folder+'design-brief.md')));
const review=read('review.json');
assert.deepEqual(review.accepted.map(r=>r.words),added.map(words));

const {e}=loadResearchModel();
const existingTriples=previousArchive.map(triple), unique=new Set(existingTriples);
const independent=[];
for(const hole of added){
  const [tee,dogleg,flag]=words(hole);
  assert(!unique.has(triple(hole)));
  unique.add(triple(hole));
  const receipt=read('publication-receipts/'+hole.id+'.json');
  const binding=authoringBinding(authoringSettings(hole.settings),prepared.associations[tee].ideas,{
    doglegSynonyms:prepared.associations[dogleg].synonyms,existingTriples,
  });
  assert(receiptIsCurrent(receipt,binding),hole.id);
  assert(receipt.result.allowed&&receipt.result.synonyms.allowed);
  assert.equal(receipt.result.access.legs.length,2);
  assert.equal(receipt.result.access.legs[1].hypothetical_lie,true);
  assert.deepEqual(receipt.result.certificate,hybridCatalogue.holes[hole.id]);
  const ref=new Game(e,tee,flag,hole.settings.threshold,hole.settings);
  ref.no_direct_completion=false;
  let maximum=null, arrivals=0;
  for(const word of e.words){
    if(isBlockedPlayWord(word)||ref.sameWord(word,tee)) continue;
    const probe=Object.assign(Object.create(Game.prototype),ref,{history:[],route:[tee],automatic_shots:[]});
    const shot=probe.submit(word);
    assert(!probe.won&&probe.automatic_shots.length===0,`Direct finish ${hole.id}/${word}`);
    if(shot.waypoint_reached){
      arrivals++;
      maximum=Math.max(maximum??-1,e.cosine(shot.scoring_word??word,flag));
    }
  }
  assert.equal(maximum,receipt.result.certificate.maximum);
  assert.equal(arrivals,receipt.result.certificate.arrivals);
  assert.equal(hole.settings.dogleg_finish_rule.threshold,Math.max(.4,(maximum??-1)+.01));
  independent.push({id:hole.id,words:[tee,dogleg,flag],vocabulary:e.words.length,maximum,arrivals,directCompletions:0});
}
const resultPath=folder+'independent-replay.json';
if(fs.existsSync(resultPath)) assert.deepEqual(independent,read('independent-replay.json'));
else fs.writeFileSync(resultPath,JSON.stringify(independent,null,2)+'\n');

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
console.log('Verified 25 scattered promotions, five archive-preserving withdrawals, 30 appended holes, saved progress and independent full-vocabulary checks.');
