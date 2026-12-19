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

const folder='reports/top500-thirty-2026-12-19/';
const slug='top500-thirty-2026-12-19',selection='top500-thirty-v1';
const save=(file,data)=>fs.writeFileSync(folder+file,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const jsonl=file=>fs.readFileSync(folder+file,'utf8').trim().split('\n').map(line=>JSON.parse(line));
const hash=data=>createHash('sha256').update(data).digest('hex');
assert.equal(active.holes.length,727);
assert.equal(archive.holes.length,1997);
const {rows}=read('reviewed-decisions.json');
assert.equal(rows.length,30);
const previous=new Map(active.holes.map((h,i)=>[h.id,{h,number:i+1}]));
for(const [i,r] of rows.entries()){
  assert.equal(r.number,i+698);
  assert.equal(previous.get(r.id).number,r.number);
  assert.deepEqual(holeWords(previous.get(r.id).h),r.words);
}
const withdrawn=rows.filter(r=>r.rating<=3),promoted=rows.filter(r=>r.rating>=4);
assert.deepEqual(withdrawn.map(r=>r.number),[700,711,725,726]);
assert.equal(promoted.length,26);
const eagles=promoted.filter(r=>r.bestStrokes===3);
const other=promoted.filter(r=>r.bestStrokes!==3);
assert.equal(eagles.length,7);
const eaglePositions=new Set([2,6,10,14,18,22,25]);
const sequence=promoted.map((_,i)=>eaglePositions.has(i)?eagles.shift():other.shift());
const promotionPositions=sequence.map((_,i)=>Math.round(11+i*(490-11)/(sequence.length-1)));
const unavailable=new Set(rows.map(r=>r.id));
const older=active.holes.filter(h=>!unavailable.has(h.id));
const mixed=[...older];
for(const [i,r] of sequence.entries())mixed.splice(promotionPositions[i]-1,0,previous.get(r.id).h);
assert.equal(mixed.length,723);
assert.deepEqual(mixed.filter(h=>!unavailable.has(h.id)),older);

const allChecks=jsonl('exact-screen.jsonl');
const accepted=allChecks.filter(r=>r.allowed);
assert.equal(accepted.length,30);
const last=accepted.at(-1).number;
const qualified=jsonl('screen-1.jsonl').slice(0,last);
const byNumber=new Map(allChecks.map(r=>[r.number,r]));
assert.equal(qualified.at(-1).number,last);
const combined=qualified.map(row=>{
  const decision=byNumber.get(row.number);
  if(decision)return {...row,decision:decision.allowed?'accepted':'mechanical rejection',exact:decision};
  if(!row.allowed)return {...row,decision:'mechanical rejection'};
  return {...row,decision:'editorial rejection',reasons:['The visible opening or the onward connection did not offer enough ordinary, useful choices to keep this combination.']};
});
fs.writeFileSync(folder+'screen-and-review.jsonl',combined.map(r=>JSON.stringify(r)).join('\n')+'\n',{flag:'wx'});

const {associations,bankSha256,designSha256}=read('pool.json');
const existingTriples=archive.holes.map(h=>tripleKey(holeWords(h)));
const known=new Set(existingTriples);
const {e}=loadResearchModel();
const certificates={};
const holes=accepted.map(({number,words,threshold,judgment},i)=>{
  assert(!known.has(tripleKey(words)));
  known.add(tripleKey(words));
  const s=researchSettings(...words);
  delete s.challenge;
  Object.assign(s,{par:5,success_mode:true,success_version:'stroke-play-v1',course_set:slug,
    course_number:i+1,golden_paths:[],editorial_style:{experiment:slug,style:'familiar-forward-usable-breadth',position:i+1}});
  s.waypoint.turn=i%2?'down':'up';
  const check=exactCheck(e,s,associations,existingTriples);
  assert(check.allowed,check.reasons.join('; '));
  const settings=check.receipt.result.settings,cert=check.receipt.result.certificate;
  assert.equal(cert.threshold,threshold);
  assert(validHybridCertificate(cert,settings));
  const date=addDay(archive.holes.at(-1).date,i+1), id='daily-'+date;
  assert(!hybridCatalogue.holes[id]&&!previous.has(id));
  certificates[id]=cert;
  return {id,date,settings};
});
const next={...active,view:selection,selectionRevision:selection,entryHoleId:holes[0].id,holes:[...mixed,...holes]};
assert.equal(next.holes.length,753);
assert.equal(new Set(next.holes.map(h=>h.id)).size,753);
const writeModule=(path,heading,name,thing)=>fs.writeFileSync(path,'/** '+heading+' */\nexport const '+name+'='+JSON.stringify(thing)+';\n');
writeModule('static/daily-manifest.mjs','Permanent archive with original definitions and appended identities.','dailyManifest',{...archive,holes:[...archive.holes,...holes]});
writeModule('static/public-manifest.mjs','Curated selection with reviewed promotions and a new trailing playtest.','dailyManifest',next);
writeModule('static/hybrid-arrival-catalogue.mjs','Frozen current and historical arrival certificates.','hybridCatalogue',
  {...hybridCatalogue,holes:{...hybridCatalogue.holes,...certificates}});
const selectionPath='static/hole-selection-policy.mjs';
const policy=fs.readFileSync(selectionPath,'utf8');
assert.equal((policy.match(/const entries=\[.*?\];/gs)??[]).length,1);
const entries=next.holes.map(h=>[h.id,...holeWords(h)]);
fs.writeFileSync(selectionPath,policy.replace(/const entries=\[.*?\];/s,'const entries='+JSON.stringify(entries)+';'));
save('new-holes.json',holes);
const path=folder+'new-holes.json';
save('current-batch.json',{version:1,path,sha256:hash(fs.readFileSync(path)),firstNumber:724,lastNumber:753,
  count:30,reason:'Thirty new playtest holes appended after the 723 retained holes.'});
save('curation.json',{source:'Reviewed enjoyment ratings and user instruction to mix keeps into the top 500.',
  previousPublic:active.holes.length,withdrawnIds:withdrawn.map(r=>r.id),withdrawnNumbers:withdrawn.map(r=>r.number),
  promotedIds:sequence.map(r=>r.id),promotionPositions,promotionEvidence:sequence.map((r,i)=>({...r,to:promotionPositions[i]})),
  retainedPublic:{...active,holes:mixed},retainedCount:723,newBatchExpectedNumbers:[724,753]});
save('review.json',{lastNomination:last,bankSha256,designSha256,accepted});
save('archive-proof.json',{base:'a1596dc9980c902f7861ced8ee832ea16842146c',archiveCount:archive.holes.length,
  archiveDefinitionsSha256:hash(JSON.stringify(archive.holes)),originalPublicIds:active.holes.map(h=>h.id),
  originalPublicDefinitionsSha256:hash(JSON.stringify(active.holes)),certificateSetSha256:hash(JSON.stringify(hybridCatalogue.holes)),originalCertificateIds:Object.keys(hybridCatalogue.holes)});
console.log('Prepared 753 active and 2027 permanent holes, with new positions 724–753.');
