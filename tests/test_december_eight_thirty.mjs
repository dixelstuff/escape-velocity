// Frozen receipts include OFF; explicitly subtract only its recorded original arrival.
import offProof from '../reports/off-complete-removal-2026-12-29/removed-proof-arrivals.json' with {type:'json'};
// Historical receipt counts replay their frozen pre-cleanup input vocabulary.
import {execFileSync} from 'node:child_process';import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {Game} from '../static/engine.mjs';import {dailyManifest as archive} from '../static/daily-manifest.mjs';import {dailyManifest as currentPub} from '../static/public-manifest.mjs';import {hybridCatalogue as catalogue} from '../static/hybrid-arrival-catalogue.mjs';import {hybridCatalogue as oldCatalogue} from '../reports/december-eight-thirty/catalogue-before.mjs';import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';import {DailyGame,DAILY_KEY} from '../static/daily-game.mjs';import {authoringBinding,authoringSettings,receiptIsCurrent} from '../scripts/authoring-checks.mjs';import {spellingIdentity} from '../static/spelling-equivalence.mjs';import {isBlockedProofWord as isBlockedPlayWord} from '../static/playable-vocabulary.mjs';import {certifiedCollection as historicalCertifiedCollection} from '../static/hybrid-arrival-collection.mjs';import {adminHoleOrder as historicalAdminOrder} from '../static/admin-hole-order.mjs';
const d='reports/december-eight-thirty/',read=f=>JSON.parse(fs.readFileSync(d+f)),b=read('before.json'),c=read('curation.json'),holes=read('new-holes.json'),review=read('review.json'),ideas=read('tee-ideas.json'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
const historicalReceiptIntegrity=r=>r.version===r.binding.version&&r.bindingHash===sha(canonical(r.binding))&&r.resultHash===sha(canonical(r.result));
// This batch is now historical; preserve its frozen public view and receipt scope.
const pub={...b.public,holes:[...c.retainedPublic.holes,...holes]};
execFileSync('python3',[d+'nominate.py','--verify']);assert.equal(sha(fs.readFileSync(d+'design-brief.md')),read('pool.json').designSha256);
assert.equal(sha(JSON.stringify(archive.holes.slice(0,b.archiveCount))),b.archivePrefixSha);assert.deepEqual(archive.holes.slice(b.archiveCount,b.archiveCount+30),holes);assert.ok(archive.holes.length>=1634);assert.equal(pub.holes.length,901);assert.equal(holes.length,30);assert.deepEqual(pub.holes.slice(0,871),c.retainedPublic.holes);assert.deepEqual(pub.holes.slice(871),holes);assert.equal(pub.entryHoleId,b.public.entryHoleId);assert.deepEqual(certifiedCollection(pub).holes.map(h=>h.id),pub.holes.map(h=>h.id));
assert.equal(c.promotedIds.length,24);assert.equal(c.withdrawnPublicIds.length,3);assert.equal(c.watchIds.length,3);
for(const [i,id] of c.promotedIds.entries()){assert.equal(pub.holes[c.promotionPositions[i]-1].id,id);assert.ok(c.promotionPositions[i]<=250);}
for(const id of c.withdrawnPublicIds){assert.ok(!pub.holes.some(h=>h.id===id));assert.deepEqual(archive.holes.find(h=>h.id===id),b.public.holes.find(h=>h.id===id));}
const moved=new Set([...c.promotedIds,...c.withdrawnPublicIds]);assert.deepEqual(pub.holes.slice(0,871).filter(h=>!moved.has(h.id)),b.public.holes.filter(h=>!moved.has(h.id)),'All other retained holes preserve relative order');
assert.deepEqual(adminHoleOrder(archive,certifiedCollection(pub)).holes.slice(0,901).map(h=>h.id),pub.holes.map(h=>h.id));
for(const[id,cert]of Object.entries(oldCatalogue.holes))assert.deepEqual(catalogue.holes[id],cert,'Historical certificate changed: '+id);

const {e}=loadResearchModel(),existingTriples=archive.holes.slice(0,b.archiveCount).map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));
for(const[i,h]of holes.entries()){
 const original=read('receipts/'+review.accepted[i]+'.json'),receipt=JSON.parse(fs.readFileSync('reports/reviewed-pairs-846-release-2026-12-08/authoring-receipts/'+review.accepted[i]+'.json')),s=h.settings;assert.deepEqual(receipt.result,original.result,'Pair release preserves original authoring outcomes');assert.ok(receipt.result.allowed);assert.equal(receipt.binding.colourChecks,true);assert.equal(receipt.version,'full-game-authoring-v3-colour-patterns');assert.ok(receipt.result.opening.colours.enabled);assert.ok(historicalReceiptIntegrity(receipt),h.id+' historical receipt integrity');assert.deepEqual(catalogue.holes[h.id],receipt.result.certificate);
 let maximum=null,arrivals=0;for(const word of e.words){if(isBlockedPlayWord(word))continue;const g=new Game(e,s.start,s.target,s.threshold,s);if(g.sameWord(word,s.start))continue;const event=g.submit(word);assert.equal(g.won,false,h.id+'/'+word+' direct completion');if(!event.waypoint_reached)continue;arrivals++;maximum=Math.max(maximum??-1,g.e.cosine(event.scoring_word??word,s.target));}
 assert.equal(maximum,receipt.result.certificate.maximum);assert.equal(arrivals,receipt.result.certificate.arrivals-(offProof.rows[h.id]?.arrival?1:0));assert.ok(maximum===null||maximum<.5);assert.equal(s.dogleg_finish_rule.threshold,Math.max(.4,(maximum??0)+.01));
}
// Isolated persistence includes publicly withdrawn holes and reordered promotions.
const records=Object.fromEntries([...c.promotedIds,...c.withdrawnPublicIds,...c.watchIds].map(id=>[id,{id,bestStrokes:{strokes:4,route:['tee','retained','flag']}}])),memory=new Map([[DAILY_KEY,JSON.stringify({version:1,holes:records})]]),store={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};const game=new DailyGame(store,pub);assert.deepEqual(game.data.holes,records);game.save();assert.deepEqual(new DailyGame(store,pub).data.holes,records);
console.log('December eight: 24 promotions/top250, three public-only withdrawals, new #872–901 appended; exact archive/certificates and isolated progress preserved; thirty current colour receipts and independent complete-vocabulary replay pass.');

// Frozen curation assertions retain their original withdrawal scope.
function adminHoleOrder(a,p){return historicalAdminOrder(a,p,{includeWithdrawn:true});}
function certifiedCollection(p){return historicalCertifiedCollection(p,{includeWithdrawn:true});}
