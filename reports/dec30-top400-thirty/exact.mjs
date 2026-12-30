import {Game} from '../../static/engine.mjs';
import {checkAuthoringHole} from '../../scripts/authoring-checks.mjs';
import {hybridThreshold} from '../../static/hybrid-arrival-policy.mjs';
import {isBlockedPlayWord} from '../../static/playable-vocabulary.mjs';
import {liveSettings,boundedChecks} from './screen.mjs';

export function replayAllDirect(e,s){
  const base=new Game(e,s.start,s.target,s.threshold,{...s,no_direct_completion:false});
  let maximum=null,witness=null,arrivals=0,submitted=0,directFinishes=0;
  for(const word of e.words){
    if(isBlockedPlayWord(word)||base.sameWord(word,s.start))continue;
    const game=Object.assign(Object.create(Game.prototype),base,{history:[],route:[s.start],automatic_shots:[]});
    const shot=game.submit(word);
    submitted++;
    if(game.won)directFinishes++;
    if(!shot.waypoint_reached)continue;
    arrivals++;
    const value=game.e.cosine(shot.scoring_word??word,s.target);
    if(maximum===null||value>maximum){maximum=value;witness=word;}
  }
  return {maximum,witness,arrivals,submitted,directFinishes,wordsConsidered:e.words.length,requiredThreshold:hybridThreshold(maximum)};
}
export function exactCheck(e,s,bank,existingTriples,placement=null){
  const {ideas}=bank[s.start],near=bank[s.waypoint.word].synonyms;
  const receipt=checkAuthoringHole(e,s,ideas,{existingTriples,doglegSynonyms:near});
  if(!receipt.result.allowed)return {receipt,allowed:false,reasons:receipt.result.reasons};
  const live={...liveSettings(receipt.result.settings),...(placement?.rules??{})};
  const checks=boundedChecks(e,live,ideas,near);
  const replay=replayAllDirect(e,live);
  const reasons=[...checks.reasons];
  if(replay.directFinishes)reasons.push('Live direct finish under the assigned threshold');
  if(replay.maximum!==null&&replay.maximum+1e-7>=.50)reasons.push('Live hard 0.50 cutoff');
  if(placement ? replay.requiredThreshold>live.dogleg_finish_rule.threshold+1e-7 : replay.requiredThreshold!==live.dogleg_finish_rule.threshold)reasons.push('Current mechanics need a stronger threshold');
  return {receipt,allowed:!reasons.length,reasons,live:{settings:live,...checks,replay}};
}
