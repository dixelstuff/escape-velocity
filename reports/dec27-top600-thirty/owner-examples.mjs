import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game} from '../../static/engine.mjs';
import {dailyManifest} from '../../static/public-manifest.mjs';
import {pairHybridSettings} from '../../static/hybrid-arrival-policy.mjs';
import {newContactRule,ACTIVE_OUTGOING_CONTACT_VERSION} from '../../static/contact-adjustments.mjs';
import {newDoglegEntry} from '../../static/dogleg-entry.mjs';
import {newBreadthEligibility} from '../../static/breadth-eligibility.mjs';
import {newShortLegRecovery} from '../../static/short-leg-recovery.mjs';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {CombinedClevernessAnalyser,RELEASE} from '../../static/combined-cleverness/index.mjs';
import {exampleRoutes as before} from '../../static/example-routes.mjs';
import {currentDoglegRules} from '../../static/dogleg-placement-catalogue.mjs';
import {currentFlagRule} from '../../static/flag-finish-catalogue.mjs';
const R='reports/dec27-top600-thirty',read=p=>JSON.parse(fs.readFileSync(p));
const rows=read(R+'/owner-played-routes.json'),{e,config}=loadResearchModel();
const analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:async file=>new Response(fs.readFileSync(file))});
const results=[],failed=[];
for(const row of rows){
 const hole=dailyManifest.holes.find(h=>h.id===row.id);assert(hole);
 const s={...pairHybridSettings(hole.settings),dogleg_finish_rule:hole.settings.dogleg_finish_rule,
  contact_adjustment:newContactRule(0,null,ACTIVE_OUTGOING_CONTACT_VERSION),dogleg_entry:newDoglegEntry(0),
  breadth_eligibility:newBreadthEligibility(0),short_leg_recovery:newShortLegRecovery(0),
  challenge:{id:row.id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true}};
 Object.assign(s,currentDoglegRules(s,0,config.vector_sha256)??{});
 s.flag_finish_hold=currentFlagRule(s,0,config.vector_sha256);
 let g,shots,words,chosen;
 const attempts=[];
 const options=[row.best,...row.alternatives].filter((r,i,all)=>all.findIndex(o=>JSON.stringify(o.state.route)===JSON.stringify(r.state.route))===i);
 for(const option of options){
  g=new Game(e,s.start,s.target,s.threshold,s);shots=[];words=option.state.history.map(shot=>shot.word);
  let error=null;
  try{for(const word of words){if(g.won)break;const shot=g.submit(word);shots.push(shot);if(!shot.success)break;}}catch(e){error=e.message;}
  const valid=g.won&&shots.every(shot=>shot.success)&&JSON.stringify(g.route)===JSON.stringify(option.state.route);
  attempts.push({journeyId:option.journeyId,route:option.state.route,valid,error,shots});
  if(valid){chosen=option;break;}
 }
 if(!chosen){failed.push({id:row.id,attempts});continue;}
 const score=await analyser.analyse(g.state());
 assert.equal(score.score,score.band_free.score);
 results.push({id:row.id,hole:row.words,words,route:g.route,strokes:g.state().attempts,score:score.score,
  unrounded:score.unrounded_score,source:chosen.export,journeyId:chosen.journeyId,selectionReason:chosen===row.best?'Actual owner feedback route; preference preserved':'Earlier actually played owner finish; best historical finish does not replay under current rules',attempts,scoreVersion:RELEASE.score_version});
 console.log('Owner route verified',results.length,'of18');
}
fs.writeFileSync(R+'/owner-example-verification.json',JSON.stringify({results,failed},null,2)+'\n');
assert.equal(failed.length,0,'Owner routes require review; do not replace them with invented routes.');assert.equal(results.length,18);
const entries={...before};for(const r of results)entries[r.id]={strokes:r.strokes,score:r.score,route:r.route};
fs.writeFileSync('static/example-routes.mjs','// Owner-selected recorded play; current native replay and v18 scoring.\nexport const scoreVersion='+JSON.stringify(RELEASE.score_version)+';\nexport const exampleRoutes='+JSON.stringify(entries,null,1)+';\n');
const picks=read('scripts/example-route-picks.json');
for(const r of results){const p={id:r.id,hole:r.hole,words:r.words},index=picks.findIndex(p=>p.id===r.id);if(index<0)picks.push(p);else picks[index]=p;}
fs.writeFileSync('scripts/example-route-picks.json',JSON.stringify(picks,null,2)+'\n');
console.log('Verified18 exact owner examples; preserved unrelated examples and durable picks.');
