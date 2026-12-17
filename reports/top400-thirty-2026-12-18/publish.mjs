import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {dailyManifest as published} from '../../static/public-manifest.mjs';
import {hybridCatalogue} from '../../static/hybrid-arrival-catalogue.mjs';
import {validHybridCertificate} from '../../static/hybrid-arrival-policy.mjs';
import {addDay} from '../../static/daily-game.mjs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {checkAuthoringHole} from '../../scripts/authoring-checks.mjs';

const folder=new URL('./',import.meta.url);
const load=filename=>JSON.parse(fs.readFileSync(new URL(filename,folder)));
const save=(filename,data)=>fs.writeFileSync(new URL(filename,folder),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(published.holes.length,677);
assert.equal(archive.holes.length,1937);
const usesRamblingWord=h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).includes('ramble');
const decisions=load('reviewed-decisions.json');
const evidence=load('promotion-evidence.json');
assert.deepEqual(evidence.map(r=>r.number),decisions.keep);
for(const row of evidence){
  assert.equal(published.holes[row.number-1].id,row.id);
}
const removed=decisions.remove.map(n=>published.holes[n-1]);
const withdrawnIds=removed.map(h=>h.id);
assert.deepEqual(removed.filter(usesRamblingWord).map(h=>h.id),published.holes.filter(usesRamblingWord).map(h=>h.id));
const slots=[11,26,42,58,73,90,105,122,138,153,169,185,201,217,233,248,264,280,297,312,328,345,361,378,394];
const order=[649,648,650,651,652,653,659,654,655,657,661,658,660,677,662,668,665,666,667,673,671,672,675,674,676];
assert.deepEqual([...order].sort((a,b)=>a-b),decisions.keep);
const promotionPositions=slots;
const promotedIds=order.map(n=>published.holes[n-1].id);
const unavailable=new Set([...withdrawnIds,...promotedIds]);
const oldCore=published.holes.filter(h=>!unavailable.has(h.id)), mixed=oldCore.slice();
for(const [i,n] of order.entries()){
  mixed.splice(slots[i]-1,0,published.holes[n-1]);
}
assert.equal(mixed.length,672);
assert.deepEqual(mixed.filter(h=>!unavailable.has(h.id)),oldCore);
for(const [i,id] of promotedIds.entries()) assert.equal(mixed[promotionPositions[i]-1].id,id);

const {nominations}=load('nominations.json');
const {associations:bank}=load('pool.json');
const {accepted}=load('review.json');
assert.equal(accepted.length,30);
assert.deepEqual(accepted.map(row=>row.number),[...new Set(accepted.map(row=>row.number))].sort((a,b)=>a-b));
const existingTriples=archive.holes.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));
const {e}=loadResearchModel();
const publishedCertificates=[];
const holes=accepted.map((row,i)=>{
  const [number,words]=nominations[row.number-1];
  assert.equal(number,row.number);
  const [tee,dogleg]=words;
  assert(!words.includes('ramble'));
  const opts={existingTriples,doglegSynonyms:bank[dogleg].synonyms};
  const receipt=checkAuthoringHole(e,researchSettings(...words),bank[tee].ideas,opts);
  assert.equal(receipt.bindingHash,row.screenHash);
  assert(receipt.result.allowed&&receipt.result.synonyms.allowed,receipt.result.reasons.join('; '));
  assert(receipt.binding.synonymChecks&&receipt.binding.colourChecks&&receipt.binding.directionChecks);
  const date=addDay(archive.holes.at(-1).date,i+1), settings=structuredClone(receipt.result.settings);
  delete settings.challenge;
  Object.assign(settings,{par:5,success_mode:true,success_version:'stroke-play-v1',course_set:'top400-thirty-2026-12-18',
    course_number:i+1,golden_paths:[],editorial_style:{experiment:'top400-thirty-2026-12-18',style:'familiar-forward-usable-breadth',position:i+1}});
  settings.waypoint.turn=i%2?'down':'up';
  const verified=checkAuthoringHole(e,settings,bank[tee].ideas,opts);
  assert(verified.result.allowed&&verified.result.synonyms.allowed);
  const certificate=verified.result.certificate;
  assert.deepEqual(certificate,receipt.result.certificate);
  assert(validHybridCertificate(certificate,settings));
  const h={id:'daily-'+date,date,settings};
  assert(!hybridCatalogue.holes[h.id]);
  publishedCertificates.push([h.id,certificate]);
  fs.writeFileSync(new URL('receipt-'+h.id+'.json',folder),JSON.stringify(verified)+'\n',{flag:'wx'});
  return h;
});
const next={...published,view:'top400-thirty-v1',selectionRevision:'top400-thirty-v1',entryHoleId:holes[0].id,holes:[...mixed,...holes]};
assert.equal(next.holes.length,702);
assert.equal(new Set(next.holes.map(h=>h.id)).size,702);
assert(!next.holes.some(usesRamblingWord));
assert.equal(new Set(holes.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].join('|'))).size,30);
const selectionPath='static/hole-selection-policy.mjs';
const policy=fs.readFileSync(selectionPath,'utf8');
const entries=next.holes.map(h=>[h.id,h.settings.start,h.settings.waypoint.word,h.settings.target]);
assert.equal((policy.match(/const entries=\[.*?\];/gs)??[]).length,1);
const writeModule=(path,heading,name,thing)=>fs.writeFileSync(path,'/** '+heading+' */\nexport const '+name+'='+JSON.stringify(thing)+';\n');
writeModule('static/daily-manifest.mjs','Permanent archive with original definitions and appended identities.','dailyManifest',{...archive,holes:[...archive.holes,...holes]});
writeModule('static/public-manifest.mjs','Curated selection with reviewed promotions and a new trailing playtest.','dailyManifest',next);
writeModule('static/hybrid-arrival-catalogue.mjs','Frozen current and historical arrival certificates.','hybridCatalogue',
  {...hybridCatalogue,holes:{...hybridCatalogue.holes,...Object.fromEntries(publishedCertificates)}});
fs.writeFileSync(selectionPath,policy.replace(/const entries=\[.*?\];/s,'const entries='+JSON.stringify(entries)+';'));
save('new-holes.json',holes);
const newPath='reports/top400-thirty-2026-12-18/new-holes.json';
save('current-batch.json',{version:1,path:newPath,sha256:digest(fs.readFileSync(newPath)),firstNumber:673,lastNumber:702,
  count:30,reason:'Thirty new playtest holes appended after the 672 retained holes.'});
save('curation.json',{source:'Reviewed decision list and user instruction to mix keeps into the top 400.',
  previousPublic:published.holes.length,withdrawnIds,withdrawnNumbers:decisions.remove,
  promotedIds,promotionPositions,promotionEvidence:order.map((number,i)=>({...evidence.find(r=>r.number===number),to:slots[i]})),
  retainedPublic:{...published,holes:mixed},retainedCount:672,newBatchExpectedNumbers:[673,702]});
console.log('Prepared 702 active and 1967 permanent holes, with new playtest positions 673–702.');
