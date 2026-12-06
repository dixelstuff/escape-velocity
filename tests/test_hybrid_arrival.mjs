import assert from 'node:assert/strict';
import {Game,restoreGame} from '../static/engine.mjs';
import {evaluateHybridArrival,hybridSettings} from '../static/hybrid-arrival-evaluator.mjs';
import {hybridRule,hybridThreshold,validHybridRule,HYBRID_ARRIVAL_VERSION} from '../static/hybrid-arrival-policy.mjs';
import {loadResearchModel,researchSettings} from '../scripts/cleverness-research-utils.mjs';
import {semanticRouteKey} from '../static/semantic-analysis.mjs';
import {playtestHoleKey} from '../static/cleverness-playtest-data.mjs';
const {e}=loadResearchModel();
assert.equal(hybridThreshold(null),.4);assert.equal(hybridThreshold(.45943832211787594),.46943832211787595);
assert.equal(validHybridRule({version:HYBRID_ARRIVAL_VERSION,threshold:.39,after:0}),false);
assert.equal(validHybridRule({version:HYBRID_ARRIVAL_VERSION,threshold:.45,after:1}),false);
const warn=hybridSettings(researchSettings('warn','class','request')),certificate=evaluateHybridArrival(e,warn);
assert.equal(certificate.allowed,true);assert.equal(certificate.witness,'must');assert.equal(certificate.rule.threshold,certificate.maximum+.01);
const old=new Game(e,warn.start,warn.target,warn.threshold,{...warn,no_direct_completion:false});assert.equal(old.submit('must').waypoint_finish,true);
const current=new Game(e,warn.start,warn.target,warn.threshold,{...warn,dogleg_finish_rule:certificate.rule});const entry=current.submit('must');assert.equal(entry.waypoint_reached,true);assert.equal(entry.won,false);assert.equal(entry.dogleg_finish_deferred,true);assert.equal(current.state().attempts,1);assert.deepEqual(restoreGame(e,current.state()).state(),current.state());
const pen=evaluateHybridArrival(e,hybridSettings(researchSettings('pen','alert','hard')));assert.equal(pen.allowed,false);assert.ok(pen.maximum>=.5);
// The literal 0.50 boundary is a hard veto, not a rounded threshold bucket.
const words=['tee','bend','flag','landing'],synthetic={words,index:new Map(words.map((w,i)=>[w,i])),hub:()=>0,cosine(a,b){if(a===b)return 1;return ({'bend|landing':.3,'landing|tee':.5,'flag|landing':.5})[[a,b].sort().join('|')]??.01;}};
assert.equal(evaluateHybridArrival(synthetic,{...researchSettings('tee','bend','flag'),plural_rescue:false,family_rescue:false}).allowed,false);
// A useful existing second-leg shot retains ordinary finishing/contact semantics.
const s=hybridSettings(researchSettings('cucumber','cosmetics','iceberg')),g=new Game(e,s.start,s.target,s.threshold,{...s,dogleg_finish_rule:hybridRule(null)});assert.equal(g.submit('cream').won,false);assert.equal(g.submit('lettuce').won,true);assert.equal(g.state().attempts,3);
const saved=g.state();assert.notEqual(semanticRouteKey(saved),semanticRouteKey({...saved,dogleg_finish_rule:hybridRule(.42)}));assert.notEqual(playtestHoleKey(saved),playtestHoleKey({...saved,dogleg_finish_rule:hybridRule(.42)}));
console.log('Hybrid arrival passed: exhaustive real-word certification, exact cutoff/margin, deferred arrival, legacy replay, ordinary second-leg finish and scoring-cache separation.');
