import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {dailyManifest as active} from '../../static/public-manifest.mjs';
import {hybridCatalogue} from '../../static/hybrid-arrival-catalogue.mjs';
import {validHybridCertificate} from '../../static/hybrid-arrival-policy.mjs';
import {addDay} from '../../static/daily-game.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {exactCheck} from './exact.mjs';
import {holeWords,tripleKey,read} from './screen.mjs';

const folder=new URL('./',import.meta.url), slug='mixed-playtest-2026-12-20', selection='mixed-playtest-dec20-v1';
const base='ffa9fb12f06bed4c84afbc0e884cc3098d02cddd';
const out=(name,object)=>fs.writeFileSync(new URL(name,folder),JSON.stringify(object,null,2)+'\n',{flag:'wx'});
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(active.holes.length,763);
assert.equal(archive.holes.length,2042);

const {rows:decisions}=read('reviewed-decisions.json');
const withdrawals=decisions.filter(r=>r.rating<=3), promotions=decisions.filter(r=>r.rating>=4);
assert.deepEqual(withdrawals.map(r=>r.number),[730,742,750,755,758,761]);
assert.equal(promotions.length,34);
const positionMap=new Map(active.holes.map((h,i)=>[h.id,{definition:h,number:i+1}]));
for(const r of decisions){
 const prior=positionMap.get(r.id);
 assert.equal(prior.number,r.number);
 assert.deepEqual(holeWords(prior.definition),r.words);
}
const handled=new Set(decisions.map(r=>r.id));
const unchanged=active.holes.filter(h=>!handled.has(h.id));
const eagles=promotions.filter(r=>r.bestStrokes===3);
const others=promotions.filter(r=>r.bestStrokes!==3);
const eagleSlots=new Set(eagles.map((_,i)=>Math.round((i+.5)*promotions.length/eagles.length-.5)));
const sequence=promotions.map((_,i)=>eagleSlots.has(i)?eagles.shift():others.shift());
assert(!eagles.length&&!others.length);
const promotionPositions=sequence.map((_,i)=>Math.round(9+i*(493-9)/(sequence.length-1)));
const mixed=[...unchanged];
for(const [i,r] of sequence.entries())mixed.splice(promotionPositions[i]-1,0,positionMap.get(r.id).definition);
assert.equal(mixed.length,757);
assert.deepEqual(mixed.filter(h=>!handled.has(h.id)),unchanged);

const {rows}=read('exact-review.json');
const selectedFresh=rows.filter(r=>r.allowed&&r.kind==='fresh').slice(0,20);
const selectedRevisions=rows.filter(r=>r.allowed&&r.kind==='revision');
assert.equal(selectedFresh.length,20);
assert.equal(selectedRevisions.length,9);
const ordered=Array.from({length:29},(_,i)=>i%3===2?selectedRevisions[Math.floor(i/3)]:selectedFresh[i-Math.floor(i/3)]);
assert(ordered.every(Boolean));
const pool=read('pool.json'), extra=read('revisions.json');
const assoc={fresh:pool.associations,revision:{...pool.associations,...extra.associations}};
const existing=archive.holes.map(h=>tripleKey(holeWords(h))), known=new Set(existing);
const {e}=loadResearchModel(), certificates={};
const holes=ordered.map((row,i)=>{
 assert(!known.has(tripleKey(row.words)));
 known.add(tripleKey(row.words));
 assert(row.words.every(w=>!['skim','yarn','ramble','racket','hum'].includes(w)|| (w==='hum'&&row.kind==='fresh')));
 const s=researchSettings(...row.words);
 delete s.challenge;
 Object.assign(s,{par:5,success_mode:true,success_version:'stroke-play-v1',course_set:slug,course_number:i+1,golden_paths:[],
   editorial_style:{experiment:slug,style:row.kind==='fresh'?'natural-onward-choices':'player-suggested-word-switch',position:i+1}});
 s.waypoint.turn=i%2?'down':'up';
 const check=exactCheck(e,s,assoc[row.kind],existing);
 assert(check.allowed,check.reasons.join('; '));
 const {settings,certificate}=check.receipt.result;
 assert.equal(certificate.threshold,row.threshold);
 assert(validHybridCertificate(certificate,settings));
 const date=addDay(archive.holes.at(-1).date,i+1), id='daily-'+date;
 assert(!hybridCatalogue.holes[id]&&!positionMap.has(id));
 certificates[id]=certificate;
 return {id,date,settings};
});
const next={...active,view:selection,selectionRevision:selection,entryHoleId:holes[0].id,holes:[...mixed,...holes]};
assert.equal(next.holes.length,786);
assert.equal(new Set(next.holes.map(h=>h.id)).size,786);
const writeModule=(p,heading,name,object)=>fs.writeFileSync(p,'/** '+heading+' */\nexport const '+name+'='+JSON.stringify(object)+';\n');
writeModule('static/daily-manifest.mjs','Permanent archive with fresh playtest identities.','dailyManifest',{...archive,holes:[...archive.holes,...holes]});
writeModule('static/public-manifest.mjs','Curated selection with a mixed playtest batch.','dailyManifest',next);
writeModule('static/hybrid-arrival-catalogue.mjs','Frozen current and historical arrival certificates.','hybridCatalogue',
  {...hybridCatalogue,holes:{...hybridCatalogue.holes,...certificates}});
const policyPath='static/hole-selection-policy.mjs', policy=fs.readFileSync(policyPath,'utf8');
assert.equal((policy.match(/const entries=\[.*?\];/gs)??[]).length,1);
fs.writeFileSync(policyPath,policy.replace(/const entries=\[.*?\];/s,'const entries='+JSON.stringify(next.holes.map(h=>[h.id,...holeWords(h)]))+';'));

out('new-holes.json',holes);
const path='reports/'+slug+'/new-holes.json';
out('current-batch.json',{version:1,path,sha256:sha(fs.readFileSync(path)),firstNumber:758,lastNumber:786,count:29,
 freshCount:20,revisionCount:9,reason:'Twenty fresh combinations and nine tested revisions interleaved after retained holes.'});
out('curation.json',{base,previousPublic:763,retainedCount:757,withdrawnIds:withdrawals.map(r=>r.id),
 withdrawnNumbers:withdrawals.map(r=>r.number), promotedIds:sequence.map(r=>r.id),promotionPositions,
 promotionEvidence:sequence.map((r,i)=>({...r,to:promotionPositions[i]})),newBatchExpectedNumbers:[758,786]});
out('review.json',{ordered,designSha256:pool.designSha256,bankSha256:pool.bankSha256});
out('archive-proof.json',{base,archiveCount:archive.holes.length,archiveDefinitionsSha256:sha(JSON.stringify(archive.holes)),
 publicCount:active.holes.length,originalPublicIds:active.holes.map(h=>h.id),
 publicDefinitionsSha256:sha(JSON.stringify(active.holes)),originalCertificateIds:Object.keys(hybridCatalogue.holes),
 certificatesSha256:sha(JSON.stringify(hybridCatalogue.holes))});
console.log('Prepared 786 active holes, 2071 permanent definitions and 29 interleaved playtests.');
