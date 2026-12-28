import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Game} from '../../static/engine.mjs';
import {newDoglegEntry} from '../../static/dogleg-entry.mjs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {isBlockedPlayWord} from '../../static/playable-vocabulary.mjs';
import {researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {authoringSettings} from '../../scripts/authoring-checks.mjs';
import {liveSettings} from './screen.mjs';
import {newFlagHold} from '../../static/flag-finish-hold.mjs';
const flagBank=JSON.parse(fs.readFileSync(new URL('flag-bank.json',import.meta.url))).targets;
const limit=1e-7;
export function withFlag(s,id='authoring-'+[s.start,s.waypoint.word,s.target].join('-')){return {...s,hole_id:id,flag_finish_hold:newFlagHold({hole_id:id,start:s.start,dogleg:s.waypoint.word,flag:s.target,threshold:s.threshold,words:flagBank[s.target]??[]},0)};}
export const contextSettings = words => withFlag(liveSettings({...authoringSettings(researchSettings(...words)),dogleg_entry:newDoglegEntry(0),
  dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4,after:0}}));
export function standing(e,target,guesses){
  const [t,f]=['signal','garden','order'].filter(w=>spellingIdentity(w)!==spellingIdentity(target));
  const s=contextSettings([t,target,f]), make=w=>new Game(e,s.start,s.target,s.threshold,{...s,waypoint:{...s.waypoint,threshold:w}});
  const [g,near]=[make(s.waypoint.threshold),make(.25)];
  return guesses.map(word=>{
    if(!e.index.has(word)||isBlockedPlayWord(word))return {word,placement:'unsupported'};
    const {destination,destination_word}=g.waypointDestination(word,0);
    const inside=g.doglegAimInside(word,destination,0), close=near.doglegAimInside(word,near.waypointDestination(word,0).destination,0);
    return {word,destination,destinationWord:destination_word??null,placement:inside?'inside':close?'near':'outside'};
  });
}
export function probeBranches(e,s,branches){
  assert(branches.length<=3);
  return branches.map(([setup,landing,onward])=>{
    const g=new Game(e,s.start,s.target,s.threshold,s);
    const shots=[];
    const shot=(word)=>{
      try { const r=g.submit(word);
        const rec={word,origin:r.origin,success:r.success,outcome:r.outcome,destination:r.destination,
          baseline:r.leg_baseline,forward:r.success&&r.destination-r.leg_baseline>limit,
          progress:r.success?r.destination-r.leg_baseline:null,arrived:!!r.waypoint_reached,won:g.won};
        shots.push(rec);return rec;
      } catch(error){shots.push({word,error:error.message});return null;}
    };
    const first=shot(setup), second=landing&&first?.forward&&!first.arrived?shot(landing):null;
    const reached=!!(first?.arrived||second?.arrived);
    const actualLanding=reached?g.current:null;
    const onwardShot=reached&&!g.won?shot(onward):null;
    return {setup,landing,onward,actualLanding,reached,onwardAdvanced:!!(onwardShot?.forward||onwardShot?.won),shots};
  });
}
export const compact = b=>b.map(r=>[r.setup,r.landing,r.onward,r.actualLanding,
  r.shots.map(p=>p.error?'ERR':p.arrived?'ARR':p.forward?(p.won?'WON':p.progress.toFixed(3)):p.outcome).join('/'),
  r.onwardAdvanced?'+':''].join(':')).join(' | ');

// Every planned second word has a direct comparison, including skipped seconds.
export function pairedBranches(e, settings, plan, fixed = []) {
  const branches = probeBranches(e, settings, plan.branches);
  const tee = new Map(fixed.map(row => [spellingIdentity(row.word), row]));
  const comparisons = [], directBranches = [];
  for (const [index, [setup, second, onward]] of plan.branches.entries()) {
    if (!second) continue;
    const key = spellingIdentity(second), existing = tee.get(key);
    const plannedDirect = branches.find(b => !b.landing && spellingIdentity(b.setup) === key);
    let direct, replay;
    if (existing) {
      const {event, error} = existing;
      direct = {word: second, arrived: !!event?.waypoint_reached, outcome: event?.outcome ?? null, ...(error ? {error} : {})};
    } else if (plannedDirect) {
      direct = plannedDirect.shots[0];
    } else {
      [replay] = probeBranches(e, settings, [[second, '', onward]]);
      direct = replay.shots[0];
    }
    if (direct.arrived) {
      replay ??= plannedDirect ?? probeBranches(e, settings, [[second, '', onward]])[0];
      assert(replay.reached);
      if (!plannedDirect) directBranches.push(replay);
    }
    comparisons.push({setup, second, secondSubmitted: branches[index].shots[1]?.word === second && !branches[index].shots[0]?.arrived,
      setupArrived: !!branches[index].shots[0]?.arrived, direct, directLanding: replay?.actualLanding ?? null,
      reuse: existing ? 'fixed' : plannedDirect ? 'context' : null});
  }
  return {branches, comparisons, directBranches};
}

// One bounded original-tee follow-up from each distinct actual contextual landing.
// Replay only the already frozen successful prefix; never search for a landing.
export function teeReturnChecks(e,settings,context) {
 const landings=new Map();
 for(const branch of [...context.branches,...context.directBranches]) {
  if(!branch.reached)continue;
  const key=spellingIdentity(branch.actualLanding);if(landings.has(key))continue;
  const g=new Game(e,settings.start,settings.target,settings.threshold,settings);
  const prefix=[];for(const shot of branch.shots){if(g.won||g.stage===1)break;g.submit(shot.word);prefix.push(shot.word);}
  assert.equal(spellingIdentity(g.current),key);
  let result;
  if(g.won)result={skipped:'already completed on earned entry',won:false};
  else {try{const r=g.submit(settings.start);result={word:settings.start,success:r.success,outcome:r.outcome,won:g.won,origin:r.origin,destination:r.destination};}catch(error){result={word:settings.start,error:error.message,won:false};}}
  landings.set(key,{landing:branch.actualLanding,prefix,result});
 }
 return [...landings.values()];
}
