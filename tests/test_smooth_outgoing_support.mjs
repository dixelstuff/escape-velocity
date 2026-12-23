import assert from 'node:assert/strict';
import fs from 'node:fs';
import {outgoingSupportMultiplier} from '../static/outgoing-support-curve.mjs';
import {ACTIVE_OUTGOING_CONTACT_VERSION,PREVIOUS_OUTGOING_CONTACT_VERSION,newContactRule,contactWithoutOutgoingCut} from '../static/contact-adjustments.mjs';
import {createBrowserClient,Game,restoreGame} from '../static/engine.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
import {dailyManifest as permanentArchive} from '../static/daily-manifest.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {pairHybridSettings} from '../static/hybrid-arrival-policy.mjs';
import {newDoglegEntry} from '../static/dogleg-entry.mjs';
import {newBreadthEligibility} from '../static/breadth-eligibility.mjs';
import {newShortLegRecovery} from '../static/short-leg-recovery.mjs';

assert.equal(ACTIVE_OUTGOING_CONTACT_VERSION,'frequency-phrases-v15');
assert.equal(contactWithoutOutgoingCut(ACTIVE_OUTGOING_CONTACT_VERSION),'frequency-phrases-v13');
for(const h of [0,.5,1]){
  assert.equal(outgoingSupportMultiplier(0,h),1);
  assert.equal(outgoingSupportMultiplier(1/3,h),1);
  for(const at of [1/3,1])assert(Math.abs(outgoingSupportMultiplier(at-1e-7,h)-outgoingSupportMultiplier(at+1e-7,h))<1e-10);
  let previous=1;
  for(let i=0;i<=10000;i++){const value=outgoingSupportMultiplier(i/10000,h);assert(value<=previous+1e-12&&value>=.475-1e-12);previous=value;}
}
assert(Math.abs(outgoingSupportMultiplier(1,0)-.575)<1e-12);
assert(Math.abs(outgoingSupportMultiplier(1,1)-.475)<1e-12);
const {e}=loadResearchModel();
function settings(id){const h=[...dailyManifest.holes,...permanentArchive.holes].find(h=>h.id===id);assert(h,id);return {...pairHybridSettings(h.settings),dogleg_finish_rule:h.settings.dogleg_finish_rule,dogleg_entry:newDoglegEntry(0),breadth_eligibility:newBreadthEligibility(0),short_leg_recovery:newShortLegRecovery(0),challenge:{version:'stroke-play-v1',par:5,id:h.id,attempt:1,unlimited:true}};}
function prior(number,prefix){const s=settings(number),g=new Game(e,s.start,s.target,s.threshold,{...s,contact_adjustment:newContactRule(0,null,PREVIOUS_OUTGOING_CONTACT_VERSION)});for(const w of prefix)assert(g.submit(w).success,w);return g;}
for(const [number,prefix,word,success] of [['daily-2032-09-01',['friend'],'boat',false],['daily-2032-08-25',[],'movie',false],['daily-2031-05-24',['look','designer'],'home',false],['daily-2031-02-10',[],'wall',false]]){
  const old=prior(number,prefix),saved=old.state(),updated=restoreGame(e,saved);
  updated.contact_adjustment=newContactRule(updated.history.length,updated.contact_adjustment,ACTIVE_OUTGOING_CONTACT_VERSION);
  const before=old.submit(word),after=updated.submit(word);
  assert(before.success);assert.equal(after.success,success);assert.equal(after.destination,before.destination);
  assert.deepEqual(restoreGame(e,old.state()).state(),old.state());
  assert.deepEqual(restoreGame(e,updated.state()).state(),updated.state());
}
const old=prior('daily-2031-05-24',['look','designer']).state(),snapshot=JSON.stringify(old);
const fetchBefore=globalThis.fetch;globalThis.fetch=async url=>new Response(fs.readFileSync(new URL(url)));
try{
  const client=await createBrowserClient({progressive:false});
  const fresh=(await client.request('new',settings('daily-2031-05-24'))).state;assert.equal(fresh.contact_adjustment.version,ACTIVE_OUTGOING_CONTACT_VERSION);
  assert.deepEqual((await client.request('restore',{state:old})).state,old);
  assert.deepEqual(client.retryNow(old,old.history.length,2).state.contact_adjustment,old.contact_adjustment);
  assert.deepEqual(client.retryNow(old,0,3).state.contact_adjustment,old.contact_adjustment);
  assert.deepEqual(client.restoreRetry(old).state,old);
  await assert.rejects(client.request('submit',{word:'unsupportedwordhere'}));
  const shot=await client.request('submit',{word:'home'});assert.equal(shot.event.success,false);
  assert.deepEqual(shot.state.history.slice(0,old.history.length),old.history);
  assert.equal(shot.state.contact_adjustment.version,ACTIVE_OUTGOING_CONTACT_VERSION);
  assert.equal(shot.state.contact_adjustment.after,old.history.length);
  assert.deepEqual(restoreGame(e,shot.state).state(),shot.state);
  assert.equal(JSON.stringify(old),snapshot);
}finally{globalThis.fetch=fetchBefore;}
console.log('Smooth outgoing support: continuous curve, existing history, native examples, commit-only adoption and mixed-rule replay passed.');
