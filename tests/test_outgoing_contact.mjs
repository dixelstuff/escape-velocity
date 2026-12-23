import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {newBreadthEligibility} from '../static/breadth-eligibility.mjs';
import {CombinedClevernessAnalyser,RELEASE} from '../static/combined-cleverness/index.mjs';
import {newContactRule,ACTIVE_OUTGOING_CONTACT_VERSION,PREVIOUS_OUTGOING_CONTACT_VERSION} from '../static/contact-adjustments.mjs';
import {newDoglegEntry} from '../static/dogleg-entry.mjs';
import oldEntry from '../static/dogleg-entry-data-v8.mjs';
import {V9_UNIFIED_PAIR_ID} from '../static/unified-pairs.mjs';
import {createBrowserClient,Game,restoreGame} from '../static/engine.mjs';
import {pairHybridSettings} from '../static/hybrid-arrival-policy.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
import {newShortLegRecovery} from '../static/short-leg-recovery.mjs';
import {activeClevernessKey} from '../static/active-cleverness.mjs';

const {e,config}=loadResearchModel();
// Freeze the original selective-cut examples under their historical rule.
const rule=(after=0,previous=null)=>newContactRule(after,previous,'frequency-phrases-v14');
const liveRule=(after=0,previous=null)=>newContactRule(after,previous,ACTIVE_OUTGOING_CONTACT_VERSION);
function settings(id){
  const hole=dailyManifest.holes.find(candidate=>candidate.id===id);
  assert(hole,id);
  const {settings:definition}=hole;
  return {...pairHybridSettings(definition),dogleg_finish_rule:definition.dogleg_finish_rule,
    short_leg_recovery:newShortLegRecovery(0),dogleg_entry:{version:'setup-earned-entry-v8',data:oldEntry.id,after:0},breadth_eligibility:newBreadthEligibility(0),
    pair_arrival:{version:'graded-recognised-arrival-v10',data:V9_UNIFIED_PAIR_ID,allowance:.025,after:0},contact_adjustment:newContactRule(0,null,'frequency-phrases-v13'),
    challenge:{version:'stroke-play-v1',id,par:5,attempt:1,unlimited:true}};
}
function opener(id,updated){
  const s=settings(id);
  return new Game(e,s.start,s.target,s.threshold,updated?{...s,contact_adjustment:rule()}:s);
}
function prefix(game,words){
  for(const word of words)assert.ok(game.submit(word).success,word);
  return game;
}
function compare(id,words,word,wanted,stage){
  const before=prefix(opener(id,false),words),after=prefix(opener(id,true),words);
  const oldShot=before.submit(word),newShot=after.submit(word);
  assert.ok(oldShot.success,word);
  assert.equal(newShot.success,wanted,word);
  assert.equal(newShot.destination,oldShot.destination,word);
  if(wanted){
    if(stage==='setup')assert.ok(newShot.required>oldShot.required,word);
    else assert.equal(newShot.required,oldShot.required,word);
    assert.equal(newShot.won,oldShot.won,word);
    assert.equal(newShot.waypoint_reached,oldShot.waypoint_reached,word);
  }
  if(stage==='dogleg')assert.ok(oldShot.waypoint_reached&&!newShot.waypoint_reached);
  if(stage==='finish')assert.ok(oldShot.won&&!newShot.won);
  return {before,after};
}
const authorPracticeFeather='daily-2032-03-16';
const white=compare(authorPracticeFeather,['writing'],'white',false,'finish');
assert.deepEqual(prefix(opener(authorPracticeFeather,true),['writing']).entryDirectOptions(),
  prefix(opener(authorPracticeFeather,false),['writing']).entryDirectOptions(), 'The contact cut cannot relax the entry proof');
compare('daily-2031-05-15',[],'time',false,'dogleg');
compare('daily-2031-08-26',['shed'],'hand',false);
compare('daily-2029-11-28',['musical','highlight'],'half',false);
compare('daily-2031-06-13',[],'show',true,'setup');
compare('daily-2029-09-06',['curve'],'out',true,'setup');
compare('daily-2031-05-24',['look','designer'],'home',true);
compare('daily-2032-02-17',['screen','plot'],'plain',true);
compare('daily-2032-03-02',['results'],'birth',true);
compare('daily-2030-07-31',[],'set',true);

for(const g of [white.before,white.after])assert.deepEqual(restoreGame(e,g.state()).state(),g.state());
const old=prefix(opener(authorPracticeFeather,false),['writing']).state(),saved=white.before.state();
assert.ok(saved.won);
const fileFetch=async url=>new Response(fs.readFileSync(new URL(url)));
const originalFetch=globalThis.fetch,originalCaches=globalThis.caches;
globalThis.fetch=fileFetch;globalThis.caches=undefined;
try{
  const client=await createBrowserClient({progressive:false});
  const fresh=(await client.request('new',settings(authorPracticeFeather))).state;
  assert.deepEqual(fresh.contact_adjustment,liveRule());
  assert.deepEqual((await client.request('restore',{state:saved})).state,saved);
  assert.deepEqual((await client.request('restore',{state:old})).state,old);
  assert.deepEqual(client.retryNow(old,1,2).state.contact_adjustment,old.contact_adjustment);
  assert.deepEqual(client.restoreRetry(old).state,old);
  await assert.rejects(client.request('submit',{word:'actually'}),/Word not allowed/);
  const result=await client.request('submit',{word:'white'});
  assert.equal(result.event.success,false);
  assert.deepEqual(result.state.history[0],old.history[0]);
  assert.deepEqual(result.state.contact_adjustment,liveRule(1,old.contact_adjustment));
  assert.deepEqual(restoreGame(e,result.state).state(),result.state);
  assert.deepEqual(client.retryNow(result.state,0,3).state.contact_adjustment,old.contact_adjustment,'Tee retry retains the original rule; only a committed suffix adopts latest');
  const next=await client.request('submit',{word:'writing'});
  assert.deepEqual(next.state.contact_adjustment,liveRule());
}finally{
  globalThis.fetch=originalFetch;globalThis.caches=originalCaches;
}

// A mixed rule boundary remains valid when the independent scoring worker
// replays the route, and an unchanged old score keeps its existing identity.
const mixed=restoreGame(e,old);
mixed.contact_adjustment=rule(1,old.contact_adjustment);
const current=prefix(mixed,['paper']).state();
assert.ok(current.won);
const analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:fileFetch});
for(const [state,route] of [[saved,['author','writing','white','feather']],[current,['author','writing','paper','feather']]]){
  const report=await analyser.analyse(state);
  assert.deepEqual(report.route,route);
  assert.equal(report.key,activeClevernessKey(state,config.vector_sha256));
  assert.equal(report.scorer_version,RELEASE.score_version);
}
console.log('Outgoing contact passed: exact gate changes, distance, graded and directional protection, save boundaries, retry and Cleverness replay.');
