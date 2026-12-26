import fs from 'node:fs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {boundedOpeningChecks,doglegSynonymChecks,fullGameLegAccess} from '../../scripts/authoring-checks.mjs';
import {newContactRule,ACTIVE_OUTGOING_CONTACT_VERSION} from '../../static/contact-adjustments.mjs';
import {newBreadthEligibility} from '../../static/breadth-eligibility.mjs';

export const liveSettings = s => ({
  ...s, contact_adjustment:newContactRule(0,null,ACTIVE_OUTGOING_CONTACT_VERSION),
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
