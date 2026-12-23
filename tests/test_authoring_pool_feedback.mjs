import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {prepareAuthoringPool} from '../scripts/authoring-pool.mjs';

const dir=fs.mkdtempSync(path.join(os.tmpdir(),'word-golf-authoring-feedback-'));
try {
  const bankPath=path.join(dir,'bank.json'),designPath=path.join(dir,'design.md'),feedbackPath=path.join(dir,'ratings.json');
  const write=(file,value)=>fs.writeFileSync(file,JSON.stringify(value));
  fs.writeFileSync(designPath,'Authoring fixture');
  const words=['prime','fresh','tested','mixed','plain'];
  const bank={version:'test',pool:words,words:Object.fromEntries(words.map(w=>[w,{status:'active',ideas:['one','two','three','four','five','six'],synonyms:[]}])),
    sampling:{wholeArchiveCoefficient:0,recent90Coefficient:0,weightFormula:'fixture',feedback:{version:'owner-enjoyment-v1',archiveWindow:4,rejectionCoefficient:0.5}}};
  bank.words.prime.nominationMultiplier=0.25;
  const hole=(id,start,waypoint,target)=>({id,settings:{start,waypoint:{word:waypoint},target}});
  const bad=hole('rejected','prime','tested','mixed');
  const archive=[bad,hole('kept','plain','elsewhere','mixed'),hole('unrated','fresh','elsewhere','plain'),bad];
  write(bankPath,bank);
  write(feedbackPath,{holes:[{id:'rejected',enjoyment:1,active:false},{id:'kept',enjoyment:4},{id:'unrated',enjoyment:null}]});
  const options={bankPath,designPath,feedbackPath};
  const first=prepareAuthoringPool(archive,options);
  assert.equal(first.weights.fresh,1,'Unrated new words start without a feedback penalty');
  assert(first.weights.tested<first.weights.fresh,'An owner-rejected hole reduces future nomination');
  assert(first.weights.mixed>first.weights.tested,'Successful uses temper negative feedback');
  assert.equal(first.weights.prime/first.weights.tested,0.25,'Owner sparing-use factor remains effective');
  assert.deepEqual(first.nominationEvidence.tested.rejected,['rejected'],'Permanent IDs deduplicate repeated history and retain withdrawn feedback');
  assert.deepEqual(first.pool,words,'Feedback adjusts chance without silently banning words');
  write(feedbackPath,{holes:[{id:'rejected',enjoyment:4,manual_override:true},{id:'kept',enjoyment:4},{id:'unrated',enjoyment:null}]});
  const revised=prepareAuthoringPool(archive,options);
  assert.equal(revised.weights.tested,1,'Latest effective owner correction replaces the old outcome');
  assert.notEqual(revised.feedback.catalogueSha256,first.feedback.catalogueSha256,'Snapshot binds current feedback bytes');
  assert.throws(()=>prepareAuthoringPool(archive,{...options,feedbackPath:path.join(dir,'missing.json')}),/ENOENT/,'Configured feedback cannot silently disappear');
  delete bank.sampling.feedback;write(bankPath,bank);
  const legacy=prepareAuthoringPool(archive,{...options,feedbackPath:path.join(dir,'missing.json')});
  assert.equal(legacy.weights.tested,1,'Historical banks without feedback retain their weighting');
  assert.equal(legacy.feedback,null);
  bank.sampling.feedback={version:'owner-enjoyment-v1',archiveWindow:4,rejectionCoefficient:0.5};write(bankPath,bank);
  assert.throws(()=>prepareAuthoringPool([bad],options),/Incomplete archive/,'A stale partial archive cannot silently miss newer play feedback');
  console.log('Authoring feedback passed: rejected/kept/unrated outcomes, owner corrections, sparing use, permanent IDs, source binding and historical-bank compatibility.');
} finally {
  fs.rmSync(dir,{recursive:true,force:true});
}
