import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {Game,restoreGame,createBrowserClient} from '../static/engine.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {adminCollection} from '../static/public-course.mjs';
import {currentDoglegRules} from '../static/dogleg-placement-catalogue.mjs';
import {newDoglegPlacement,sha256} from '../static/dogleg-placement.mjs';
import {newFollowup} from '../static/dogleg-followup.mjs';
import {waypointLayout,waypointPosition,waypointAnchors} from '../static/waypoint-map.mjs';
import {mapLayout} from '../static/map.mjs';
import {semanticRouteKey} from '../static/semantic-analysis.mjs';
import {playtestHoleKey} from '../static/cleverness-playtest-data.mjs';
const {e}=loadResearchModel(),hole=adminCollection.holes.find(h=>h.id==='daily-2032-06-12');
for(const text of ['', 'abc','UK/US realise — realize'])assert.equal(sha256(text),crypto.createHash('sha256').update(text).digest('hex'));
const fetchBefore=globalThis.fetch,cacheBefore=globalThis.caches;
globalThis.caches=undefined;globalThis.fetch=async url=>new Response(fs.readFileSync(new URL(url)));
try{
 const client=await createBrowserClient({progressive:false});
 const body={...hole.settings,challenge:{id:hole.id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true}};
 const {state:fresh}=await client.request('new',body),make=(extra={})=>new Game(e,fresh.start,fresh.final_target,fresh.final_threshold,{...fresh,...extra,history:undefined});
 assert.ok(fresh.dogleg_placement.words.includes('not'));
 const native=make({dogleg_placement:null,dogleg_followup:null});assert.equal(native.dogleg_placement,null,'Offline construction never implicitly adopts a list');assert.equal(native.submit('not').waypoint_reached,true);
 const capped=make(),h=capped.submit('not');assert.ok(h.success);assert.equal(h.inside,false);assert.equal(h.destination,.26499);assert.equal(capped.stage,0);assert.equal(capped.state().progress,h.destination);assert.deepEqual(restoreGame(e,capped.state()).state(),capped.state());
 const recovery=capped.submit('guilty');assert.ok(recovery.waypoint_reached);assert.equal(capped.stage,1,'Permissive onward recovery still allows an accepted dogleg');
 const permissive=make();permissive.submit('not');const extra=permissive.submit('sheriff');assert.ok(extra.dogleg_followup);assert.ok(extra.waypoint_reached);
 const tooWeak=make();tooWeak.submit('not');assert.equal(tooWeak.submit('solicitor').success,false,'Ridiculously weak raw contact gets no special recovery');
 const advanced=make();assert.ok(advanced.submit('think').success);assert.equal(advanced.stage,0);const movedBack=advanced.submit('according');assert.ok(movedBack.success);assert.ok(movedBack.dogleg_placement);assert.equal(movedBack.dogleg_placement.actual_forward,false);assert.equal(movedBack.destination,.26499);assert.equal(advanced.stage,0);assert.equal(advanced.submit('hard').waypoint_reached,true);
 // Explicit aliases bind to one identity; a retained reading protects both spellings.
 for(const id of ['daily-2029-01-04','daily-2031-04-05']){const targetHole=adminCollection.holes.find(h=>h.id===id),r=currentDoglegRules({...targetHole.settings,challenge:{id,version:'stroke-play-v1',par:5}});assert.ok(!r?.dogleg_placement.words.includes('realize'));assert.ok(!r?.dogleg_placement.words.includes('realise'));}
 assert.equal(newDoglegPlacement({...fresh.dogleg_placement,words:['realise','realize']}).words.join(','),'realize');
 assert.throws(()=>make({dogleg_placement:{...fresh.dogleg_placement,words:['court']}}),/Invalid dogleg placement/);
 assert.throws(()=>make({hole_id:'another-hole'}),/exact standard hole/);
 assert.throws(()=>make({dogleg_followup:newFollowup(newDoglegPlacement({...fresh.dogleg_placement,words:['according']}))}),/exact saved placement/);
 const unruled={...fresh};delete unruled.hole_id;delete unruled.dogleg_placement;delete unruled.dogleg_followup;
 assert.notEqual(semanticRouteKey({...fresh,won:true}),semanticRouteKey({...unruled,won:true}));assert.notEqual(playtestHoleKey(fresh),playtestHoleKey(unruled));
 // Restoring, changing retry prefix, and invalid submissions never retroactively adopt.
 const old=make({dogleg_placement:null,dogleg_followup:null});old.submit('think');const saved=old.state(),serialized=JSON.stringify(saved);
 assert.deepEqual((await client.request('restore',{state:saved})).state,saved);
 await assert.rejects(client.request('submit',{word:'notarealwordxyz'}),/outside the supported vocabulary/);
 assert.deepEqual(client.restoreRetry(saved).state,saved);
 const adopted=await client.request('submit',{word:'according'});assert.equal(adopted.state.dogleg_placement.after,1);assert.equal(adopted.state.dogleg_followup.after,1);assert.deepEqual(adopted.state.history[0],saved.history[0]);assert.ok(adopted.event.dogleg_placement);assert.equal(JSON.stringify(saved),serialized);assert.deepEqual(restoreGame(e,adopted.state).state(),adopted.state);
 const selected=client.retryNow(adopted.state,0,2).state;assert.equal(selected.dogleg_placement.after,1,'Retry selection itself retains the saved policy');const committed=await client.request('submit',{word:'not'});assert.equal(committed.state.dogleg_placement.after,0);assert.ok(committed.event.dogleg_placement);
 // One existing projection/renderer supplies successful ball, missed ghost and preview.
 const strong=make();strong.submit('not');const hit=strong.submit('according');
 const weak=make();const miss=weak.submit('according');assert.equal(miss.success,false);assert.equal(miss.inside,true,'Miss keeps its native hit evidence');
 for(const narrow of [false,true])for(const turn of ['up','down']){
  const hitState={...strong.state(),waypoint:{...strong.waypoint,turn}},missState={...weak.state(),waypoint:{...weak.waypoint,turn}},d=waypointLayout(mapLayout(narrow),hitState);
  const ball=waypointPosition(hitState,'according',d,hit,client.doglegProjection(hitState,hit));
  const ghost=waypointPosition(missState,'according',d,miss,client.doglegProjection(missState,miss));
  const preview=waypointPosition(fresh,'according',d,miss,client.doglegProjection(fresh,miss,true));
  assert.deepEqual(ball,ghost);assert.deepEqual(ball,preview);assert.deepEqual(ball,waypointPosition(missState,'according',d,miss),'Opening screen uses saved projection before loading the model');const bend=waypointAnchors(d).bend;assert.ok(Math.hypot((ball.x-bend.x)/(d.width*.065),(ball.y-bend.y)/40)>1,'The existing padding places the whole ball visibly outside');
 }
 const noPlacement=make({dogleg_placement:null,dogleg_followup:null});noPlacement.submit('not');const legacy=noPlacement.state();assert.equal(client.doglegProjection(legacy,legacy.history[0]),undefined,'Historical successful landing keeps its original position');
 // A listed word below ordinary arrival is unaffected; the policy acts only at the turn.
 let normal=0;for(const w of fresh.dogleg_placement.words){const base=make({dogleg_placement:null,dogleg_followup:null}).pluralShot(w);if(!base.inside){assert.deepEqual(make().pluralShot(w),base);normal++;}}
 console.log(JSON.stringify({passed:true,normalBelowBand:normal,geometryVariants:4,aliasHoles:2}));
}finally{globalThis.fetch=fetchBefore;globalThis.caches=cacheBefore;}
