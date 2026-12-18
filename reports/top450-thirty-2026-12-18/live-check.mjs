import assert from 'node:assert/strict';
import {Game} from '../../static/engine.mjs';
import {isBlockedPlayWord} from '../../static/playable-vocabulary.mjs';
import {newBreadthEligibility} from '../../static/breadth-eligibility.mjs';
import {hybridThreshold} from '../../static/hybrid-arrival-policy.mjs';
import {boundedOpeningChecks,doglegSynonymChecks,fullGameLegAccess} from '../../scripts/authoring-checks.mjs';

export function checkLiveAuthoring(e,settings,ideas,near,{exhaustive=false}={}){
  const s={...settings,breadth_eligibility:newBreadthEligibility(0)};
  const access=fullGameLegAccess(e,s);
  const opening=boundedOpeningChecks(e,s,ideas);
  const synonyms=doglegSynonymChecks(e,s,near,{reuse:[...opening.shots,...opening.watchShots,...opening.colours.shots]});
  const reasons=[...(access.allowed?[]:[access.message]),...opening.reasons,...synonyms.reasons];
  let maximum=null,witness=null,arrivals=0;
  const base=new Game(e,s.start,s.target,s.threshold,{...s,no_direct_completion:false});
  for(const word of e.words){
    if(isBlockedPlayWord(word)||base.sameWord(word,s.start)) continue;
    if(!exhaustive && base.waypointDestination(word).destination+1e-7<base.threshold && !base.pairArrivalEvidence(word,'dogleg',false)) continue;
    const game=Object.assign(Object.create(Game.prototype),base,{history:[],route:[s.start],automatic_shots:[]});
    const shot=game.submit(word);
    assert(!game.won,'Direct finish under the assigned threshold: '+word);
    if(!shot.waypoint_reached) continue;
    arrivals++;
    const value=e.cosine(shot.scoring_word??word,s.target);
    if(maximum===null||value>maximum){maximum=value;witness=word;}
  }
  if(maximum!==null&&maximum+1e-7>=.50) reasons.push('Current direct-arrival M reaches 0.50');
  if(hybridThreshold(maximum)!==s.dogleg_finish_rule.threshold) {
    reasons.push('Current and older-authorship direct-arrival enumerations assign different thresholds');
  }
  return {allowed:!reasons.length,settings:s,reasons,access,opening,synonyms,maximum,witness,arrivals};
}
