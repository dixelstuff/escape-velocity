import fs from 'node:fs';
import assert from 'node:assert/strict';
import {dailyManifest} from '../../static/daily-manifest.mjs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {authoringSettings,boundedOpeningChecks,doglegSynonymChecks,fullGameLegAccess} from '../../scripts/authoring-checks.mjs';
import {newContactRule,OUTGOING_CONTACT_VERSION} from '../../static/contact-adjustments.mjs';
import {newBreadthEligibility} from '../../static/breadth-eligibility.mjs';
import {newDoglegEntry} from '../../static/dogleg-entry.mjs';

export const liveSettings = s => ({
  ...s, contact_adjustment:newContactRule(0,null,OUTGOING_CONTACT_VERSION),
  breadth_eligibility:newBreadthEligibility(0),
});
export function boundedChecks(e,s,ideas,near) {
  const access=fullGameLegAccess(e,s);
  if(!access.allowed)return {allowed:false,reasons:[access.message],access};
  const opening=boundedOpeningChecks(e,s,ideas);
  if(!opening.allowed)return {allowed:false,reasons:opening.reasons,access,opening};
  const synonyms=doglegSynonymChecks(e,s,near,{reuse:[...opening.shots,...opening.watchShots,...opening.colours.shots]});
  return {allowed:synonyms.allowed,reasons:synonyms.reasons,access,opening,synonyms};
}
export const tripleKey = words => words.map(spellingIdentity).join('|');
export const holeWords = h => [h.settings.start,h.settings.waypoint.word,h.settings.target];
export const read = name => JSON.parse(fs.readFileSync(new URL(name,import.meta.url)));
const short = s => [s.word,s.event?.success ? Math.round(1000*(s.event.destination-s.event.leg_baseline)) : null,
  !!s.event?.waypoint_reached,s.event?.outcome??null];
if(process.argv[1] && new URL(import.meta.url).pathname===process.argv[1]){
  const [from,to]=process.argv.slice(2).map(Number);
  const output=fs.openSync(new URL('screen-'+from+'.jsonl',import.meta.url),'wx');
  const {nominations}=read('nominations.json'),{associations}=read('pool.json');
  const {e}=loadResearchModel();
  const known=new Set(dailyManifest.holes.map(h=>tripleKey(holeWords(h))));
  for(const [number,words] of nominations.slice(from-1,to)){
    const [tee,dogleg]=words, ideas=associations[tee].ideas, near=associations[dogleg].synonyms;
    const row={number,words,allowed:false,reasons:[]};
    const k=tripleKey(words);
    if(known.has(k))row.reasons.push('Existing duplicate triple');
    else {
      const preliminary={
        ...authoringSettings(researchSettings(...words)),
        dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4,after:0},
        dogleg_entry:newDoglegEntry(0),
      };
      assert(words.every(word=>e.index.has(word)));
      try {
        const live=boundedChecks(e,liveSettings(preliminary),ideas,near);
        row.access=live.access.legs.map(l=>l.direct);
        row.reasons.push(...live.reasons);
        if(live.allowed){
          const certifiedScope=boundedChecks(e,preliminary,ideas,near);
          row.reasons.push(...certifiedScope.reasons);
          row.allowed=certifiedScope.allowed;
          row.ideas=live.opening.shots.map(short);
          row.arrivals=[...new Set([...live.opening.shots,...live.opening.watchShots,...live.opening.colours.shots]
              .filter(s=>s.event?.waypoint_reached).map(s=>s.word))];
          row.colourHits=live.opening.colours.successfulWords;
        }
      }catch(error){
        if(!error.message.includes('synonym'))throw error;
        row.reasons.push(error.message);
      }
    }
    fs.writeSync(output,JSON.stringify(row)+'\n');
  }
  fs.closeSync(output);
}
