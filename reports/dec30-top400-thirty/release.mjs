import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {dailyManifest as active} from '../../static/public-manifest.mjs';
import {hybridCatalogue} from '../../static/hybrid-arrival-catalogue.mjs';
import {validHybridCertificate} from '../../static/hybrid-arrival-policy.mjs';
import {receiptIsCurrent} from '../../scripts/authoring-checks.mjs';
import {editorialEvidence,editorialDecision} from '../../scripts/authoring-editorial-review.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {prepareBatchPool} from './batch-pool.mjs';
import {addDay} from '../../static/daily-game.mjs';
import {exactCheck} from './exact.mjs';
import {standing,pairedBranches,teeReturnChecks} from './context.mjs';
import {holeWords,tripleKey,read} from './screen.mjs';

const slug='dec30-top400-thirty', base='455365dcff992bc3fa499beb36ab66083fe50c63';

const path=f=>new URL(f,import.meta.url);
const sha=b=>createHash('sha256').update(b).digest('hex');
const write=(f,d)=>fs.writeFileSync(path(f),JSON.stringify(d)+'\n');
const {e}=loadResearchModel();
const verify=process.argv.includes('--verify');
const prepare=process.argv.includes('--prepare');
const refresh=process.argv.includes('--refresh-receipts');
const correctSemantic=process.argv.includes('--apply-semantic-correction');
const oldModule=(file)=>{
 const bytes=execFileSync('git',['show',base+':static/'+file+'.mjs'],{maxBuffer:32*1024*1024});
 return JSON.parse(bytes.toString().match(/export const \w+=(.*);/s)[1]);
};
const before=verify?oldModule('public-manifest'):active;
const oldArchive=verify?oldModule('daily-manifest'):archive;
const oldCertificates=verify?oldModule('hybrid-arrival-catalogue'):hybridCatalogue;
assert.equal(before.holes.length,1036);
assert.equal(oldArchive.holes.length,2406);
const retained=read('retained-public.json').holes, curation=read('curation.json');
assert.equal(retained.length,1030);
const pool=read('pool.json');
assert.deepEqual(prepareBatchPool(oldArchive.holes),pool);
assert.equal(sha(fs.readFileSync(path('design-brief.md'))),pool.designSha256);
assert.equal(sha(fs.readFileSync(path('word-pool.snapshot.json'))),pool.bankSha256);
const nominations=new Map(read('nominations.json').nominations);
const stages=fs.readdirSync(path('./')).filter(f=>/^frozen-(?:\d+|seeds)\.json$/.test(f));
const plans=new Map(stages.flatMap(f=>read(f).plans.map(({number,plan})=>[number,plan])));
const rows=new Map(fs.readdirSync(path('./')).filter(f=>/^review-(?:\d+|seeds)-\d+-\d+\.json$/.test(f)).flatMap(f=>read(f).map(r=>[r.number,r])));
for(const row of read('final-context-rows.json'))rows.set(row.number,row);
const judgments=new Map(fs.readFileSync(path('judgments.txt'),'utf8').trim().split('\n').map(line=>{
 const [id,...notes]=line.split('|');return [Number(id),notes];
}));
const interests=read('interest-decisions.json');
const placements=new Map(read('placement-package-final.json').items.map(p=>[p.nomination,p]));

