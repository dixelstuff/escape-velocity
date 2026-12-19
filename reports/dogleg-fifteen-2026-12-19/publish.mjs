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

const folder='reports/dogleg-fifteen-2026-12-19/';
const slug='dogleg-fifteen-2026-12-19',selection='dogleg-fifteen-v1';
const save=(file,data)=>fs.writeFileSync(folder+file,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const jsonl=file=>fs.readFileSync(folder+file,'utf8').trim().split('\n').map(line=>JSON.parse(line));
const hash=data=>createHash('sha256').update(data).digest('hex');
assert.equal(active.holes.length,748);
assert.equal(archive.holes.length,2027);
const previous=new Map(active.holes.map((h,i)=>[h.id,{h,number:i+1}]));
const mixed=active.holes;

const allChecks=jsonl('exact-screen.jsonl');
const accepted=allChecks.filter(r=>r.allowed).slice(0,15);
assert.equal(accepted.length,15);
const last=accepted.at(-1).number;
const qualified=jsonl('screen-1.jsonl').slice(0,last);
const byNumber=new Map(allChecks.map(r=>[r.number,r]));
const context=new Map([1,2,3].flatMap(i=>read('context-results-'+i+'.json').rows).map(row=>[row.number,row]));
const acceptedNumbers=new Set(accepted.map(row=>row.number));
assert.equal(qualified.at(-1).number,last);
const combined=qualified.map(row=>{
  const decision=byNumber.get(row.number),probes=context.get(row.number);
  if(acceptedNumbers.has(row.number))return {...row,decision:'accepted',exact:decision};
  if(decision)return {...row,decision:'mechanical rejection',exact:decision};
  if(!row.allowed)return {...row,decision:'mechanical rejection'};
  if(probes){
    const arrivals=new Set(probes.evidence.filter(x=>x.reached).map(x=>x.actualLanding));
    const onward=new Set(probes.evidence.filter(x=>x.onwardAdvanced).map(x=>x.actualLanding));
    const reason=!arrivals.size?'No credible two-shot arrival in the fixed context probes':onward.size<2?
      'Fixed branches did not show several actual landings with different useful continuations':
      'Editorial review rejected the visible reading, opening or a routine or unconvincing onward pattern';
    return {...row,decision:'editorial rejection',reasons:[reason]};
  }
  return {...row,decision:'editorial rejection',reasons:['The target on its own or the visible combination did not invite enough ordinary, useful branches to warrant context testing.']};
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
assert.equal(next.holes.length,763);
assert.equal(new Set(next.holes.map(h=>h.id)).size,763);
const writeModule=(path,heading,name,thing)=>fs.writeFileSync(path,'/** '+heading+' */\nexport const '+name+'='+JSON.stringify(thing)+';\n');
writeModule('static/daily-manifest.mjs','Permanent archive with original definitions and appended identities.','dailyManifest',{...archive,holes:[...archive.holes,...holes]});
writeModule('static/public-manifest.mjs','Curated selection with 15 trailing playtest holes.','dailyManifest',next);
writeModule('static/hybrid-arrival-catalogue.mjs','Frozen current and historical arrival certificates.','hybridCatalogue',
  {...hybridCatalogue,holes:{...hybridCatalogue.holes,...certificates}});
const selectionPath='static/hole-selection-policy.mjs';
const policy=fs.readFileSync(selectionPath,'utf8');
assert.equal((policy.match(/const entries=\[.*?\];/gs)??[]).length,1);
const entries=next.holes.map(h=>[h.id,...holeWords(h)]);
fs.writeFileSync(selectionPath,policy.replace(/const entries=\[.*?\];/s,'const entries='+JSON.stringify(entries)+';'));
save('new-holes.json',holes);
const path=folder+'new-holes.json';
save('current-batch.json',{version:1,path,sha256:hash(fs.readFileSync(path)),firstNumber:749,lastNumber:763,
  count:15,reason:'Fifteen new playtest holes appended after the 748 retained holes.'});
save('curation.json',{previousPublic:748,withdrawnIds:[],promotedIds:[],retainedCount:748,newBatchExpectedNumbers:[749,763]});
save('review.json',{lastNomination:last,bankSha256,designSha256,accepted});
save('archive-proof.json',{base:'51ca8f5a4a99c20eb5b24571147b8a26e16e95c6',archiveCount:archive.holes.length,
  archiveDefinitionsSha256:hash(JSON.stringify(archive.holes)),originalPublicIds:active.holes.map(h=>h.id),
  originalPublicDefinitionsSha256:hash(JSON.stringify(active.holes)),certificateSetSha256:hash(JSON.stringify(hybridCatalogue.holes)),originalCertificateIds:Object.keys(hybridCatalogue.holes)});
console.log('Prepared 763 active and 2042 permanent holes, with new positions 749–763.');
