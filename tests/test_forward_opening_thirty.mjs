// Frozen receipts include OFF; explicitly subtract only its recorded original arrival.
import offProof from '../reports/off-complete-removal-2026-12-29/removed-proof-arrivals.json' with {type:'json'};
// Historical receipt counts replay their frozen pre-cleanup input vocabulary.
import {matchesV5PublicationReceipt} from './historical-authoring-receipt.mjs';

import {publishedPairBaselineBytes} from '../scripts/pair-data-baseline.mjs';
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
import {authoringBinding,authoringSettings} from '../scripts/authoring-checks.mjs';
const D='reports/forward-opening-thirty-2026-12-12/',read=f=>JSON.parse(fs.readFileSync(D+f)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const pub=JSON.parse(fs.readFileSync('reports/familiar-forward-thirty-2026-12-13/before.json')).public;
const b=read('before.json'),c=read('curation.json'),baseline=read('preserved-baseline.json'),holes=read('new-holes.json'),bank=read('fixed-word-associations.json'),pool=read('pool.json'),review=read('review.json');
execFileSync('python3',[D+'nominate.py','--verify']);
assert.equal(sha(fs.readFileSync(D+'design-brief.md')),pool.designSha256);
assert.equal(pub.holes.length,607);assert.ok(archive.holes.length>=1787);assert.equal(holes.length,30);
assert.equal(sha(JSON.stringify(archive.holes.slice(0,1757))),baseline.archiveDefinitionsSha256);
for(const[id,hash]of Object.entries(baseline.certificateHashes))assert.equal(sha(JSON.stringify(hybridCatalogue.holes[id])),hash,'Historical certificate '+id);
for(const[p,hash]of Object.entries(baseline.protectedRuntime)){
 const bytes=publishedPairBaselineBytes(p);if(p!=='static/reset-personal-play.mjs')assert.equal(sha(bytes),hash,'Protected runtime/data '+p);
 assert.equal(sha(bytes.toString().replace(/\?v=[\w.-]+/g,'?v=cache')),baseline.normalizedRuntime[p]);
}
assert.equal(c.promotedIds.length,1);assert.equal(c.withdrawnIds.length,30);assert.equal(c.unratedIds.length,1);
assert.deepEqual(pub.holes.slice(0,577),c.retainedPublic.holes);assert.deepEqual(pub.holes.slice(577),holes);assert.equal(pub.entryHoleId,holes[0].id);assert.deepEqual(pub.holes.slice(0,4),b.public.holes.slice(0,4));
assert.deepEqual(pub.holes.find(h=>h.id===c.unratedIds[0]),b.public.holes.find(h=>h.id===c.unratedIds[0]));assert.equal(pub.holes[149].id,'daily-2031-06-13');assert.equal(read('trust-rating.json').enjoyment,4);
for(const[i,id]of c.promotedIds.entries()){assert.equal(pub.holes[c.promotionPositions[i]-1].id,id);assert(c.promotionPositions[i]<=300);assert.deepEqual(pub.holes.find(h=>h.id===id),b.public.holes.find(h=>h.id===id));}
for(const id of c.withdrawnIds){assert(!pub.holes.some(h=>h.id===id));assert.deepEqual(archive.holes.find(h=>h.id===id),b.public.holes.find(h=>h.id===id));}
const moved=new Set([...c.promotedIds,...c.withdrawnIds]);assert.deepEqual(pub.holes.slice(0,577).filter(h=>!moved.has(h.id)),b.public.holes.filter(h=>!moved.has(h.id)),'Unrelated retained order exact');
assert.deepEqual(activeHoleSelection(currentPub).holes,currentPub.holes);assert.deepEqual(adminHoleOrder(archive,currentPub).holes,currentPub.holes);
for(const n of review.accepted){const row=review.records.find(r=>r.candidate===n);assert(row.allowed);assert(row.editorialReason.startsWith('Accept:'));assert(row.forwardHits>=3);}
const records=Object.fromEntries([...c.promotedIds,...c.withdrawnIds,...c.unratedIds].map(id=>[id,{id,bestStrokes:{strokes:4,route:['saved','route'],cleverness:83,scoreVersion:ACTIVE_CLEVERNESS_VERSION},bestCleverness:{score:83,unrounded:83,version:ACTIVE_CLEVERNESS_VERSION}}]));
const saved={version:1,selected:holes[0].date,holes:records,customHoles:[{id:'custom-kept',settings:{start:'untouched'}}]},bytes=JSON.stringify(saved),memory=new Map([[DAILY_KEY,bytes]]),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
const daily=new DailyGame(storage,currentPub);assert.equal(memory.get(DAILY_KEY),bytes);assert.deepEqual(daily.data,saved);daily.save();assert.deepEqual(new DailyGame(storage,currentPub).data.holes,records);assert.deepEqual(new DailyGame(storage,currentPub).data.customHoles,saved.customHoles);assert.equal(daily.available().length,currentPub.holes.length);
const endpointCounts=new Map();for(const h of holes)for(const w of [h.settings.start,h.settings.waypoint.word,h.settings.target])endpointCounts.set(w,(endpointCounts.get(w)??0)+1);
assert.deepEqual(Object.fromEntries([...endpointCounts].filter(([,n])=>n>1)),review.freshness.repeats);
for(const w of pool.pool){const k=spellingIdentity(w);assert.equal(pool.endpointUses[w].wholeArchive,b.archiveEndpointCounts[k]??0);assert.equal(pool.endpointUses[w].recent90Holes,b.recentEndpointCounts[k]??0);}
const existingTriples=archive.holes.slice(0,1757).map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|')),{e}=loadResearchModel(),replays=[];
for(const h of holes){
 const receipt=read('publication-receipts/'+h.id+'.json'),binding=authoringBinding(authoringSettings(h.settings),bank[h.settings.start].ideas,{existingTriples,doglegSynonyms:bank[h.settings.waypoint.word].synonyms});
 // Preserve the preceding publication receipt; the new data revision is independently fully certified.
 const published=JSON.parse(fs.readFileSync('reports/pair-data-release-2026-12-12/baseline-authoring.json'));assert.equal(published.commit,'3b74e55d9c14ae87b35d8ea5b3943e188c17de71');
 const historicalBinding={...binding,designSha256:sha(fs.readFileSync(D+'design-brief.md')),bindings:published.bindings,settings:{...binding.settings,contact_adjustment:h.settings.contact_adjustment,pair_arrival:h.settings.pair_arrival}};
 assert(matchesV5PublicationReceipt(receipt,historicalBinding),h.id+' preceding published receipt');assert(receipt.result.allowed&&receipt.result.synonyms.allowed);assert(receipt.binding.synonymChecks&&receipt.binding.colourChecks&&receipt.binding.directionChecks);assert.deepEqual(hybridCatalogue.holes[h.id],receipt.result.certificate);
 assert.equal(h.settings.contact_adjustment.version,'frequency-phrases-v5');assert.equal(h.settings.pair_arrival.version,'graded-recognised-arrival-v3');assert.equal(h.settings.dogleg_entry.version,'setup-earned-entry-v1');
 let maximum=null,arrivals=0;
 for(const word of e.words){if(isBlockedPlayWord(word))continue;const g=new Game(e,h.settings.start,h.settings.target,h.settings.threshold,h.settings);if(g.sameWord(word,h.settings.start))continue;const event=g.submit(word);assert(!g.won,'Independent direct albatross '+h.id+'/'+word);if(event.waypoint_reached){arrivals++;maximum=Math.max(maximum??-1,g.e.cosine(event.scoring_word??word,h.settings.target));}}
 assert.equal(maximum,receipt.result.certificate.maximum);assert.equal(arrivals,receipt.result.certificate.arrivals-(offProof.rows[h.id]?.arrival?1:0));assert.equal(h.settings.dogleg_finish_rule.threshold,Math.max(.4,(maximum??-1)+.01));replays.push({id:h.id,words:[h.settings.start,h.settings.waypoint.word,h.settings.target],vocabulary:e.words.length,maximum,arrivals,directCompletions:0});
}
fs.writeFileSync(D+'independent-replay.json',JSON.stringify(replays,null,2)+'\n');
console.log('Forward opening replacements passed:30 withdrawals, TRUST4 at150, new30 at578–607,1757 old definitions/certificates preserved,607 public/admin, bound current receipts, frozen seed and30 independent full-vocabulary replays; memory-only progress preserved.');
