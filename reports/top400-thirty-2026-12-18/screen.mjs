import fs from 'node:fs';
import assert from 'node:assert/strict';
import {dailyManifest} from '../../static/daily-manifest.mjs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {checkAuthoringHole} from '../../scripts/authoring-checks.mjs';

const folder=new URL('./',import.meta.url);
const load=filename=>JSON.parse(fs.readFileSync(new URL(filename,folder)));
const from=Number(process.argv[2]), to=Number(process.argv[3]);
assert(from>=1&&to>=from);
const outfile=fs.openSync(new URL('screen-'+from+'.jsonl',folder),'wx');
const {nominations}=load('nominations.json');
const {associations:bank}=load('pool.json');
const {e}=loadResearchModel();
const existingTriples=dailyManifest.holes.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));
for(const [number,words] of nominations.slice(from-1,to)){
  assert(!words.includes('ramble'));
  const [tee,dogleg]=words;
  const receipt=checkAuthoringHole(e,researchSettings(...words),bank[tee].ideas,{existingTriples,doglegSynonyms:bank[dogleg].synonyms});
  const {result}=receipt;
  let row={number,words,allowed:result.allowed,reasons:result.reasons,hash:receipt.bindingHash};
  if(result.allowed){
    row.ideas=result.opening.shots.map(s=>[s.word,s.event?.success===true?Math.round(1000*(s.event.destination-s.event.leg_baseline)):null,!!s.event?.waypoint_reached]);
    const seen=new Set();
    row.arrivals=[...result.opening.shots,...result.opening.watchShots,...result.opening.colours.shots].flatMap(shot=>{
      if(!shot.event?.waypoint_reached||seen.has(shot.word))return [];
      seen.add(shot.word);return [shot.word];
    });
    row.M=result.certificate.maximum;
    row.colourHits=result.opening.colours.successfulWords;
  }
  fs.writeSync(outfile,JSON.stringify(row)+'\n');
}
fs.closeSync(outfile);
