import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {dailyManifest as active} from '../../static/public-manifest.mjs';
import {hybridCatalogue} from '../../static/hybrid-arrival-catalogue.mjs';
import {validHybridCertificate} from '../../static/hybrid-arrival-policy.mjs';
import {addDay} from '../../static/daily-game.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {prepareAuthoringPool} from '../../scripts/authoring-pool.mjs';
import {exactCheck} from './exact.mjs';
import {holeWords,tripleKey,read} from './screen.mjs';
import {slug,path,sha,write,approvedRows,reproduceEditorial,chooseAppendBatch} from './release-evidence.mjs';

const selection = 'first-thought-dec20-v1';
const base = '40b0786d7a67bf63da52b0147947785cfcd6bb14';
assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),base);
const pool = read('pool.json');
assert.deepEqual(prepareAuthoringPool(archive.holes),pool);
assert.equal(sha(fs.readFileSync(path('design-brief.md'))),pool.designSha256);
assert.equal(active.holes.length,814);
assert.equal(archive.holes.length,2101);
const {selected,spacingRejections} = chooseAppendBatch(approvedRows(),active.holes,15);
const existing = archive.holes.map(h=>tripleKey(holeWords(h)));
const known = new Set(existing);
const {e} = loadResearchModel(), certificates = {}, receipts = [];
const holes = selected.map((candidate,i)=>{
  const {number,row,plan} = candidate;
  const key = tripleKey(plan.words);
  assert(!known.has(key));
  known.add(key);
  const settings = researchSettings(...plan.words);
  delete settings.challenge;
  Object.assign(settings,{par:5,success_mode:true,success_version:'stroke-play-v1',course_set:slug,course_number:i+1,
    golden_paths:[],editorial_style:{experiment:slug,style:'first-thought-review',position:i+1}});
  settings.waypoint.turn = i%2?'down':'up';
  const proof = exactCheck(e,settings,pool.associations,existing);
  assert(proof.allowed,proof.reasons.join(', '));
  const {settings:certified,certificate} = proof.receipt.result;
  assert.equal(certificate.threshold,row.mechanical.threshold);
  assert(validHybridCertificate(certificate,certified));
  assert.deepEqual(proof.live.replay,row.mechanical.nativeDirectReplays);
  const editorial = reproduceEditorial(e,candidate,proof);
  const date = addDay(archive.holes.at(-1).date,i+1), id = 'daily-'+date;
  assert(!hybridCatalogue.holes[id]);
  certificates[id] = certificate;
  receipts.push({id,nomination:number,plan,proof,editorial});
  return {id,date,settings:certified};
});
const next = {...active,view:selection,selectionRevision:selection,entryHoleId:holes[0].id,holes:[...active.holes,...holes]};
assert.equal(new Set(next.holes.map(h=>h.id)).size,next.holes.length);
const baseFiles = ['public-manifest','daily-manifest','hybrid-arrival-catalogue'];
const baseFileHashes = Object.fromEntries(baseFiles.map(name=>[name,sha(fs.readFileSync('static/'+name+'.mjs'))]));
write('archive-proof.json',{base,baseFileHashes,archiveCount:archive.holes.length,publicCount:active.holes.length,
  previousEntry:active.entryHoleId,publicIds:active.holes.map(h=>h.id),spacingRejections});
fs.mkdirSync(path('publication-receipts/'));
for(const r of receipts) write('publication-receipts/'+r.id+'.json',r);
write('new-holes.json',holes);
write('current-batch.json',{version:1,path:'reports/'+slug+'/new-holes.json',sha256:sha(fs.readFileSync(path('new-holes.json'))),
  firstNumber:815,lastNumber:829,count:15,freshCount:15,revisionCount:0});
const writeModule = (file,label,name,object) => fs.writeFileSync(file,'/** '+label+' */\nexport const '+name+'='+JSON.stringify(object)+';\n');
writeModule('static/daily-manifest.mjs','Permanent archive with appended playtest identities.','dailyManifest',{...archive,holes:[...archive.holes,...holes]});
writeModule('static/public-manifest.mjs','Curated selection with 15 appended playtests.','dailyManifest',next);
writeModule('static/hybrid-arrival-catalogue.mjs','Frozen current and historical arrival certificates.','hybridCatalogue',
  {...hybridCatalogue,holes:{...hybridCatalogue.holes,...certificates}});
const file = 'static/hole-selection-policy.mjs', policy = fs.readFileSync(file,'utf8');
assert.equal((policy.match(/const entries=\[.*?\];/gs)??[]).length,1);
fs.writeFileSync(file,policy.replace(/const entries=\[.*?\];/s,'const entries='+JSON.stringify(next.holes.map(h=>[h.id,...holeWords(h)]))+';'));
console.log('Appended',holes.length,'to',active.holes.length,'public holes and',archive.holes.length,'permanent definitions.');
