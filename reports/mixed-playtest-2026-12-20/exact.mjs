import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game} from '../../static/engine.mjs';
import {dailyManifest} from '../../static/daily-manifest.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {checkAuthoringHole} from '../../scripts/authoring-checks.mjs';
import {hybridThreshold} from '../../static/hybrid-arrival-policy.mjs';
import {isBlockedPlayWord} from '../../static/playable-vocabulary.mjs';
import {liveSettings,boundedChecks,holeWords,tripleKey,read} from './screen.mjs';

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
export function exactCheck(e,s,bank,existingTriples){
  const {ideas}=bank[s.start],near=bank[s.waypoint.word].synonyms;
  const receipt=checkAuthoringHole(e,s,ideas,{existingTriples,doglegSynonyms:near});
  if(!receipt.result.allowed)return {receipt,allowed:false,reasons:receipt.result.reasons};
  const live=liveSettings(receipt.result.settings);
  const checks=boundedChecks(e,live,ideas,near);
  const replay=replayAllDirect(e,live);
  const reasons=[...checks.reasons];
  if(replay.directFinishes)reasons.push('Live direct finish under the assigned threshold');
  if(replay.maximum!==null&&replay.maximum+1e-7>=.50)reasons.push('Live hard 0.50 cutoff');
  if(replay.requiredThreshold!==live.dogleg_finish_rule.threshold)reasons.push('Current mechanics assign a different threshold');
  return {receipt,allowed:!reasons.length,reasons,live:{settings:live,...checks,replay}};
}
if(process.argv[1] && new URL(import.meta.url).pathname===process.argv[1]){
  const shortlist=fs.readFileSync(new URL('editorial-shortlist.txt',import.meta.url),'utf8').trim().split('\n').map(line=>{
    const [number,judgment]=line.split('|');return [Number(number),judgment];
  });
  const out=fs.openSync(new URL('exact-screen.jsonl',import.meta.url),'wx');
  const {nominations}=read('nominations.json'),{associations}=read('pool.json');
  const known=dailyManifest.holes.map(h=>tripleKey(holeWords(h)));
  const {e}=loadResearchModel();
  let accepts=0;
  for(const [number,judgment] of shortlist){
    const [index,words]=nominations[number-1];
    assert.equal(index,number);
    const result=exactCheck(e,researchSettings(...words),associations,known);
    const row={number,words,judgment,allowed:result.allowed,reasons:result.reasons,
      threshold:result.receipt.result.certificate?.threshold??null,
      live:result.live?.replay??null,screenHash:result.receipt.bindingHash};
    fs.writeSync(out,JSON.stringify(row)+'\n');
    console.log(number,words.join(' '),result.allowed?'PASS':result.reasons.join('; '));
    if(result.allowed&&++accepts===30)break;
  }
  fs.closeSync(out);
  console.log('Accepted',accepts);
}
