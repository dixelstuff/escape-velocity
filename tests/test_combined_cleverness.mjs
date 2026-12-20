import fs from 'node:fs';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
import {CombinedClevernessAnalyser,makeCombinedReport,RELEASE} from '../static/combined-cleverness/index.mjs';
import {RELEASE as V15} from '../static/combined-cleverness/release-v15.mjs';
import {RELEASE as V12} from '../static/combined-cleverness/release-v12.mjs';
import {scoreCandidate} from '../static/combined-cleverness/candidate.mjs';
import {commonPivotTreatment} from '../static/combined-cleverness/common-pivot.mjs';
import {routeReuseTreatment} from '../static/combined-cleverness/route-reuse.mjs';
import {scoreVersionFor,matchesClevernessReport,activeClevernessKey,usesCombinedCleverness} from '../static/active-cleverness.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {BAND_FREE_VERSION} from '../static/cleverness-score-config.mjs';
import {DailyGame,DAILY_KEY} from '../static/daily-game.mjs';import {FlightLog} from '../static/flight-log.mjs';
import {mergeDailyRecords,mergeFlightRecords} from '../static/play-record-merge.mjs';
const fixtures=JSON.parse(fs.readFileSync('tests/combined-cleverness-fixtures.json')),{e,config}=loadResearchModel(),fetcher=async url=>new Response(fs.readFileSync(fileURLToPath(url))),analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher});
const archived=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher,release:V12});
const previousLive=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher,release:V15});
for(const f of fixtures){const before=JSON.stringify(f.state),r=await analyser.analyse(f.state),previous=await archived.analyse(f.state),v15=await previousLive.analyse(f.state);assert.ok(Math.abs(previous.unrounded_score-f.expected_v12_score)<1e-8);assert.notEqual(previous.key,r.key);assert.equal(matchesClevernessReport(f.state,previous),false);assert.deepEqual(previous.reproducibility.input.state,r.reproducibility.input.state);assert.deepEqual(previous.leg_efficiency,r.leg_efficiency);assert.deepEqual(previous.combined.native_components,r.combined.native_components);assert.equal(previous.combined.anchors.current,r.combined.anchors.current);assert.equal(JSON.stringify(f.state),before);assert.ok(matchesClevernessReport(f.state,r));assert.equal(r.primary_score,r.band_free.score);assert.equal(r.score,r.primary_score);assert.ok(Math.abs(v15.band_free.unrounded_score-f.expected_score)<1e-8);assert.equal(matchesClevernessReport(f.state,v15),false);assert.equal(r.combined.mechanics_preserved,true);assert.equal(r.components.strategic_effectiveness,r.combined.native_components.strategic_effectiveness);assert.deepEqual(r.reproducibility.input.state.dogleg_finish_rule,f.state.dogleg_finish_rule);assert.equal((await analyser.analyse(f.state)),r);}
assert.equal(BAND_FREE_VERSION,'band-free-harmonic-v9-finishing-role82','Native kernel identity remains frozen');assert.notEqual(RELEASE.score_version,BAND_FREE_VERSION);
for(const extra of [{waypoint:null},{headwind:{version:'test'}},{word_model:'alternate'},{semantic_bunker:{word:'test'}},{bunker_experiment:{}},{rules:'golf-fixed-v3'}]){const s={...fixtures[0].state,...extra};assert.equal(usesCombinedCleverness(s),false);assert.equal(scoreVersionFor(s),BAND_FREE_VERSION);}
// Failed lazy assets must produce an error and a working retry, never a v9 score labelled as combined.
let fail=true;const broken=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:async url=>{if(fail&&String(url).includes('direct-common')){fail=false;return new Response('not available',{status:503});}return fetcher(url);}});
await assert.rejects(()=>broken.analyse(fixtures[0].state),/503/);assert.ok(matchesClevernessReport(fixtures[0].state,await broken.analyse(fixtures[0].state)));
// Visit-time replacement may lower scores; preserve stroke achievements, routes, recency and another old best awaiting review.
const s=fixtures[0].state,r=await analyser.analyse(s),id=s.challenge.id,def={id,date:'2026-12-06',settings:{start:s.start,waypoint:s.waypoint,target:s.final_target}},best={state:s,strokes:s.attempts,route:s.route,journeyId:'j',cleverness:99,scoreVersion:BAND_FREE_VERSION,version:BAND_FREE_VERSION,score:99,unrounded:99},old={version:1,selected:def.date,holes:{[id]:{id,date:def.date,lastPlayedAt:'unchanged',bestStrokes:structuredClone(best),bestCleverness:structuredClone(best)}}},memory=new Map([[DAILY_KEY,JSON.stringify(old)]]),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)},daily=new DailyGame(storage,{holes:[def]},{today:()=>def.date});
assert.equal(daily.stats().completed,0);assert.deepEqual(daily.current().bestStrokes.state,s);assert.equal(daily.recordRetainedReport(s,r),true);assert.equal(daily.stats().completed,1);assert.equal(daily.current().bestStrokes.cleverness,r.band_free.unrounded_score);assert.equal(daily.current().lastPlayedAt,'unchanged');
for(const [a,b]of [[old,daily.data],[daily.data,old]])assert.equal(mergeDailyRecords(structuredClone(a),structuredClone(b)).holes[id].bestStrokes.cleverness,r.band_free.unrounded_score);
const log=new FlightLog(storage,()=> '2026-12-06',()=> 'j');log.begin(s,'Current',config.vector_sha256);assert.equal(log.recordClevernessPlaytest(r),true);assert.equal(log.active.cleverness_playtest.reproducibility,undefined);assert.equal(log.active.cleverness_playtest.primary_score,r.score);assert.equal(log.active.cleverness_playtest.key,activeClevernessKey(s,config.vector_sha256));
const stale={...structuredClone(log.active),cleverness_playtest:{route:s.route,band_free:{version:BAND_FREE_VERSION,unrounded_score:99}}};for(const [a,b]of [[stale,log.active],[log.active,stale]])assert.equal(mergeFlightRecords({version:1,journeys:[structuredClone(a)]},{version:1,journeys:[structuredClone(b)]}).journeys[0].cleverness_playtest.band_free.version,RELEASE.score_version);
const changedRules=structuredClone(log.active);changedRules.state.dogleg_finish_rule.threshold+=.001;delete changedRules.cleverness_playtest;const wrongRuleMerge=mergeFlightRecords({version:1,journeys:[structuredClone(log.active)]},{version:1,journeys:[changedRules]});assert.equal(wrongRuleMerge.journeys[0].cleverness_playtest,undefined,'A combined report for the same words but different saved threshold cannot leak across merges');
// The fixed head cannot penalise stronger role-owned expression evidence with everything else fixed.
const {model}=await analyser.resources(),{infer}=await import('../static/combined-cleverness/inference.mjs');for(const name of model.monotone_features){const i=model.feature_names.indexOf(name);assert.ok(i>=0&&model.coefficients[i]>=0);const f=Object.fromEntries(model.feature_names.map((n,j)=>[n,model.center[j]]));let previous=-Infinity;for(let v=0;v<=1;v+=.1){f[name]=v;const value=infer(model,f,70,1,100);assert.ok(value>=previous-1e-12);previous=value;}}
// Set a recognised edge to a singleton in the fixture so its protection is exercised.
const {store,expressions}=await analyser.resources();
const native=await analyser.native.analyse(fixtures[0].state);
const withProtectedSingleton=Object.create(store);
withProtectedSingleton.pairFeatures=async (a,b,...rest)=>{
 const features=await store.pairFeatures(a,b,...rest);
 if(a==='coat'&&b==='hook')features.swow_r123_participant_fraction=0.01;
 return features;
};
const frozen=await scoreCandidate(native,withProtectedSingleton,{recommended:model},expressions);
const tapered=await scoreCandidate(native,withProtectedSingleton,{recommended:model},expressions,{
 pairVersion:RELEASE.pair_version,singletonPresence:RELEASE.swow_singleton_presence
});
assert.equal(frozen.features.swow_r123_observed_mean,1);
assert.equal(tapered.features.swow_r123_observed_mean,0.625,'Only three of the four one-response pairs are unrecognised');
assert.equal(tapered.features.swow_r123_observed_min,0.5);
assert.deepEqual(Object.keys(frozen.features).filter(name=>frozen.features[name]!==tapered.features[name]),
 ['swow_r123_observed_mean','swow_r123_observed_min']);
