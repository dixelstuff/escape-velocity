/** Bind the collection's reproduced legacy and live safety evidence to the active release. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {dailyManifest} from '../static/public-manifest.mjs';
import {certifiedCollection} from '../static/hybrid-arrival-collection.mjs';

const read=file=>JSON.parse(fs.readFileSync(file));
const sha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const pointer=read('reports/hole-certification/current.json');
assert.equal(pointer.mode,'breadth-selection-v1');
const dir=process.argv[2]&&!process.argv[2].startsWith('--')?process.argv[2]:pointer.certificationRoot;
const holes=certifiedCollection(dailyManifest).holes;
assert.deepEqual(holes,dailyManifest.holes);
const count=holes.length,wordCount=38128;

for(const [file,row] of Object.entries(read(pointer.runtimeScope).scopes)){
  assert.equal(sha(file),row.after,'Released source changed '+file);
}
for(const [file,expected] of [['certification.json',count],['certification-archive.json',0],['complete-audit.json',count]]){
  const report=read(path.join(dir,file));
  for(const [input,digest] of Object.entries(report.bindings)) assert.equal(sha(input),digest,'Stale audit '+input);
  assert.equal(report.status,'passed');
  if(file==='complete-audit.json'){
    assert.equal(report.activeHoles,expected);
    assert.equal(report.totalWordsConsidered,expected*wordCount);
    assert.equal(report.directAlbatrosses,0);
    assert(report.allSavedMThresholdsPreserved);
  }else{
    assert.equal(report.holes,expected);
    assert.equal(report.total_enumerated,expected*wordCount);
    assert.equal(report.partial,false);
    assert.deepEqual(report.endpoint_changes,[]);
    assert.deepEqual(report.conflicts,[]);
  }
}
const saved=read(pointer.breadthProof);
for(const [file,digest] of Object.entries(saved.bindings)) assert.equal(sha(file),digest,'Stale live breadth proof '+file);
const actualFile=path.join(dir,'live-breadth.log');
if(fs.existsSync(actualFile)){
  const text=fs.readFileSync(actualFile,'utf8').trim().split('\n').at(-1);
  assert.deepEqual(JSON.parse(text),saved.result,'Live breadth replay disagrees with recorded evidence');
}
if (saved.outgoingResult) {
  assert.equal(saved.outgoingResult.holes,count);
  assert.equal(saved.outgoingResult.words,count*wordCount);
  assert(saved.outgoingResult.lostHits>=saved.result.lostHits);
  const file=path.join(dir,'live-outgoing.log');
  if(fs.existsSync(file)) assert.deepEqual(JSON.parse(fs.readFileSync(file,'utf8').trim().split('\n').at(-1)),saved.outgoingResult);
}
if(saved.previousOutgoingResult){
  assert.equal(saved.previousOutgoingResult.holes,count);
  assert.equal(saved.previousOutgoingResult.words,count*wordCount);
  const file=path.join(dir,'previous-outgoing.log');
  if(fs.existsSync(file))assert.deepEqual(JSON.parse(fs.readFileSync(file,'utf8').trim().split('\n').at(-1)),saved.previousOutgoingResult);
}
assert.equal(saved.result.holes,count);
assert.equal(saved.result.words,count*wordCount);
assert(saved.result.lostArrivals>0&&saved.result.lostHits>0);
console.log('Complete certified collection with preserved thresholds, current authoring rules and zero direct finishes.');
