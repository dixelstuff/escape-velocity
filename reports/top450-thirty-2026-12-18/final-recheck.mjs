import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {checkAuthoringHole} from '../../scripts/authoring-checks.mjs';
import {checkLiveAuthoring} from './live-check.mjs';
import {dailyManifest} from '../../static/daily-manifest.mjs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {hybridCatalogue} from '../../static/hybrid-arrival-catalogue.mjs';

const R=new URL('./',import.meta.url);
const read=filename=>JSON.parse(fs.readFileSync(new URL(filename,R)));
const {associations:bank}=read('pool.json'), holes=read('new-holes.json');
const old=dailyManifest.holes.slice(0,-holes.length);
const existingTriples=old.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));
const {e}=loadResearchModel();
for(const h of holes){
  const stored=read('receipt-'+h.id+'.json');
  const s=h.settings;
  const receipt=checkAuthoringHole(e,s,bank[s.start].ideas,{existingTriples,doglegSynonyms:bank[s.waypoint.word].synonyms});
  assert(receipt.result.allowed,h.id);
  assert.deepEqual(receipt.result,stored.result);
  assert.deepEqual(receipt.result.certificate,hybridCatalogue.holes[h.id]);
  const live=checkLiveAuthoring(e,receipt.result.settings,bank[s.start].ideas,bank[s.waypoint.word].synonyms,{exhaustive:true});
  assert(live.allowed,live.reasons.join('; '));
  assert.equal(live.settings.dogleg_finish_rule.threshold,h.settings.dogleg_finish_rule.threshold);
  fs.writeFileSync(new URL('publication-receipts/'+h.id+'.json',R),JSON.stringify({
    receipt,live,liveCheckerSha256:(await import('node:crypto')).createHash('sha256').update(fs.readFileSync(new URL('live-check.mjs',R))).digest('hex')
  })+'\n',{flag:'wx'});
}
console.log('All 30 stored publication checks reproduced with final static file bindings.');
