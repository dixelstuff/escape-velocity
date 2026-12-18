import fs from 'node:fs';
import assert from 'node:assert/strict';
import {dailyManifest} from '../../static/daily-manifest.mjs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {checkAuthoringHole} from '../../scripts/authoring-checks.mjs';
import {checkLiveAuthoring} from './live-check.mjs';

const folder=new URL('./',import.meta.url);
const load=filename=>JSON.parse(fs.readFileSync(new URL(filename,folder)));
const from=Number(process.argv[2]),to=Number(process.argv[3]);
const outfile=fs.openSync(new URL('screen-'+from+'.jsonl',folder),'wx');
const {nominations}=load('nominations.json'),{associations:bank}=load('pool.json');
const {e}=loadResearchModel();
const existingTriples=dailyManifest.holes.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));
for(const [number,words] of nominations.slice(from-1,to)){
  assert(!words.includes('ramble')&&!words.includes('carve'));
  const [tee,dogleg]=words,ideas=bank[tee].ideas,near=bank[dogleg].synonyms;
  const receipt=checkAuthoringHole(e,researchSettings(...words),ideas,{existingTriples,doglegSynonyms:near});
  const legacy=receipt.result;
  const live=legacy.allowed?checkLiveAuthoring(e,legacy.settings,ideas,near):null;
  const row={number,words,allowed:!!live?.allowed,reasons:live?.reasons??legacy.reasons,hash:receipt.bindingHash};
  if(live?.allowed){
    const o=live.opening;
    row.ideas=o.shots.map(s=>[s.word,s.event?.success===true?Math.round(1000*(s.event.destination-s.event.leg_baseline)):null,!!s.event?.waypoint_reached]);
    row.arrivals=[...new Set([...o.shots,...o.watchShots,...o.colours.shots].filter(shot=>shot.event?.waypoint_reached).map(shot=>shot.word))];
    row.M=live.maximum;
    row.colourHits=o.colours.successfulWords;
  }
  fs.writeSync(outfile,JSON.stringify(row)+'\n');
}
fs.closeSync(outfile);