assert(tapered.scores.recommended<frozen.scores.recommended);
// Use only successful manual shots, and count the arrival on the first leg.
const shot=(word,{success=true,waypoint_reached=false}={})=>({word,success,waypoint_reached});
const reuse=(history,score=95)=>routeReuseTreatment({start:'tee',waypoint:{word:'web'},history,automatic_shots:[shot('fly')]},RELEASE.route_reuse_policy,score);
const turn=shot('spider',{waypoint_reached:true});
const repeated=reuse([shot('silk'),turn,shot('silk')]);
assert.deepEqual(repeated.repeated_words,['silk']);
assert.equal(repeated.applied_points,10);
for(const [base,points] of [[70,4],[75,4],[80,5.5],[85,7],[90,8.5],[95,10],[99,10]]){
 assert.equal(reuse([shot('silk'),turn,shot('silk')],base).applied_points,points);
}
for(const base of [74.999,75.001,94.999,95.001]){
 const amount=x=>reuse([shot('silk'),turn,shot('silk')],x).applied_points;
 assert(Math.abs(amount(base+.001)-amount(base))<=.000301);
}
const named=reuse([shot('silk'),turn,shot('web')]);
assert.equal(named.named_dogleg_on_second_leg,true);
assert.equal(named.applied_points,4);
const both=[shot('silk'),turn,shot('silk'),shot('web'),shot('spider')];
assert.deepEqual(reuse(both).repeated_words,['silk','spider']);
assert.equal(reuse(both).applied_points,14,'Charge the repeat taper once and add four for the named dogleg');
assert.equal(reuse(both,85).applied_points,11,'Use the score before the named-dogleg deduction for the taper');
assert.equal(reuse(both,3).applied_points,3,'Final score floors at zero');
assert.equal(reuse([shot('fly'),turn,shot('tee'),shot('web',{success:false}),shot('fly',{success:false})]).applied_points,0,'Tee, misses, and automatic shots are not counted');
assert.equal(reuse([shot('silk'),shot('web',{waypoint_reached:true}),shot('scan')]).applied_points,0,'Named dogleg played on the first leg alone');
assert.equal(reuse([shot('colour'),turn,shot('color')]).applied_points,10,'Curated spelling equivalents count as the same word');
// Check the named target on the actual leg and preserve attested links through the pivot.
const pivotWord={position:2,evidence:{hub:.975,context_switch:0}};
const pivotNative={
 reproducibility:{input:{state:{route:['soothe','relax','time','food','apple'],waypoint:{word:'clock'},final_target:'apple'}},evidence:{position:2}},
 diagnostics:{stages:{landing:{word_evidence:[pivotWord]}}},
};
const pivotResult={scores:{recommended:96},anchors:{ingenuity:91},selection:{strongest_stage:'landing',strongest_sequence:['relax','time','food']}};
const treatment=()=>commonPivotTreatment(pivotNative,pivotResult,RELEASE,store.index);
assert.deepEqual(treatment().protected_by,[{role:'active_target',word:'clock'}]);
assert.equal(treatment().applied_points,0);
pivotNative.reproducibility.evidence.position=1;
const unprotected=treatment();
assert.equal(unprotected.active_target,'apple');
assert.equal(unprotected.applied_points,3.75,'Remove 75% of the five points above the anchor');
pivotNative.diagnostics.stages.landing.word_evidence.push(pivotWord);
assert.equal(treatment(),null,'Skip a pivot when the occurrence is ambiguous');
pivotNative.diagnostics.stages.landing.word_evidence.pop();
pivotResult.scores.recommended=90;
assert.equal(treatment(),null);
pivotResult.scores.recommended=96;
const withRepeat={...s,history:[shot('hand'),turn,shot('hand')]};
const combined=makeCombinedReport(withRepeat,native,{...pivotResult,ceiling:100,mechanics_preserved:true},RELEASE,unprotected);
assert.equal(combined.combined.route_reuse.cross_leg_repeat_points,10,'Compute the repeat deduction from the original combined score');
assert.equal(combined.unrounded_score,82.25);
console.log('Combined Cleverness passed: exact production scores, saved mechanical rules, native/combined isolation, lazy failure/retry, monotone expression evidence, lower-score revisit migration, durable results and stale-tab merge protection.');
