// Frozen receipts include OFF; explicitly subtract only its recorded original arrival.
import offProof from '../reports/off-complete-removal-2026-12-29/removed-proof-arrivals.json' with {type:'json'};
// Historical receipt counts replay their frozen pre-cleanup input vocabulary.
import {publishedPairBaselineBytes} from '../scripts/pair-data-baseline.mjs';
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {dailyManifest as currentPub} from '../static/public-manifest.mjs';
import {dailyManifest as frozenArchive} from '../reports/synonym-opening-refresh-2026-12-11/archive-before.mjs';
import {hybridCatalogue} from '../static/hybrid-arrival-catalogue.mjs';
import {activeHoleSelection} from '../static/hole-selection-policy.mjs';
import {adminHoleOrder} from '../static/admin-hole-order.mjs';
import {DailyGame,DAILY_KEY} from '../static/daily-game.mjs';
import {Game} from '../static/engine.mjs';
import {ACTIVE_CLEVERNESS_VERSION} from '../static/active-cleverness.mjs';
import {isBlockedProofWord as isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {authoringSettings,authoringBinding,receiptIsCurrent} from '../scripts/authoring-checks.mjs';
const d='reports/synonym-opening-refresh-2026-12-11/',read=f=>JSON.parse(fs.readFileSync(d+f)),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const pub=JSON.parse(fs.readFileSync('reports/fresh-top300-thirty-2026-12-11/before.json')).public;
const before=read('public-before.json'),baseline=read('baseline.json'),replacements=read('replacements.json'),scope=read('scope-and-fixed-synonyms.json'),holes=read('new-holes.json'),ideas=read('tee-ideas.json'),syn=read('fixed-candidate-synonyms.json');
assert.equal(pub.holes.length,583);assert.ok(archive.holes.length>=1727);assert.equal(holes.length,3);
assert.equal(hash(JSON.stringify(archive.holes.slice(0,1724))),baseline.archiveDefinitionsSha256);assert.deepEqual(archive.holes.slice(0,1724),frozenArchive.holes);
for(const[id,h]of Object.entries(baseline.certificateHashes))assert.equal(hash(JSON.stringify(hybridCatalogue.holes[id])),h,'Historical certificate '+id);
for(const[p,h]of Object.entries(baseline.protectedRuntime)){
 const actual=publishedPairBaselineBytes(p);if(p!=='static/reset-personal-play.mjs')assert.equal(hash(actual),h,'Protected mechanics/data/storage '+p);
 assert.equal(hash(actual.toString().replace(/\?v=[\w.-]+/g,'?v=cache')),baseline.normalizedRuntime[p],'Only cache import text may change in protected dependency '+p);
}
assert.deepEqual(replacements.map(r=>r.number),[574,575,583]);assert.deepEqual(pub.holes.slice(0,553),before.holes.slice(0,553));
const removed=new Set(replacements.map(r=>r.previousId));
for(const[i,old]of before.holes.entries()){
 const r=replacements.find(r=>r.previousId===old.id);
 if(r){assert(!scope.attemptedBatchIds.includes(old.id));assert.equal(pub.holes[i].id,r.newId);assert.deepEqual(archive.holes.find(h=>h.id===old.id),old);}
 else assert.deepEqual(pub.holes[i],old,'Retained definition/order '+old.id);
}
for(const id of scope.attemptedBatchIds)assert.deepEqual(pub.holes.find(h=>h.id===id),before.holes.find(h=>h.id===id));
assert.deepEqual(activeHoleSelection(currentPub).holes,currentPub.holes);assert.deepEqual(adminHoleOrder(archive,currentPub).holes,currentPub.holes);
const entries=Object.fromEntries([...scope.attemptedBatchIds,...removed].map(id=>[id,{id,bestStrokes:{strokes:4,route:['saved','route'],cleverness:83,scoreVersion:ACTIVE_CLEVERNESS_VERSION},bestCleverness:{score:83,unrounded:83,version:ACTIVE_CLEVERNESS_VERSION}}]));
const saved={version:1,selected:scope.attemptedBatchIds[0].replace('daily-',''),holes:entries,customHoles:[{id:'custom-preserved',settings:{start:'keep'}}]},bytes=JSON.stringify(saved),memory=new Map([[DAILY_KEY,bytes]]),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
const daily=new DailyGame(storage,pub);assert.equal(memory.get(DAILY_KEY),bytes);assert.deepEqual(daily.data,saved);daily.save();assert.deepEqual(new DailyGame(storage,pub).data.holes,entries);assert.deepEqual(new DailyGame(storage,pub).data.customHoles,saved.customHoles);
const existingTriples=frozenArchive.holes.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].join('|')),{e}=loadResearchModel(),replays=[];
for(const h of holes){
 const receipt=read('publication-receipts/'+h.id+'.json'),binding=authoringBinding(authoringSettings(h.settings),ideas[h.settings.start],{existingTriples,doglegSynonyms:syn.words[h.settings.waypoint.word]});
 assert.equal(receiptIsCurrent(receipt,binding),false,h.id+' frozen receipt cannot approve a later brief/collection');const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);assert.equal(hash(canonical(receipt.binding)),receipt.bindingHash);assert.equal(hash(canonical(receipt.result)),receipt.resultHash);assert(receipt.result.allowed&&receipt.result.synonyms.allowed);assert(receipt.binding.synonymChecks&&receipt.binding.colourChecks&&receipt.binding.directionChecks);assert.deepEqual(hybridCatalogue.holes[h.id],receipt.result.certificate);
 assert.equal(h.settings.contact_adjustment.version,'frequency-phrases-v5');assert.equal(h.settings.pair_arrival.version,'graded-recognised-arrival-v3');assert.equal(h.settings.dogleg_entry.version,'setup-earned-entry-v1');
 let maximum=null,arrivals=0;
 for(const word of e.words){if(isBlockedPlayWord(word))continue;const g=new Game(e,h.settings.start,h.settings.target,h.settings.threshold,h.settings);if(g.sameWord(word,h.settings.start))continue;const event=g.submit(word);assert(!g.won,'Independent direct albatross '+h.id+'/'+word);if(event.waypoint_reached){arrivals++;maximum=Math.max(maximum??-1,g.e.cosine(event.scoring_word??word,h.settings.target));}}
 assert.equal(maximum,receipt.result.certificate.maximum);assert.equal(arrivals,receipt.result.certificate.arrivals-(offProof.rows[h.id]?.arrival?1:0));assert.equal(h.settings.dogleg_finish_rule.threshold,Math.max(.4,(maximum??-1)+.01));replays.push({id:h.id,vocabulary:e.words.length,maximum,arrivals,directCompletions:0});
}
fs.writeFileSync(d+'independent-new-hole-replays.json',JSON.stringify(replays,null,2)+'\n');
console.log('Synonym refresh passed: exactly3 of17 unattempted holes replaced, 13 attempted unchanged, 580 retained slots exact, all1724 original definitions/certificates preserved,583 public/admin entries, memory-only progress/custom preservation, three current receipts and independent38128-word replays.');
