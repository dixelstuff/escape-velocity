import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {dailyManifest} from '../../static/daily-manifest.mjs';
import {hybridCatalogue} from '../../static/hybrid-arrival-catalogue.mjs';
import {exactCheck} from './exact.mjs';
import {holeWords,tripleKey,read} from './screen.mjs';

const folder=new URL('./',import.meta.url);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const exactCheckerSha256=hash(fs.readFileSync(new URL('exact.mjs',folder)));
const liveCheckerSha256=hash(fs.readFileSync(new URL('screen.mjs',folder)));
const {associations}=read('pool.json'),holes=read('new-holes.json');
const {accepted}=read('review.json');
const old=dailyManifest.holes.slice(0,-holes.length);
const existingTriples=old.map(h=>tripleKey(holeWords(h)));
const {e}=loadResearchModel();
fs.mkdirSync(new URL('publication-receipts/',folder));
for(const [i,hole] of holes.entries()){
  const proof=exactCheck(e,hole.settings,associations,existingTriples);
  assert(proof.allowed,proof.reasons.join('; '));
  assert.deepEqual(proof.receipt.result.certificate,hybridCatalogue.holes[hole.id]);
  assert.deepEqual(proof.live.replay,accepted[i].live);
  assert.deepEqual(proof.receipt.result.settings,hole.settings);
  fs.writeFileSync(new URL('publication-receipts/'+hole.id+'.json',folder),JSON.stringify({
    ...proof,exactCheckerSha256,liveCheckerSha256,
  })+'\n',{flag:'wx'});
}
console.log('Final sources reproduce all 30 authoring receipts and independent live complete-vocabulary replays.');
