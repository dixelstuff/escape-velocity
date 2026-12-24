import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {newDoglegEntry} from '../../static/dogleg-entry.mjs';
import {evaluateHybridArrival} from '../../static/hybrid-arrival-evaluator.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {fullGameLegAccess} from '../../scripts/authoring-checks.mjs';
import {freezeEditorialPlan,editorialEvidence} from '../../scripts/authoring-editorial-review.mjs';
import {boundedChecks,read} from './screen.mjs';
import {contextSettings,standing,pairedBranches,compact,teeReturnChecks} from './context.mjs';
export const path=f=>new URL(f,import.meta.url);
export const sha=b=>createHash('sha256').update(b).digest('hex');
export const write=(f,x)=>fs.writeFileSync(path(f),JSON.stringify(x)+'\n',{flag:'wx'});
const [mode, stage, lo, hi]=process.argv.slice(2);
if(mode==='freeze'){
 const {nominations}=read('nominations.json'), bank=read('word-pool.snapshot.json').words;
 // Prior independently written dogleg-only notes contain no contact outcomes.
 const doglegs=new Map(fs.readFileSync(path('../first-thought-fifteen-2026-12-20/dogleg-guesses.txt'),'utf8').trim().split('\n').map(line=>{
  const [word,...groups]=line.split('|');return [word,groups.flatMap(group=>{
   const [reading,guesses]=group.split('=');return guesses.split(',').map(word=>({word,reading}));
  })];
 }));
 for(const source of fs.readdirSync(path('./')).filter(f=>/^dogleg-only-\d+\.txt$/.test(f)).sort()){
  for(const line of fs.readFileSync(path(source),'utf8').trim().split('\n')){
   const [word,...groups]=line.split('|');doglegs.set(word,groups.flatMap(group=>{const [reading,guesses]=group.split('=');return guesses.split(',').map(word=>({word,reading}));}));
  }
 }
 const src=fs.readFileSync(path(`plans-${stage}.txt`));
 const plans=src.toString().trim().split('\n').map(line=>{
  const [n,b]=line.split('|'), number=Number(n), [a,d,f]=nominations[number-1][1];
  const [first,direct,via]=b.split(';'), [tee,onward]=first.split('/'), [dogGuess,dogOnward]=direct.split('/');
  const guesses=bank[d].ideas.map(word=>({word:word.toLowerCase(),reading:`Previously frozen independent ${d} association: ${word}`}));
  const standalone=guesses.slice(0,6);
  const alternatives=[];
  if(dogGuess!==tee)alternatives.push([dogGuess,'',dogOnward]);
  if(via)alternatives.push(via.split('/'));
  let plan; try { plan=freezeEditorialPlan({words:[a,d,f],standalone,firstThought:{tee,onward,reading:`${a} → ${tee} in the context of ${d}`,onwardReading:`${tee} → ${onward} in the context of ${f}`},alternatives}); } catch(error) { throw new Error(`${number}: ${d} ${JSON.stringify(standalone)}`,{cause:error}); }
  return {number,plan};
 });
 assert.equal(new Set(plans.map(p=>p.number)).size,plans.length);
 write(`frozen-${stage}.json`,{sourceSha256:sha(src),plans});
 console.log('Froze',plans.length,'standalone and contextual plans');
}
if(mode==='check'){
 const frozen=read(`frozen-${stage}.json`);
 assert.equal(frozen.sourceSha256,sha(fs.readFileSync(path(`plans-${stage}.txt`))));
 const {e}=loadResearchModel(), {associations}=read('pool.json');
 const rows=[];
 for(const {number,plan} of frozen.plans.slice(Number(lo),Number(hi))){
  const [tee,dogleg]=plan.words;
  const geometry=standing(e,dogleg,plan.standalone.map(g=>g.word));
  const reject=(reason,extra={})=>rows.push({number,planHash:plan.sha256,reason,geometry,...extra});
  if(!geometry.some(r=>r.placement!=='outside'&&r.placement!=='unsupported')){reject('Standalone ideas give no clear direction');continue;}
  const prelim=contextSettings(plan.words);
  const possible=pairedBranches(e,prelim,plan);
  if(![...possible.branches,...possible.directBranches].some(r=>r.reached)){reject('Frozen contextual probes did not offer a turn within two',possible);continue;}
  const certificate=evaluateHybridArrival(e,researchSettings(...plan.words),{accessCheck:fullGameLegAccess});
  if(!certificate.allowed){reject(certificate.reason);continue;}
  const settings={...prelim,dogleg_finish_rule:certificate.rule,dogleg_entry:newDoglegEntry(0)};
  const checks=boundedChecks(e,settings,associations[tee].ideas,associations[dogleg].synonyms);
  if(!checks.allowed){reject(checks.reasons.join('; '));continue;}
  const {branches,comparisons,directBranches}=pairedBranches(e,settings,plan,[...checks.opening.shots,...checks.opening.watchShots,...checks.opening.colours.shots,...checks.synonyms.shots]);
  const teeReturns=teeReturnChecks(e,settings,{branches,directBranches});
  if(teeReturns.some(r=>r.result.won)){reject('Original tee gives routine immediate finish',{teeReturns});continue;}
  const proof=editorialEvidence(plan,{geometry,branches,colours:checks.opening.colours});
  const openings=checks.opening.shots.filter(r=>r.event?.success&&r.event.destination>r.event.leg_baseline).map(r=>[r.word,Number((r.event.destination-r.event.leg_baseline).toFixed(3)),!!r.event.waypoint_reached]);
  const colours=checks.opening.colours.arrivalWords;
  const watched=checks.opening.watchShots.filter(r=>r.event?.waypoint_reached).map(r=>r.word);
  rows.push({number,planHash:plan.sha256,reason:null,geometry,branches,comparisons,directBranches,teeReturns,proof,certificate,colours,watched,openings});
  console.log(number,plan.words.join(' '),'|',geometry.filter(r=>r.placement==='inside'||r.placement==='near').map(r=>r.word+':'+r.placement[0]).join(','),'|',compact([...branches,...directBranches]),'|',JSON.stringify(openings),'| direct',comparisons.map(c=>c.second+':'+(c.direct.arrived?'ARR':c.direct.outcome??'bad')).join(','),'| colour',colours.join(','),'watch',watched.join(','));
 }
 write(`review-${stage}-${lo}-${hi}.json`,rows);
}
