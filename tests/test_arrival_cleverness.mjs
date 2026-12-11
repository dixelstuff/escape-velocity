import fs from 'node:fs';import assert from 'node:assert/strict';
import {Game} from '../static/engine.mjs';
import {newArrivalRule,arrivalPair} from '../static/arrival-pairs.mjs';
import {loadResearchModel,researchSettings} from '../scripts/cleverness-research-utils.mjs';
import {CombinedClevernessAnalyser} from '../static/combined-cleverness/index.mjs';
import {activeClevernessKey} from '../static/active-cleverness.mjs';
const {e,config}=loadResearchModel(),fetcher=async url=>new Response(fs.readFileSync(new URL(url))),analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher});
const cases=JSON.parse(fs.readFileSync('tests/arrival-pair-fixtures.json')).cases,results=[];
for(const c of cases){
 const s={...c.saved_state_before,pair_arrival:newArrivalRule(0),no_direct_completion:true},g=new Game(e,s.start,s.final_target,s.final_threshold,s);
 for(const h of s.history)g.submit(h.word);
 const event=g.submit(c.manual_prefix.at(-1)),grade=arrivalPair(...c.pair);
 assert.equal(!!event.pair_arrival,!!grade,c.case_id);
 assert.equal(event.destination,c.ordinary_event.destination);assert.equal(event.launch,c.ordinary_event.launch);assert.equal(event.required,c.ordinary_event.required);assert.equal(event.safe,c.ordinary_event.safe);
 if(c.boundary==='subsequent-flag-finish'){
  assert.ok(g.won);const state=g.state(),r=await analyser.analyse(state);assert.equal(r.combined.mechanics_preserved,true);assert.equal(r.key,activeClevernessKey(state,config.vector_sha256));assert.deepEqual(r.reproducibility.input.state.pair_arrival,state.pair_arrival);assert.equal(r.band_free.legs.reduce((n,l)=>n+l.strokes,0),state.attempts);assert.ok(Number.isFinite(r.band_free.unrounded_score));assert.equal(r.reproducibility.evidence.finishing_role.available,true);results.push({case:c.case_id,grade,assistance:event.pair_arrival,strokes:state.attempts,score:r.band_free.unrounded_score,finishing_role:r.reproducibility.evidence.finishing_role,continuation:r.dogleg_continuation});
  fs.writeFileSync('reports/graded-pairs-refresh-2026-12-11/arrival-replay-'+c.case_id+'-fixture.json',JSON.stringify({settings:s,state},null,2)+'\n');
 }else results.push({case:c.case_id,grade,assisted:!!event.pair_arrival,waypoint_reached:!!event.waypoint_reached});
}
const s={...researchSettings('perform','plate','charge'),pair_arrival:newArrivalRule(0),spelling_equivalence:'uk-us-v1',dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4264733504148899,after:0}},g=new Game(e,s.start,s.target,s.threshold,s);for(const w of ['show','home','run'])assert.ok(g.submit(w).success);assert.ok(g.won);const state=g.state(),r=await analyser.analyse(state);assert.ok(Number.isFinite(r.band_free.unrounded_score));assert.deepEqual(r.reproducibility.input.state.pair_arrival,state.pair_arrival);results.push({case:'HOME',score:r.band_free.unrounded_score,strokes:state.attempts,access:r.dogleg_access,continuation:r.dogleg_continuation});fs.writeFileSync('reports/graded-pairs-refresh-2026-12-11/arrival-replay-HOME-fixture.json',JSON.stringify({settings:s,state},null,2)+'\n');
fs.writeFileSync('reports/graded-pairs-refresh-2026-12-11/arrival-replay-mechanical-evidence.json',JSON.stringify(results,null,2)+'\n');
console.log('Arrival Cleverness passed: ten actual historical fixtures, grade exclusions, exact original contact/safety/destination, saved-rule full combined scoring and automatic stroke/role evidence.');
