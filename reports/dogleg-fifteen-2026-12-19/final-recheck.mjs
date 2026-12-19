import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {dailyManifest} from '../../static/daily-manifest.mjs';
import {hybridCatalogue} from '../../static/hybrid-arrival-catalogue.mjs';
import {exactCheck} from './exact.mjs';
import {holeWords,tripleKey,read} from './screen.mjs';

import {probeBranches,standing} from './context.mjs';

const folder=new URL('./',import.meta.url);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const exactCheckerSha256=hash(fs.readFileSync(new URL('exact.mjs',folder)));
const liveCheckerSha256=hash(fs.readFileSync(new URL('screen.mjs',folder)));
const {associations}=read('pool.json'),holes=read('new-holes.json');
const {accepted}=read('review.json');
const old=dailyManifest.holes.slice(0,-holes.length);
const existingTriples=old.map(h=>tripleKey(holeWords(h)));
const {e}=loadResearchModel();
assert.equal(holes.length,15);
const {rows:wordOnly}=read('standalone-guess-source.json');
const sources=new Map(wordOnly.map(row=>[row.target,row]));
const branches=new Map([1,2,3].flatMap(i=>read('context-results-'+i+'.json').rows).map(row=>[row.number,row]));
const contextBinding=Object.fromEntries(['context.mjs','standalone-guess-source.json','standalone-readings.md',
 ...[1,2,3].map(i=>'context-plans-'+i+'.txt')].map(f=>[f,hash(fs.readFileSync(new URL(f,folder)))]));
const contextResults=[];

fs.mkdirSync(new URL('publication-receipts/',folder));
for(const [i,hole] of holes.entries()){
  const proof=exactCheck(e,hole.settings,associations,existingTriples);
  assert(proof.allowed,proof.reasons.join('; '));
  assert.deepEqual(proof.receipt.result.certificate,hybridCatalogue.holes[hole.id]);
  assert.deepEqual(proof.live.replay,accepted[i].live);
  assert.deepEqual(proof.receipt.result.settings,hole.settings);
  const source=sources.get(hole.settings.waypoint.word);
  const geometry=standing(e,source.target,source.ideas.map(row=>row.word));
  assert.deepEqual(geometry.map(g=>g.placement),source.ideas.map(g=>g.placement));
  const fixed=branches.get(accepted[i].number);
  const context=probeBranches(e,proof.live.settings,fixed.branches);
  assert.deepEqual(context,fixed.evidence);
  assert(new Set(context.filter(b=>b.reached).map(b=>b.actualLanding)).size>=2);
  assert(new Set(context.filter(b=>b.onwardAdvanced).map(b=>b.actualLanding)).size>=2);
  contextResults.push({id:hole.id,nomination:fixed.number,triple:holeWords(hole),geometry,context,
     authoringBindingHash:proof.receipt.bindingHash,contextBinding});
  fs.writeFileSync(new URL('publication-receipts/' +hole.id+'.json',folder),JSON.stringify({
    ...proof,exactCheckerSha256,liveCheckerSha256,
  })+'\n',{flag:'wx'});
}
fs.writeFileSync(new URL('context-proof.json',folder),JSON.stringify({results:contextResults},null,2)+'\n',{flag:'wx'});
console.log('Final sources reproduce 15 authoring receipts, standalone placements, distinct onward paths, and complete-vocabulary direct replays.');
