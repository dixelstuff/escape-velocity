// Historical receipt counts replay their frozen pre-cleanup input vocabulary.
import path from 'node:path';
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {dailyManifest as currentPub} from '../static/public-manifest.mjs';
import {hybridCatalogue} from '../static/hybrid-arrival-catalogue.mjs';
import {activeHoleSelection} from '../static/hole-selection-policy.mjs';
import {adminHoleOrder} from '../static/admin-hole-order.mjs';
import {DailyGame,DAILY_KEY} from '../static/daily-game.mjs';
import {ACTIVE_CLEVERNESS_VERSION} from '../static/active-cleverness.mjs';
import {Game} from '../static/engine.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
import {isBlockedProofWord as isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {authoringBinding,authoringSettings,receiptIsCurrent} from '../scripts/authoring-checks.mjs';
const D='reports/visible-reading-thirty-2026-12-16/',read=f=>JSON.parse(fs.readFileSync(D+f)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const nextRelease=JSON.parse(fs.readFileSync('reports/flow-replacement-thirty-2026-12-17/before.json')),pub=nextRelease.public;
const previousBindings=JSON.parse(fs.readFileSync('reports/flow-replacement-thirty-2026-12-17/publication-before-files.json'));
const b=read('before.json'),c=read('curation.json'),baseline=read('preserved-baseline.json'),holes=read('new-holes.json'),bank=read('fixed-word-associations.json'),pool=read('pool.json'),review=read('review.json');
// The older collection and brief are frozen; current selection is tested separately.
const scopeOverlay=read('pair-scope-overlay.json');
for(const row of Object.values(scopeOverlay.files)){assert(!path.isAbsolute(row.baseline));assert(fs.existsSync(row.baseline));}
const wf=scopeOverlay.files['.github/workflows/pages.yml'];assert.equal(sha(fs.readFileSync(wf.baseline)),wf.baselineSha256);
assert.equal(fs.readFileSync('reports/flow-replacement-thirty-2026-12-17/workflow-before.yml','utf8').replace('          node tests/test_visible_reading_thirty.mjs\n',''),fs.readFileSync(wf.baseline,'utf8'));
execFileSync('python3',[D+'nominate.py','--verify']);
assert.equal(sha(fs.readFileSync(D+'design-brief.md')),pool.designSha256);
assert.equal(pub.holes.length,677);assert(archive.holes.length>=1877);assert.equal(holes.length,30);
assert.equal(sha(JSON.stringify(archive.holes.slice(0,1847))),baseline.archiveDefinitionsSha256);
for(const[id,hash]of Object.entries(baseline.certificateHashes))assert.equal(sha(JSON.stringify(hybridCatalogue.holes[id])),hash,'Historical certificate '+id);
for(const[p,hash]of Object.entries(baseline.protectedRuntime)){
 const bytes=fs.readFileSync(p);if(p!=='static/reset-personal-play.mjs')assert.equal(sha(bytes),hash,'Protected runtime/data '+p);
 assert.equal(sha(bytes.toString().replace(/\?v=[\w.-]+/g,'?v=cache')),baseline.normalizedRuntime[p]);
}
assert.equal(c.promotedIds.length,23);assert.equal(c.withdrawnIds.length,7);assert.equal(c.unratedIds.length,0);
assert.deepEqual(pub.holes.slice(0,647),c.retainedPublic.holes);assert.deepEqual(pub.holes.slice(647),holes);assert.equal(pub.entryHoleId,holes[0].id);assert.deepEqual(pub.holes.slice(0,4),b.public.holes.slice(0,4));
assert.deepEqual(pub.holes.find(h=>h.id==='daily-2031-06-13'),b.public.holes.find(h=>h.id==='daily-2031-06-13'));
for(const[i,id]of c.promotedIds.entries()){assert.equal(pub.holes[c.promotionPositions[i]-1].id,id);assert(c.promotionPositions[i]<=300);assert.deepEqual(pub.holes.find(h=>h.id===id),b.public.holes.find(h=>h.id===id));}
for(const id of c.withdrawnIds){assert(!pub.holes.some(h=>h.id===id));assert.deepEqual(archive.holes.find(h=>h.id===id),b.public.holes.find(h=>h.id===id));}
const moved=new Set([...c.promotedIds,...c.withdrawnIds]);assert.deepEqual(pub.holes.slice(0,647).filter(h=>!moved.has(h.id)),b.public.holes.filter(h=>!moved.has(h.id)),'Unrelated retained order exact');
assert.deepEqual(activeHoleSelection(currentPub).holes,currentPub.holes);assert.deepEqual(adminHoleOrder(archive,currentPub).holes,currentPub.holes);
for(const n of review.accepted){const row=review.records.find(r=>r.candidate===n);assert(row.allowed);assert(row.editorialReason.startsWith('Accept:'));assert(row.forwardHits>=3);}
assert.deepEqual(c.promotionEvidence.filter(r=>r.explicitHard).map(r=>r.number),[99,255]);assert.equal(c.promotionEvidence.filter(r=>r.strokes===3).length,4);assert.equal(c.promotionEvidence.filter(r=>r.strokes===4).length,19);
const records=Object.fromEntries([...c.promotedIds,...c.withdrawnIds,...c.unratedIds].map(id=>[id,{id,bestStrokes:{strokes:4,route:['saved','route'],cleverness:83,scoreVersion:ACTIVE_CLEVERNESS_VERSION},bestCleverness:{score:83,unrounded:83,version:ACTIVE_CLEVERNESS_VERSION}}]));
const saved={version:1,selected:c.withdrawnIds[0].replace('daily-',''),holes:records,customHoles:[{id:'custom-kept',settings:{start:'untouched'}}]},bytes=JSON.stringify(saved),memory=new Map([[DAILY_KEY,bytes]]),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
const daily=new DailyGame(storage,currentPub);assert.equal(memory.get(DAILY_KEY),bytes);assert.deepEqual(daily.data,saved);assert.equal(daily.selected().id,currentPub.entryHoleId);assert.equal(daily.definition(saved.selected),undefined);daily.save();assert.deepEqual(new DailyGame(storage,currentPub).data.holes,records);assert.deepEqual(new DailyGame(storage,currentPub).data.customHoles,saved.customHoles);assert.deepEqual(daily.available().map(h=>h.id),currentPub.holes.map(h=>h.id));
const endpointCounts=new Map();for(const h of holes)for(const w of [h.settings.start,h.settings.waypoint.word,h.settings.target])endpointCounts.set(w,(endpointCounts.get(w)??0)+1);
assert.deepEqual(Object.fromEntries([...endpointCounts].filter(([,n])=>n>1)),review.freshness.repeats);
for(const w of pool.pool){const k=spellingIdentity(w);assert.equal(pool.endpointUses[w].wholeArchive,b.archiveEndpointCounts[k]??0);assert.equal(pool.endpointUses[w].recent90Holes,b.recentEndpointCounts[k]??0);}
const newKeys=holes.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));assert.equal(new Set(newKeys).size,30);
const existingTriples=archive.holes.slice(0,1847).map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|')),{e}=loadResearchModel(),replays=[];
for(const h of holes){
 const receipt=read('publication-receipts/'+h.id+'.json'),binding=authoringBinding(authoringSettings(h.settings),bank[h.settings.start].ideas,{existingTriples,doglegSynonyms:bank[h.settings.waypoint.word].synonyms,designFile:D+'design-brief.md'});
 for(const [file,digest] of Object.entries(previousBindings))if(file in binding.bindings)binding.bindings[file]=digest;
 assert(receiptIsCurrent(receipt,binding),h.id+' current v11 authoring receipt');assert(receipt.result.allowed&&receipt.result.synonyms.allowed);assert(receipt.binding.synonymChecks&&receipt.binding.colourChecks&&receipt.binding.directionChecks);assert.deepEqual(hybridCatalogue.holes[h.id],receipt.result.certificate);
 assert.equal(h.settings.contact_adjustment.version,'frequency-phrases-v10');assert.equal(h.settings.pair_arrival.version,'graded-recognised-arrival-v8');assert.equal(h.settings.dogleg_entry.version,'setup-earned-entry-v6');
 let maximum=null,arrivals=0;
 for(const word of e.words){if(isBlockedPlayWord(word))continue;const g=new Game(e,h.settings.start,h.settings.target,h.settings.threshold,h.settings);if(g.sameWord(word,h.settings.start))continue;const event=g.submit(word);assert(!g.won,'Independent direct albatross '+h.id+'/'+word);if(event.waypoint_reached){arrivals++;maximum=Math.max(maximum??-1,g.e.cosine(event.scoring_word??word,h.settings.target));}}
 assert.equal(maximum,receipt.result.certificate.maximum);assert.equal(arrivals,receipt.result.certificate.arrivals);assert.equal(h.settings.dogleg_finish_rule.threshold,Math.max(.4,(maximum??-1)+.01));replays.push({id:h.id,words:[h.settings.start,h.settings.waypoint.word,h.settings.target],vocabulary:e.words.length,maximum,arrivals,directCompletions:0});
}
assert.deepEqual(replays,read('independent-replay.json')); // Historical evidence stays immutable.
console.log('Visible-reading thirty passed:23 promotions/top300, seven withdrawals,647 retained plus30 appended648–677,1847 old definitions/certificates exact, current v11 MD/seed/receipts,30 independent Game enumerations, and memory-only progress/custom preservation.');
