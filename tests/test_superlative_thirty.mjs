import {publishedCcBaselineBytes} from '../scripts/cc-pair-baseline.mjs';
import path from 'node:path';
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {dailyManifest as pub} from '../static/public-manifest.mjs';
import {hybridCatalogue} from '../static/hybrid-arrival-catalogue.mjs';
import {activeHoleSelection} from '../static/hole-selection-policy.mjs';
import {adminHoleOrder} from '../static/admin-hole-order.mjs';
import {DailyGame,DAILY_KEY} from '../static/daily-game.mjs';
import {ACTIVE_CLEVERNESS_VERSION} from '../static/active-cleverness.mjs';
import {Game} from '../static/engine.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
import {isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {authoringBinding,authoringSettings,receiptIsCurrent} from '../scripts/authoring-checks.mjs';
const D='reports/superlative-thirty-2026-12-14/',read=f=>JSON.parse(fs.readFileSync(D+f)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const b=read('before.json'),c=read('curation.json'),baseline=read('preserved-baseline.json'),holes=read('new-holes.json'),bank=read('fixed-word-associations.json'),pool=read('pool.json'),review=read('review.json');
// Deployment paths must survive moving the checkout to a different machine.
const pointer=JSON.parse(fs.readFileSync('reports/hole-certification/current.json'));
if(pointer.certificationRoot.startsWith('reports/cc-pair-release-2026-12-16')){assert(['reports/cc-pair-release-2026-12-16','reports/cc-pair-release-2026-12-16/rollback-audits'].includes(pointer.certificationRoot));assert.equal(pointer.entryRoot,pointer.certificationRoot);assert.equal(pointer.scopeOverlay,undefined);}else{assert.equal(pointer.certificationRoot,D+'audits');assert.equal(pointer.entryRoot,D+'audits');assert.equal(pointer.scopeOverlay,D+'pair-scope-overlay.json');}
const scopeOverlay=JSON.parse(fs.readFileSync(pointer.scopeOverlay??D+'pair-scope-overlay.json'));
for(const row of Object.values(scopeOverlay.files)){assert(!path.isAbsolute(row.baseline),'Repository-relative frozen scope baseline');assert(fs.existsSync(row.baseline));}
execFileSync('python3',[D+'nominate.py','--verify']);
assert.equal(sha(fs.readFileSync('LEVEL_DESIGN.md')),pool.designSha256);
assert.equal(sha(fs.readFileSync(D+'design-brief.md')),pool.designSha256);
assert.equal(pub.holes.length,654);assert.equal(archive.holes.length,1847);assert.equal(holes.length,30);
assert.equal(sha(JSON.stringify(archive.holes.slice(0,1817))),baseline.archiveDefinitionsSha256);
for(const[id,hash]of Object.entries(baseline.certificateHashes))assert.equal(sha(JSON.stringify(hybridCatalogue.holes[id])),hash,'Historical certificate '+id);
for(const[p,hash]of Object.entries(baseline.protectedRuntime)){
 const bytes=publishedCcBaselineBytes(p);if(p!=='static/reset-personal-play.mjs')assert.equal(sha(bytes),hash,'Protected runtime/data '+p);
 assert.equal(sha(bytes.toString().replace(/\?v=[\w.-]+/g,'?v=cache')),baseline.normalizedRuntime[p]);
}
assert.equal(c.promotedIds.length,24);assert.equal(c.withdrawnIds.length,6);assert.equal(c.unratedIds.length,0);
assert.deepEqual(pub.holes.slice(0,624),c.retainedPublic.holes);assert.deepEqual(pub.holes.slice(624),holes);assert.equal(pub.entryHoleId,holes[0].id);assert.deepEqual(pub.holes.slice(0,4),b.public.holes.slice(0,4));
assert.deepEqual(pub.holes.find(h=>h.id==='daily-2031-06-13'),b.public.holes.find(h=>h.id==='daily-2031-06-13'));
for(const[i,id]of c.promotedIds.entries()){assert.equal(pub.holes[c.promotionPositions[i]-1].id,id);assert(c.promotionPositions[i]<=300);assert.deepEqual(pub.holes.find(h=>h.id===id),b.public.holes.find(h=>h.id===id));}
for(const id of c.withdrawnIds){assert(!pub.holes.some(h=>h.id===id));assert.deepEqual(archive.holes.find(h=>h.id===id),b.public.holes.find(h=>h.id===id));}
const moved=new Set([...c.promotedIds,...c.withdrawnIds]);assert.deepEqual(pub.holes.slice(0,624).filter(h=>!moved.has(h.id)),b.public.holes.filter(h=>!moved.has(h.id)),'Unrelated retained order exact');
assert.deepEqual(activeHoleSelection(pub).holes,pub.holes);assert.deepEqual(adminHoleOrder(archive,pub).holes,pub.holes);
for(const n of review.accepted){const row=review.records.find(r=>r.candidate===n);assert(row.allowed);assert(row.editorialReason.startsWith('Accept:'));assert(row.forwardHits>=3);}
assert.deepEqual(c.promotionEvidence.filter(r=>r.explicitEasy).map(r=>r.number),[80,176,248]);assert.equal(c.promotionEvidence.filter(r=>r.strokes===3).length,2);assert.equal(c.promotionEvidence.filter(r=>r.strokes===4).length,22);
const records=Object.fromEntries([...c.promotedIds,...c.withdrawnIds,...c.unratedIds].map(id=>[id,{id,bestStrokes:{strokes:4,route:['saved','route'],cleverness:83,scoreVersion:ACTIVE_CLEVERNESS_VERSION},bestCleverness:{score:83,unrounded:83,version:ACTIVE_CLEVERNESS_VERSION}}]));
const saved={version:1,selected:c.withdrawnIds[0].replace('daily-',''),holes:records,customHoles:[{id:'custom-kept',settings:{start:'untouched'}}]},bytes=JSON.stringify(saved),memory=new Map([[DAILY_KEY,bytes]]),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
const daily=new DailyGame(storage,pub);assert.equal(memory.get(DAILY_KEY),bytes);assert.deepEqual(daily.data,saved);assert.equal(daily.selected().id,pub.entryHoleId);assert.equal(daily.definition(saved.selected),undefined);daily.save();assert.deepEqual(new DailyGame(storage,pub).data.holes,records);assert.deepEqual(new DailyGame(storage,pub).data.customHoles,saved.customHoles);assert.equal(daily.available().length,654);
const endpointCounts=new Map();for(const h of holes)for(const w of [h.settings.start,h.settings.waypoint.word,h.settings.target])endpointCounts.set(w,(endpointCounts.get(w)??0)+1);
assert.deepEqual(Object.fromEntries([...endpointCounts].filter(([,n])=>n>1)),review.freshness.repeats);
for(const w of pool.pool){const k=spellingIdentity(w);assert.equal(pool.endpointUses[w].wholeArchive,b.archiveEndpointCounts[k]??0);assert.equal(pool.endpointUses[w].recent90Holes,b.recentEndpointCounts[k]??0);}
const newKeys=holes.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));assert.equal(new Set(newKeys).size,30);
const existingTriples=archive.holes.slice(0,1817).map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|')),{e}=loadResearchModel(),replays=[];
for(const h of holes){
 const receipt=read('publication-receipts/'+h.id+'.json'),binding=authoringBinding(authoringSettings(h.settings),bank[h.settings.start].ideas,{existingTriples,doglegSynonyms:bank[h.settings.waypoint.word].synonyms});
 const original=JSON.parse(fs.readFileSync('reports/cc-pair-release-2026-12-16/baseline-authoring.json'));assert(receiptIsCurrent(receipt,{...binding,bindings:original.bindings,settings:{...binding.settings,contact_adjustment:h.settings.contact_adjustment,pair_arrival:h.settings.pair_arrival}}),h.id+' frozen v8 receipt');assert(receipt.result.allowed&&receipt.result.synonyms.allowed);assert(receipt.binding.synonymChecks&&receipt.binding.colourChecks&&receipt.binding.directionChecks);assert.deepEqual(hybridCatalogue.holes[h.id],receipt.result.certificate);
 assert.equal(h.settings.contact_adjustment.version,'frequency-phrases-v7');assert.equal(h.settings.pair_arrival.version,'graded-recognised-arrival-v5');assert.equal(h.settings.dogleg_entry.version,'setup-earned-entry-v3');
 let maximum=null,arrivals=0;
 for(const word of e.words){if(isBlockedPlayWord(word))continue;const g=new Game(e,h.settings.start,h.settings.target,h.settings.threshold,h.settings);if(g.sameWord(word,h.settings.start))continue;const event=g.submit(word);assert(!g.won,'Independent direct albatross '+h.id+'/'+word);if(event.waypoint_reached){arrivals++;maximum=Math.max(maximum??-1,g.e.cosine(event.scoring_word??word,h.settings.target));}}
 assert.equal(maximum,receipt.result.certificate.maximum);assert.equal(arrivals,receipt.result.certificate.arrivals);assert.equal(h.settings.dogleg_finish_rule.threshold,Math.max(.4,(maximum??-1)+.01));replays.push({id:h.id,words:[h.settings.start,h.settings.waypoint.word,h.settings.target],vocabulary:e.words.length,maximum,arrivals,directCompletions:0});
}
fs.writeFileSync(D+'independent-replay.json',JSON.stringify(replays,null,2)+'\n');
console.log('Current design thirty passed:24 promotions in top300, six withdrawals,624 retained plus30 appended625–654,1817 old definitions/certificates exact, current MD/seed/receipts,30 independent full-vocabulary Game replays, memory-only progress/custom preservation.');
