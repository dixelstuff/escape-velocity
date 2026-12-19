import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {Game} from '../../static/engine.mjs';
import {newDoglegEntry} from '../../static/dogleg-entry.mjs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {isBlockedPlayWord} from '../../static/playable-vocabulary.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {authoringSettings} from '../../scripts/authoring-checks.mjs';
import {liveSettings,read,boundedChecks} from './screen.mjs';
const limit=1e-7;
const sha=x=>createHash('sha256').update(x).digest('hex');
export const contextSettings = words => liveSettings({...authoringSettings(researchSettings(...words)),dogleg_entry:newDoglegEntry(0),
  dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4,after:0}});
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
if(process.argv[1] && new URL(import.meta.url).pathname===process.argv[1]){
  const [stage='1']=process.argv.slice(2);
  const plan=new URL('context-plans-'+stage+'.txt',import.meta.url);
  const source=fs.readFileSync(plan), {nominations}=read('nominations.json');
  const {e}=loadResearchModel();
  const output=source.toString().trim().split('\n').map(line=>{
    const [key,path]=line.split('|');const [number,words]=nominations[Number(key)-1];
    const branches=path.split(';').map(item=>item.split('/'));
    const evidence=probeBranches(e,contextSettings(words),branches);
    console.log(number,words.join(' '),'|',compact(evidence));return {number,words,branches,evidence};
  });
  fs.writeFileSync(new URL('context-results-'+stage+'.json',import.meta.url),JSON.stringify({planSha256:sha(source),
    provisionalThreshold:.4,rows:output},null,2)+'\n',{flag:'wx'});
}