const norms=new Map(read('association-second-look.json').results.map(r=>[r.dogleg,r]));
const secondLooks=fs.existsSync(path('association-judgments.json'))?read('association-judgments.json'):{};
const oldTriples=oldArchive.holes.map(h=>tripleKey(holeWords(h)));
const seen=new Set(oldTriples);
const mechanicalFailures=[];
const approvals=[], newHoles=[], newCertificates={};
for(const [id,notes] of [...judgments].sort(([a],[b])=>a-b)){
 const [giveaway,restrictedOpening,restrictedOnward]=notes;
 const plan=plans.get(id), row=rows.get(id);
 assert.deepEqual(plan.words,nominations.get(id));
 assert.equal(plan.sha256,row.planHash);
 assert.equal(row.reason,null);
 assert(interests[id]?.allow);
 const norm=norms.get(plan.words[1]);
 assert(norm);
 if(norm.flagged&&!secondLooks[id]?.allow){mechanicalFailures.push({id,reason:'Ordinary association second look not cleared'});continue;}
 const date=addDay(oldArchive.holes.at(-1).date,newHoles.length+1);
 const holeId='daily-'+date;
 console.log('Checking frozen candidate',id,'for',holeId);
 const key=tripleKey(plan.words);
 if(seen.has(key)){mechanicalFailures.push({id,reason:'Duplicate new triple'});continue;}
 const settings=researchSettings(...plan.words);
 delete settings.challenge;
 Object.assign(settings,{par:5,success_mode:true,success_version:'stroke-play-v1',course_set:slug,course_number:newHoles.length+1,golden_paths:[]});
 settings.waypoint.turn=newHoles.length%2?'down':'up';
 const placement=placements.get(id);assert.equal(placement.id,holeId);
 const proof=exactCheck(e,settings,pool.associations,oldTriples,placement);
 assert(proof.allowed,JSON.stringify({id,reasons:proof.reasons}));
 const {settings:certified,certificate}=proof.receipt.result;
 assert.equal(certificate.threshold,row.certificate.threshold);
 assert(validHybridCertificate(certificate,certified));
 assert(receiptIsCurrent(proof.receipt,proof.receipt.binding));
 const geometry=standing(e,plan.words[1],plan.standalone.map(g=>g.word));
 const opening=proof.live.opening;
 const {branches,comparisons,directBranches}=pairedBranches(e,proof.live.settings,plan,[...opening.shots,...opening.watchShots,...opening.colours.shots,...proof.live.synonyms.shots]);
 assert.deepEqual(comparisons,row.comparisons);
 assert.deepEqual(directBranches,row.directBranches);
 const teeReturns=teeReturnChecks(e,proof.live.settings,{branches,directBranches});
 assert.deepEqual(teeReturns,row.teeReturns);assert(!teeReturns.some(r=>r.result.won));
 const colours=proof.live.opening.colours;
 const evidence=editorialEvidence(plan,{geometry,branches,colours});
 assert.deepEqual(evidence,row.proof);
 const boundEvidence={...evidence,sha256:sha(JSON.stringify({evidence,comparisons,directBranches,teeReturns})),credibleContext:evidence.credibleContext||directBranches.some(r=>r.reached)};
 const clear=note=>({verdict:'clear',note});
 const assessment={evidenceSha256:boundEvidence.sha256,giveaway:clear(giveaway),restrictedOpening:clear(restrictedOpening),
  restrictedOnward:clear(restrictedOnward),interchangeableColours:clear(colours.arrivalWords.length?`Reviewed ${colours.arrivalWords.join(', ')}: no interchangeable basic-colour chain or follow-up finish.`:'None of the eight basic colours reaches the dogleg directly.')};
 const decision=editorialDecision(boundEvidence,assessment);
 assert(decision.allowed,decision.reasons.join('; '));
 const receipt={id:holeId,nomination:id,plan,placement,proof,editorial:{evidence:boundEvidence,comparisons,directBranches,teeReturns,assessment,decision,norm,secondLook:secondLooks[id]??null,interest:interests[id]},
  supplementalBindings:Object.fromEntries(['review.mjs','context.mjs','screen.mjs','exact.mjs','release.mjs','placement-package.mjs'].map(f=>[f,sha(fs.readFileSync(path(f)))]))};
 if(verify){
  const file=`publication-receipts/${holeId}.json`;let prior=read(file);
  if(correctSemantic){assert(read('semantic-correction.json').rerunFinalEvidenceRequired);assert.deepEqual(prior.proof.receipt.result,receipt.proof.receipt.result,'Native certificate, threshold and mechanical result must remain exact');const backup='semantic-draft-before-correction/'+holeId+'.receipt.json';assert(!fs.existsSync(path(backup)));write(backup,prior);prior=receipt;write(file,receipt);}
  if(refresh){
   // Compare the scored evidence untouched; only the executable hashes change
   // after the append and import token refresh.
   assert.deepEqual(prior.proof.receipt.result,receipt.proof.receipt.result);
   prior.proof.receipt=receipt.proof.receipt;
   prior.supplementalBindings=receipt.supplementalBindings;
  }
  assert.deepEqual(prior,receipt);
  if(refresh)write(file,receipt);
 }
 if(prepare)write(`publication-receipts/${holeId}.json`,receipt);
 approvals.push({number:retained.length+newHoles.length+1,id:holeId,nomination:id,binding:proof.receipt.bindingHash,
  directSubmissions:proof.live.replay.submitted,maximum:proof.live.replay.maximum,threshold:certificate.threshold,editorialEvidence:boundEvidence.sha256});
 newHoles.push({id:holeId,date,settings:certified});
 newCertificates[holeId]=certificate;
 seen.add(key);
 if(newHoles.length===30)break;
}
console.log('Exact editorial and mechanical approvals:',approvals.length,'rejections:',JSON.stringify(mechanicalFailures));
assert.equal(newHoles.length,30);
const next={...before,view:slug,selectionRevision:slug,entryHoleId:newHoles[0].id,holes:[...retained,...newHoles]};
const nextArchive={...oldArchive,holes:[...oldArchive.holes,...newHoles]};
const nextCertificates={...oldCertificates,holes:{...oldCertificates.holes,...newCertificates}};
assert.equal(new Set(nextArchive.holes.map(h=>h.id)).size,nextArchive.holes.length);
if(verify){
 assert.deepEqual(active,next);
 assert.deepEqual(read('curation.json'),curation);
 assert.deepEqual(archive,nextArchive);
 assert.deepEqual(hybridCatalogue,nextCertificates);
 assert.deepEqual(read('new-holes.json'),newHoles);
 assert.deepEqual(read('selection-proof.json').publicIds,retained.map(h=>h.id));
 const result={base,retained:retained.length,active:active.holes.length,archive:archive.holes.length,directFinishes:0,verified:approvals};
 if(refresh){
  const selection=read('selection-proof.json');
  write('selection-proof.json',{...selection,approvals});
  write('final-verification.json',result);
 }else assert.deepEqual(read('final-verification.json'),result);
} else if(prepare){
 write('new-holes.json',newHoles);
 write('curation.json',curation);
 write('selection-proof.json',{base,active:next.holes.length,retained:retained.length,archive:nextArchive.holes.length,
  priorArchiveCount:oldArchive.holes.length,publicIds:retained.map(h=>h.id),entry:next.entryHoleId,approvals,mechanicalFailures});
 write('current-batch.json',{version:1,path:`reports/${slug}/new-holes.json`,sha256:sha(fs.readFileSync(path('new-holes.json'))),firstNumber:1031,lastNumber:1060,count:30,freshCount:30,revisionCount:0});
 const writeModule=(f,comment,name,d)=>fs.writeFileSync('static/'+f+'.mjs',`/** ${comment} */\nexport const ${name}=${JSON.stringify(d)};\n`);
 writeModule('daily-manifest','Permanent archive with appended playtest identities.','dailyManifest',nextArchive);
 writeModule('public-manifest','Curated selection with 30 appended playtests.','dailyManifest',next);
 writeModule('hybrid-arrival-catalogue','Frozen current and historical arrival certificates.','hybridCatalogue',nextCertificates);
 const file='static/hole-selection-policy.mjs',policy=fs.readFileSync(file,'utf8');
 assert.equal((policy.match(/const entries=\[.*?\];/gs)??[]).length,1);
 fs.writeFileSync(file,policy.replace(/const entries=\[.*?\];/s,'const entries='+JSON.stringify(next.holes.map(h=>[h.id,...holeWords(h)]))+';'));
}
