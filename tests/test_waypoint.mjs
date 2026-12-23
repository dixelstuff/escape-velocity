import {wordLieKey,currentLieKey} from '../static/word-lies.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Game,Embeddings,decodeHalf,restoreGame,createBrowserClient,resumeWaypoint} from '../static/engine.mjs';
import {restartSettings,startupAction} from '../static/startup.mjs';
import {chipRange} from '../static/chip-range.mjs';
import {mapLayout} from '../static/map.mjs';
import {greenContains,greenPoints,bunkerPoints,shoreY} from '../static/course-appearance.mjs';
import {waypointBunkers,waypointGreen,waypointBankY,waypointLayout,waypointPosition,waypointLake,waypointZone,waypointLandscape,waypointChipGuide,waypointAnchors,waypointBoundaryPosition} from '../static/waypoint-map.mjs';
import {courseTrees,clearOfCartPath,courseContinuation} from '../static/course-art.mjs';
import {previousAttempts,previousWordLabels} from '../static/attempt-ghosts.mjs';
const dir=new URL('../static/model/',import.meta.url),read=f=>readFileSync(new URL(f,dir)),c=JSON.parse(read('config.json')),b=read(c.vector_fallback),e=new Embeddings(JSON.parse(read(c.words_file)),decodeHalf(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)),300,new Uint8Array(read(c.hub_file)));
const holes=JSON.parse(readFileSync(new URL('../data/waypoint-holes.json',import.meta.url)));
const options=(h,attempt=1)=>({...h,finish_mode:'range',challenge:{version:'waypoint-trial-v1',par:h.par,attempt,id:'waypoint-test'}});
const fresh=(i=0,attempt=1)=>new Game(e,holes[i].start,holes[i].target,holes[i].threshold,options(holes[i],attempt));
let g=fresh();assert.equal(g.target,'library');assert.equal(g.stage,0);
const flagFirst=g.submit('galaxy');assert.equal(flagFirst.won,false);assert.equal(g.stage,0);assert.equal(g.target,'library');assert.equal(g.history.length,1,'the flag is an ordinary first-leg shot, not a shortcut past the dogleg');
g=fresh();
const reached=g.submit('books');assert.equal(reached.waypoint_reached,true);assert.equal(reached.won,false);assert.equal(reached.automatic_shot,undefined);
assert.equal(g.target,'galaxy');assert.equal(g.current,'books');assert.equal(g.stage,1);assert.equal(g.history.length,1);assert.equal(g.baseline,e.cosine('books','galaxy'));assert.equal(g.best_progress,g.baseline);
const saved=g.state();assert.deepEqual(restoreGame(e,saved).state(),saved);assert.equal(startupAction({state:saved},{}),'restore');
for(const narrow of [false,true]){
 const d=mapLayout(narrow),initial={...saved,stage:0,target:'library',history:[]};
 assert.ok(waypointZone(initial,d).includes('waypoint-zone'));assert.ok(!waypointZone(initial,d).includes('LAND HERE FIRST'));assert.equal(waypointZone(saved,d),'');assert.ok(waypointLandscape(saved,d).includes('url(#fairway-mown)'));
 const p=waypointPosition(saved,'books',d);g.submit('space');assert.deepEqual(waypointPosition(g.state(),'books',d),p,'earlier anchors do not move after the target switches');g=restoreGame(e,saved);
}
g.submit('space');assert.equal(g.won,true);assert.equal(g.state().attempts,3);assert.deepEqual(g.route,['penguin','books','space','galaxy']);assert.deepEqual(restoreGame(e,g.state()).state(),g.state());
g=fresh();g.submit('books');g.submit('stars');assert.equal(g.challenge_failed,true);const failed=g.state();
const restarted=restartSettings(failed,{});g=new Game(e,restarted.start,restarted.target,restarted.threshold,{...restarted,finish_mode:'range',challenge:{...failed.challenge,attempt:2}});
assert.equal(g.stage,0);assert.equal(g.current,'penguin');assert.equal(g.target,'library');assert.equal(g.history.length,0);
assert.equal(previousAttempts([{id:'failed',state:failed}],g.state(),'new').length,1,'second-leg failure remains available as previous attempt');
assert.ok(previousWordLabels(failed,mapLayout(true)).some(l=>l.word==='books'));
for(let n=1;n<=12;n++){g=fresh(0,n);assert.equal(g.challenge.attempt,n);assert.equal(g.submit('stars').success,false);assert.equal(g.challenge_failed,true);}
// Par is advisory during this individual trial: legal shots can continue beyond it.
g=fresh();g.submit('books');g.challenge.par=2;assert.equal(g.challenge_failed,false);g.submit('space');assert.equal(g.won,true);assert.equal(g.state().attempts,3);
for(const [index,route] of [[1,['paper','tree','wood','violin']],[2,['diamond','crystal']]]){
 g=fresh(index);for(const word of route)g.submit(word);assert.equal(g.won,true);assert.equal(g.state().attempts,index===1?5:3);assert.deepEqual(restoreGame(e,g.state()).state(),g.state());
}
console.log('Waypoint trial: mandatory zone, target/baseline switch, no free shot, saved replay, full resets, 12 attempts, advisory par, stable mobile/desktop anchors, and three real routes passed.');

const originalFetch=globalThis.fetch;
globalThis.fetch=async url=>{try{return new Response(readFileSync(new URL(url)));}catch{return new Response('',{status:404});}};
try{
 const client=await createBrowserClient();await client.request('new',options(holes[0]));
 const {state}=await client.request('submit',{word:'books'}),probe=restoreGame(e,state);
 assert.deepEqual(client.chipRange(state),chipRange(probe),'second-leg guide uses the final target and new baseline');
 assert.equal(client.canFinish(state),probe.finishesFrom(probe.current,state.progress));
 const failure=(await client.request('submit',{word:'stars'})).state;
 await client.request('new',options(holes[0],2));
 const retry=(await client.request('resume-waypoint',{state:failure,through:1,source_id:'browser-source'})).state;
 assert.equal(retry.current,'books');assert.equal(retry.history[0].assumed,true);
 assert.equal((await client.request('submit',{word:'space'})).state.attempts,3);
}finally{globalThis.fetch=originalFetch;}
console.log('Waypoint browser client: final-leg chip boundary and finish check use restored leg state.');

// A retry inherits the exact successful prefix, not a new free position.
const nextChallenge={...failed.challenge,attempt:2};
let resumed=resumeWaypoint(e,failed,1,nextChallenge,'source-journey');
assert.equal(resumed.current,'books');assert.equal(resumed.stage,1);assert.equal(resumed.target,'galaxy');assert.equal(resumed.state().attempts,1);
assert.equal(resumed.history[0].assumed,true);assert.equal(resumed.state().resumed_from.journey_id,'source-journey');
assert.deepEqual(restoreGame(e,resumed.state()).state(),resumed.state());
resumed.submit('space');assert.equal(resumed.won,true);assert.equal(resumed.state().attempts,3);assert.equal(resumed.history[1].assumed,undefined);
assert.deepEqual(restoreGame(e,resumed.state()).state(),resumed.state());
assert.equal(resumeWaypoint(e,failed,0,nextChallenge).stage,0);
assert.throws(()=>resumeWaypoint(e,failed,2,nextChallenge),/successful shots/);
assert.throws(()=>resumeWaypoint(e,failed,1,{...nextChallenge,id:'another-hole'}),/previous waypoint/);
assert.throws(()=>resumeWaypoint(e,failed,1,failed.challenge),/previous waypoint/);
for(const narrow of [false,true])for(const turn of ['up','down']){
 const s={...saved,waypoint:{...saved.waypoint,turn}},d=waypointLayout(mapLayout(narrow),s),a=waypointAnchors(d);
 assert.equal(d.greenBottom-d.greenTop,184);assert.equal(d.artScale,.8);
 assert.ok(turn==='up'?a.bend.y<a.tee.y&&d.greenTop>180:a.bend.y>a.tee.y&&d.greenBottom<250);
 const landscape=waypointLandscape(s,d,{phase:0});assert.ok(!landscape.includes('NaN'));assert.ok(landscape.includes('scorecard-sand'));assert.ok(landscape.includes('lake-clip'));
 assert.equal((landscape.match(/id="dogleg-centreline"/g)??[]).length,1);
 const guide=waypointChipGuide(s,d,{first:.14,last:.15});assert.ok(guide.includes('waypoint-chip-front'));assert.ok(guide.includes(`width="${d.zoneLeft}"`));
}
// Preserve the actual routes reported by the player while changing the artwork/retry UI.
for(const [index,route] of [[0,['book','atlas']],[1,['stick','fire','pit']],[2,['train','wedding','photo']]]){
 const trial=fresh(index);for(const word of route)trial.submit(word);assert.equal(trial.won,true,route.join(' → '));
}
console.log('Waypoint refinement: counted prefix retries, invalid retries, both dogleg directions, smaller green, front-only chip guide, and player routes passed.');

let multi=fresh(1);for(const word of ['paper','tree','wood','volcano'])multi.submit(word);
assert.equal(multi.challenge_failed,true);
const prefix=multi.state(),challenge={...prefix.challenge,attempt:2};
const firstLeg=resumeWaypoint(e,prefix,1,challenge),thirdShot=resumeWaypoint(e,prefix,3,challenge);
assert.equal(firstLeg.stage,0);assert.equal(firstLeg.current,'paper');assert.equal(firstLeg.history.length,1);
assert.equal(thirdShot.stage,1);assert.equal(thirdShot.current,'wood');assert.equal(thirdShot.history.length,3);assert.ok(thirdShot.history.every(h=>h.assumed));
thirdShot.submit('violin');assert.equal(thirdShot.won,true);assert.equal(thirdShot.state().attempts,5);assert.deepEqual(restoreGame(e,thirdShot.state()).state(),thirdShot.state());
console.log('Waypoint retries: browser API and first-/third-shot prefixes preserve targets, count and replay.');

// Keep the entire lower tee marker comfortably above the lake's first cut of rough.
for(const narrow of [false,true])for(const phase of [0,1,2,3,4,5,6]){
 const d=waypointLayout(mapLayout(narrow),{...saved,waypoint:{...saved.waypoint,turn:'up'}});
 const bank=shoreY(d.left,{...d,zoneLeft:d.width*.51},{lakeY:390,wave:35,phase})-15;
 assert.ok(bank-(d.teeY+44+4.5*d.artScale)>10,'tee marker has at least ten course units of fairway before the bank');
 assert.ok(waypointBankY(d,{phase},d.left)-(d.teeY+44+4.5*d.artScale)>10,'smoothed fairway cut leaves the full marker inside the fairway');
}

for(const narrow of [false,true])for(const turn of ['up','down']){
 const d=waypointLayout(mapLayout(narrow),{...saved,waypoint:{...saved.waypoint,turn}});
 const edge=turn==='up'?d.greenTop:d.greenBottom,sign=turn==='up'?1:-1;
 assert.equal(greenContains({x:d.greenCentre,y:edge+sign*5},d),false,'greenside bunker has a real recess');
 assert.equal(greenContains({x:d.greenCentre,y:edge+sign*40},d),true,'recess does not remove the usable green');
 assert.equal(greenContains({x:d.right,y:d.holeY},d),true,'flag remains on the green');
 const raw=greenPoints({...d,greenNotch:undefined}),shaped=greenPoints(d),index=turn==='up'?48:16;
 assert.ok(sign*(shaped[index].y-raw[index].y)>12);
}
console.log('Greenside bunker recess passed in both orientations and viewports.');

const discovery=holes.filter(h=>h.course_set==='waypoint-discovery-v1');
const routes=JSON.parse(readFileSync(new URL('./waypoint-discovery-routes.json',import.meta.url)));
assert.equal(discovery.length,12);assert.equal(new Set(discovery.map(h=>[h.start,h.waypoint.word,h.target].join(':'))).size,12);
for(const h of discovery){
 const sample=routes.find(r=>r.start===h.start&&r.waypoint===h.waypoint.word&&r.target===h.target);assert.ok(sample);
 const trial=new Game(e,h.start,h.target,h.threshold,options(h));
 for(const word of sample.route){if(trial.won)break;const r=trial.submit(word);assert.ok(r.success,`${h.start}: ${word} was ${r.outcome}`);}
 assert.ok(trial.won,`${h.start} has a verified finishing route`);assert.equal(trial.stage,1);assert.ok(trial.history.some(r=>r.waypoint_reached));
 assert.deepEqual(restoreGame(e,trial.state()).state(),trial.state());
}
console.log('All twelve remaining waypoint tests have a successful route through the mandatory zone and reproducible saves.');

for(const narrow of [false,true]){
 const up=waypointLayout(mapLayout(narrow),{...saved,waypoint:{...saved.waypoint,turn:'up'}}),down=waypointLayout(mapLayout(narrow),{...saved,waypoint:{...saved.waypoint,turn:'down'}});
 assert.notEqual(up.bendX,down.bendX);assert.notEqual(up.bendY,430-down.bendY);assert.notEqual(up.teeY,430-down.teeY);
 for(const d of [up,down]){
  const landscape=waypointLandscape(saved,d,{phase:2});
  const guide=landscape.match(/id="dogleg-centreline" d="([^"]+)"/)[1];assert.equal((guide.match(/ C/g)??[]).length,3,'centre trace follows the waypoint, fairway midpoint and green approach');
  assert.ok(landscape.includes('waypoint-dry-rough'),'cart paths stay off fairway and lake');
 }
}
console.log('Distinct dogleg geometry, two-segment centre trace, and masked rough paths passed.');

// Historical regression fixture; this layout is no longer in the selectable bank.
const butterfly={"start":"butterfly","waypoint":{"word":"swimming","threshold":0.27,"turn":"up"},"target":"medicine","threshold":0.27,"mode":"distance","launch_min":0.095,"launch_max":0.215,"par":4,"course_set":"waypoint-discovery-v1","course_number":5,"finish_mode":"range","success_mode":true,"success_version":"stroke-play-v1","par_estimate":{"version":"waypoint-par-v1","suggested_par":4,"sampled_routes":156,"best_sampled_strokes":3,"quick_opening_families":4,"strong_four_opening_families":5,"direct_legs":[{"start":"butterfly","target":"swimming"}]},"golden_paths":[["freestyle","stroke"]]};
const freestyle=new Game(e,butterfly.start,butterfly.target,butterfly.threshold,options(butterfly));
const freestyleHit=freestyle.submit('freestyle');assert.ok(freestyleHit.waypoint_reached);assert.ok(freestyleHit.leg_baseline>freestyleHit.leg_threshold);
for(const narrow of [false,true]){
 const d=waypointLayout(mapLayout(narrow),freestyle.state()),bend=waypointAnchors(d).bend;
 const landing=waypointPosition(freestyle.state(),'freestyle',d);assert.ok(((landing.x-bend.x)/(d.width*.065))**2+((landing.y-bend.y)/40)**2<1,'reached waypoint lies inside its ellipse');assert.notDeepEqual(landing,bend,'landings vary within the zone');
 const before={...freestyle.state(),history:[],stage:0};assert.deepEqual(waypointPosition(before,'freestyle',d,freestyleHit),landing,'flight preview reaches the same zone');
}
console.log('FREESTYLE regression passed: high opening cosine reaches and displays inside the waypoint.');

assert.equal(waypointZone({...freestyle.state(),stage:0},waypointLayout(mapLayout(true),freestyle.state()),true),'','occupied retry waypoint has no shading');

for(const narrow of [false,true])for(const turn of ['up','down'])for(const phase of [0,1,2,3,4,5,6]){
 const d=waypointLayout(mapLayout(narrow),{...saved,waypoint:{...saved.waypoint,turn}}),trees=courseTrees(d,{phase},waypointLake(d,{phase}));
 for(const match of trees.matchAll(/<g transform="translate\(([-\d.]+),([-\d.]+)\)"/g))assert.ok(clearOfCartPath({x:Number(match[1]),y:Number(match[2]),r:0},d),'tree centres stay off the actual drawn cart path');
 assert.equal(clearOfCartPath({...d.cartPath.points[24],r:10},d),false);
}
console.log('Cart path clearance passed for both doglegs, viewport widths and terrain phases.');

for(const narrow of [false,true])for(const turn of ['up','down'])for(const vertical of [.3,.5,.7]){
 const d=waypointLayout(mapLayout(narrow),{...saved,waypoint:{...saved.waypoint,turn}},{depth:.6,vertical});
 for(const b of waypointBunkers(d).slice(1)){
  const angle=b.angle*Math.PI/180;
  for(const p of bunkerPoints(b,2)){
   const x=b.x*d.width+p.x*Math.cos(angle)-p.y*Math.sin(angle),cy=b.y+p.x*Math.sin(angle)+p.y*Math.cos(angle),point={x,y:d.reflectY?430-cy:cy};
   assert.equal(greenContains(point,d),false,'sand bank stays outside the green');
   const distance=Math.min(...d.greenOutline.map((a,i)=>{const c=d.greenOutline[(i+1)%d.greenOutline.length],dx=c.x-a.x,dy=c.y-a.y,t=Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/(dx*dx+dy*dy)));return Math.hypot(point.x-a.x-t*dx,point.y-a.y-t*dy);}));
   assert.ok(distance>=1.79,'a tiny fringe strip separates bank and putting edge');
  }
 }
 const complex=waypointGreen(d,{phase:0});assert.ok(complex.includes('shared-collar-join'));assert.ok(!complex.includes('#9daf7d'),'greenside sand has no separate dark grass surround');
}
console.log('Unified green/sand collar and non-touching surfaces passed at both widths and directions.');

// A waypoint entry may already be inside final-target chip range. The display
// still has to give the next finishing shot forward space, in both orientations.
for(const narrow of [false,true])for(const turn of ['up','down']){
 const game=new Game(e,'laps','spin',.27,{mode:'distance',waypoint:{word:'health',threshold:.27,turn},finish_mode:'range',waypoint_auto_finish:false});
 game.submit('swimming');game.submit('fitness');const before=game.state();
 const d=waypointLayout(mapLayout(narrow),before),entry=waypointPosition(before,'fitness',d),flag=waypointAnchors(d).flag;
 const shot=game.submit('marketing');assert.ok(shot.automatic_shot);assert.ok(shot.destination<shot.leg_baseline);
 const preview=waypointPosition(before,'marketing',d,shot),landing=waypointPosition(game.state(),'marketing',d);
 assert.deepEqual(preview,landing,'preview and settled lie use the same final-leg scale');
 assert.ok(Math.hypot(landing.x-flag.x,landing.y-flag.y)<Math.hypot(entry.x-flag.x,entry.y-flag.y)*.4,'finishing shot lands forward in chip range');
 const replay=restoreGame(e,before),reused=replay.submit('swimming');
 assert.equal(reused.stage,1,'first-leg words may be used again in the final leg');
 assert.notDeepEqual(waypointPosition(replay.state(),'swimming',d,reused),waypointPosition(before,'swimming',d),'reused word uses its new leg position');
 const unused=restoreGame(e,before);assert.doesNotThrow(()=>unused.submit('health'),'unplayed waypoint word remains available on final leg');
}
console.log('LAPS / HEALTH / SPIN: forward chip landing, matching flight preview, reused words and unused waypoint word passed.');

const actualWaypoint=new Game(e,'penguin','galaxy',.27,{mode:'distance',launch_min:.01,launch_max:.01,waypoint:{word:'library',threshold:.27},finish_mode:'range',waypoint_auto_finish:false});
assert.ok(actualWaypoint.submit('library').waypoint_reached);
assert.throws(()=>actualWaypoint.submit('library'),/waypoint word has already been played/);
assert.equal(actualWaypoint.history.length,1,'repeating the actual waypoint word uses no shot');

// Reaching the waypoint also checks the new target, with a counted finishing stroke.
const auto=new Game(e,'laps','spin',.27,{mode:'distance',waypoint:{word:'health',threshold:.27},finish_mode:'range',challenge:{version:'stroke-play-v1',par:5,attempt:1,id:'waypoint-auto'}});
auto.submit('swimming');const finish=auto.submit('fitness');
assert.equal(finish.waypoint_reached,true);assert.equal(finish.waypoint_finish,true);assert.equal(finish.won,true);
assert.equal(finish.automatic_shot.word,'spin');assert.equal(finish.automatic_shot.origin,'fitness');
assert.equal(finish.automatic_shot.outcome,'chip','waypoint membership does not imply membership of the final green');
assert.equal(finish.automatic_shot.launch,e.cosine('fitness','spin'),'finish scoring uses the final target similarity');
assert.equal(auto.state().attempts,3);assert.deepEqual(auto.route,['laps','swimming','fitness','spin']);
assert.deepEqual(restoreGame(e,auto.state()).state(),auto.state());
assert.throws(()=>auto.submit('marketing'),/Hole complete/);
// Historical saves retain the original transition rule and can still be replayed exactly.
const old=new Game(e,'laps','spin',.27,{mode:'distance',waypoint:{word:'health',threshold:.27},finish_mode:'range',waypoint_auto_finish:false});
old.submit('swimming');old.submit('fitness');const oldState=old.state();assert.equal(oldState.waypoint_auto_finish,undefined);
assert.equal(restoreGame(e,oldState).won,false);old.submit('marketing');assert.deepEqual(restoreGame(e,old.state()).state(),old.state());
// Historical rules retain their original two-stroke completion on exact replay.
const toy={index:new Map(['tee','waypoint','hole','bridge','a','b','c','d','e','f','g'].map((w,i)=>[w,i])),hub:()=>0,cosine(a,b){if(a===b)return 1;if(a==='bridge'||b==='bridge')return .4;if(['waypoint','hole'].includes(a)||['waypoint','hole'].includes(b))return .02;return .5;}};
const albatross=new Game(toy,'tee','hole',.27,{no_direct_completion:false,mode:'distance',waypoint:{word:'waypoint',threshold:.27},finish_mode:'range',challenge:{version:'stroke-play-v1',par:5,attempt:1,id:'albatross'}});
const ace=albatross.submit('bridge');assert.ok(ace.waypoint_reached&&ace.automatic_shot);assert.equal(albatross.state().attempts,2);assert.equal(ace.golden_holed,undefined);assert.equal(ace.automatic_shot.outcome,'chip','the ball finishes across the final leg from its waypoint lie');
console.log('Waypoint auto-finish: correct final similarity, chip/putt choice, counted stroke, two-stroke albatross and historical replay passed.');

for(const setup of [5,6]){
 const capped=new Game(toy,'tee','hole',.27,{continuous_play:false,mode:'distance',waypoint:{word:'waypoint',threshold:.27},finish_mode:'range',challenge:{version:'stroke-play-v1',par:5,attempt:1,id:'waypoint-cap'}});
 for(const w of ['a','b','c','d','e','f','g'].slice(0,setup))capped.submit(w);
 const shot=capped.submit('bridge');assert.equal(capped.state().attempts,7,'automatic finish never exceeds the stroke cap');
 assert.equal(capped.won,setup===5);assert.equal(!!shot.automatic_shot,setup===5);
 assert.equal(shot.waypoint_finish,setup===5?true:undefined);assert.deepEqual(restoreGame(toy,capped.state()).state(),capped.state());
}

for(const narrow of [false,true])for(const turn of ['up','down']){
 const d=waypointLayout(mapLayout(narrow),{...saved,waypoint:{...saved.waypoint,turn}}),style={phase:1.2,lakeY:390,wave:35,bunkers:[]};
 const foreground=waypointLandscape(saved,d,style),lake=waypointLake(d,style),world=courseContinuation(d,style,{foreground,lake});
 assert.ok(world.includes(foreground),'result world reuses this exact dogleg landscape instead of a different hole');
 assert.ok(world.includes(lake.outline.map(p=>`${p.x},${p.y}`).join(' ')),'water detail clip follows the reflected lake');
 assert.ok(world.includes('continuation-water-details'));assert.ok(!world.includes('NaN'));
}

// The animation follows the visible putting surface, even when a range finish
// was recorded as a chip by semantic scoring.
const {automaticFinishMotion,shotMotion}=await import('../static/shot-motion.mjs');
const cactus=c.puzzles.find(h=>h.start==='cactus'&&h.waypoint?.word==='sewing');
const cactusGame=new Game(e,cactus.start,cactus.target,cactus.threshold,{...cactus,finish_mode:'range',challenge:{version:'stroke-play-v1',par:4,attempt:1,id:'cactus-putt'}});
for(const word of ['prick','needle','blood'])cactusGame.submit(word);
assert.equal(cactusGame.won,true);
const cactusState=cactusGame.state(),blood=cactusState.history.find(h=>h.word==='blood');
assert.equal(blood.automatic_shot.outcome,'chip','reproduces the scoring/presentation mismatch');
for(const narrow of [false,true]){
 const d=waypointLayout(mapLayout(narrow),cactusState),origin=waypointPosition(cactusState,'blood',d,blood);
 assert.equal(greenContains(origin,d),true,'BLOOD visibly lands on the putting surface');
 assert.equal(automaticFinishMotion(origin,d),'putt');
 for(const t of [.1,.3,.5,.7,.9])assert.equal(shotMotion(automaticFinishMotion(origin,d),origin,{x:d.right,y:d.holeY},t).lift,0,'on-green auto finish never lifts into the air');
 assert.equal(automaticFinishMotion(waypointAnchors(d).bend,d),'chip','fairway finishes keep their bounce');
}

const sonarGame=new Game(e,'dolphin','submarine',.27,{mode:'distance',launch_min:.095,launch_max:.215,waypoint:{word:'radio',threshold:.27},finish_mode:'range'});
sonarGame.submit('sonar');const radioHit=sonarGame.submit('radio'),beforeSonar=sonarGame.state(),sonarHit=sonarGame.submit('sonar');
assert.equal(sonarHit.stage,1);assert.equal(sonarHit.outcome,'miss');assert.ok(sonarHit.launch>=radioHit.required);assert.ok(sonarHit.launch<sonarHit.required);
const noPreviousSonar=restoreGame(e,beforeSonar);noPreviousSonar.history[0].word='unrelated';noPreviousSonar.route=noPreviousSonar.route.filter(w=>w!=='sonar');
assert.deepEqual(noPreviousSonar.shotResult('sonar'),restoreGame(e,beforeSonar).shotResult('sonar'),'prior first-leg use does not weaken SONAR on leg two');

// Final-leg lies follow the drawn fairway rather than a straight diagonal.
const {lakeContains}=await import('../static/course-appearance.mjs');
for(const narrow of [false,true])for(const turn of ['up','down']){
 const scene={...cactusState,waypoint:{...cactusState.waypoint,turn}},d=waypointLayout(mapLayout(narrow),scene);
 const art=waypointLandscape(scene,d),outlinePath=art.match(/id="waypoint-fairway"><path d="([^"]+)"/)[1];
 const values=outlinePath.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi).map(Number),outline=[];let p={x:values.shift(),y:values.shift()};
 while(values.length){const [bx,by,cx,cy,ex,ey]=values.splice(0,6),a=p;for(let i=0;i<30;i++){const t=i/30,u=1-t;outline.push({x:u**3*a.x+3*u*u*t*bx+3*u*t*t*cx+t**3*ex,y:u**3*a.y+3*u*u*t*by+3*u*t*t*cy+t**3*ey});}p={x:ex,y:ey};}
 if(d.reflectY)for(const p of outline)p.y=430-p.y;
 for(let destination=.10;destination<=.27;destination+=.01){
  const h={...blood,destination,leg_baseline:.03,stage:1,attempt:4},p=waypointPosition(scene,'test-lie',d,h);
  assert.ok(lakeContains(p,{outline})||greenContains(p,d),'second-leg ball stays on the fairway or green in either dogleg');
 }
}

// A real completed route deliberately reuses CLOAK across the waypoint.
const lace=new Game(e,'lace','plaid',.27,{mode:'distance',launch_min:.095,launch_max:.215,waypoint:{word:'witch',threshold:.27},finish_mode:'range'});
const firstCloak=lace.submit('cloak');lace.submit('witch');const secondCloak=lace.submit('cloak');
assert.equal(firstCloak.stage,0);assert.equal(secondCloak.stage,1);assert.equal(secondCloak.success,true);assert.equal(lace.won,true);
assert.deepEqual(restoreGame(e,lace.state()).state(),lace.state());

// The player's two KNIGHT lies remain separate, including in a replay's old route.
{
 const h=c.puzzles.find(h=>h.start==='beetle'&&h.waypoint?.word==='armour'&&h.target==='castle');
 const game=new Game(e,h.start,h.target,h.threshold,{...h,finish_mode:'range'});
 for(const w of ['horse','knight','armour','knight'])assert.equal(game.submit(w).success,true);
 const s=game.state(),knights=s.history.filter(h=>h.word==='knight');assert.equal(knights.length,2);
 assert.deepEqual(knights.map(h=>wordLieKey(h.word,h)),['knight@0','knight@1']);
 for(const narrow of [false,true]){
  const d=waypointLayout(mapLayout(narrow),s),old=previousWordLabels(s,d).filter(l=>l.word==='knight');
  assert.equal(old.length,2,'both leg occurrences survive retry/replay collection');
  assert.notDeepEqual(old[0].pos,old[1].pos,'each occurrence keeps its own ground anchor');
  assert.equal(old[0].resumeThrough,2,'the first occurrence still resumes the first leg');
 }
 const first={...s,current:'knight',history:s.history.slice(0,2)};
 assert.equal(currentLieKey(first),'knight@0');
 assert.equal(currentLieKey({...s,current:'knight'}),'knight@1');
}
console.log('Repeated cross-leg words keep distinct anchors, label identities and retry prefixes on both viewports.');

// New waypoint allowance, with distinct visuals for arrival versus near miss.
{
 const h=c.puzzles.find(h=>h.start==='candle'&&h.waypoint?.word==='optics');
 assert.equal(h.waypoint.threshold,.265);assert.equal(h.threshold,.27);
 const game=new Game(e,h.start,h.target,h.threshold,{...h,finish_mode:'range'}),light=game.submit('light');
 assert.equal(light.waypoint_reached,true,'LIGHT now reaches OPTICS');
 const legacy=new Game(e,h.start,h.target,h.threshold,{...h,waypoint:{...h.waypoint,threshold:.27},finish_mode:'range'}),near=legacy.submit('light');assert.equal(near.waypoint_reached,undefined);
 for(const narrow of [false,true])for(const turn of ['up','down']){
  const state={...game.state(),waypoint:{...h.waypoint,turn}},d=waypointLayout(mapLayout(narrow),state),bend=waypointAnchors(d).bend,pad=16*d.artScale+5;
  const inside=waypointPosition(state,'light',d,light),outside=waypointPosition(legacy.state(),'light',d,near),blocked=waypointBoundaryPosition(bend,d,false);
  assert.ok(Math.hypot((blocked.x-bend.x)/(d.width*.065+pad),(blocked.y-bend.y)/(40+pad))>=1-1e-7,'failed contact aimed at the waypoint must also stay outside');
  assert.ok(Math.hypot((inside.x-bend.x)/(d.width*.065-pad),(inside.y-bend.y)/(40-pad))<=1+1e-7);
  assert.ok(Math.hypot((outside.x-bend.x)/(d.width*.065+pad),(outside.y-bend.y)/(40+pad))>=1-1e-7);
 }
}

{
 const h=c.puzzles.find(h=>h.start==='bee'&&h.waypoint?.word==='politics'&&h.target==='radio');
 const g=new Game(e,h.start,h.target,h.threshold,{...h,finish_mode:'range'});
 assert.equal(g.submit('worker').success,true);
 const leader=g.submit('leader');assert.equal(leader.waypoint_reached,true);assert.equal(leader.waypoint_finish,true);
 assert.ok(leader.automatic_shot.launch>=leader.automatic_shot.required);
 assert.equal(g.state().attempts,3);assert.equal(g.won,true);
}

// SPONGE report: destination membership is independent of whether the swing connects.
const spongeHole=JSON.parse(readFileSync(new URL('../data/new-mixed-holes.json',import.meta.url))).find(h=>h.start==='sponge');
const spongeGame=()=>new Game(e,spongeHole.start,spongeHole.target,spongeHole.threshold,{...spongeHole,family_rescue:false});
const directPathology=spongeGame();directPathology.submit('cells');const weakPathology=directPathology.submit('pathology');
const viaPathogen=spongeGame();viaPathogen.submit('cells');viaPathogen.submit('pathogen');const reachedPathology=viaPathogen.submit('pathology');
assert.equal(weakPathology.inside,true);assert.equal(weakPathology.success,false);assert.equal(directPathology.stage,0);
assert.equal(reachedPathology.waypoint_reached,true);assert.equal(viaPathogen.stage,1);assert.equal(weakPathology.destination,reachedPathology.destination);
for(const narrow of [true,false])for(const turn of ['up','down']){
 const scene={...spongeHole,waypoint:{...spongeHole.waypoint,turn}},d=waypointLayout(mapLayout(narrow),scene),bend=waypointAnchors(d).bend;
 for(const [game,shot]of [[directPathology,weakPathology],[viaPathogen,reachedPathology]]){
  const p=waypointPosition(game.state(),'pathology',d,shot);
  assert.ok(Math.hypot((p.x-bend.x)/(d.width*.065),(p.y-bend.y)/40)<1,'weak inside-dogleg shots must be shown inside, without awarding the dogleg');
 }
 const before=new Game(e,scene.start,scene.target,scene.threshold,scene);before.submit('cells');before.submit('pathogen');
 const landmark=waypointPosition(before.state(),'microbiology',d);const hit=before.submit('microbiology');
 assert.equal(hit.waypoint_reached,true);assert.deepEqual(waypointPosition(before.state(),'microbiology',d,hit),landmark,'playing the named waypoint preserves its exact ground anchor');
}
// An invisible backward proposal must not become the current ball's label obstacle.
const {runInNewContext}=await import('node:vm');
const appSource=readFileSync(new URL('../static/app.js',import.meta.url),'utf8');
const ballSource=appSource.match(/function ballPosition\(word,event=null\)\{[^\n]+/)[0];
const currentScene=spongeGame();currentScene.submit('cells');currentScene.submit('bacteria');const currentBefore=currentScene.state(),backward=currentScene.submit('microscopic');
assert.equal(backward.outcome,'water');
for(const narrow of [true,false]){
 const d=waypointLayout(mapLayout(narrow),currentBefore),ball=runInNewContext('('+ballSource+')',{state:currentBefore,dimensions:()=>d,position:(word,event)=>waypointPosition(currentBefore,word,d,event)});
 assert.deepEqual({...ball('bacteria',backward)},{...ball('bacteria')},'hidden backward shot leaves the current ball obstacle exactly where it was');
}
const labelSource=readFileSync(new URL('../static/course-labels.mjs',import.meta.url),'utf8');
assert.match(labelSource,/state\.waypoint&&node\.key===waypointKey/,'reserve future ball clearance at the waypoint label before it is played');
console.log('Sponge regression passed: fixed destination membership, honest weak-hit ghosts, stable named dogleg, and no obstacle teleport on hidden backward shots.');

// Same destination word: intended zone and coordinates are independent of shot number/contact.
for(const narrow of [true,false])for(const turn of ['up','down']){
 const scene={...spongeHole,waypoint:{...spongeHole.waypoint,turn}},d=waypointLayout(mapLayout(narrow),scene);
 const a=waypointPosition(directPathology.state(),'pathology',d,weakPathology),b=waypointPosition(viaPathogen.state(),'pathology',d,reachedPathology);
 assert.deepEqual(a,b,'a missed swing and a later successful swing to the same word have the same intended waypoint lie');
 const legacy={...weakPathology};delete legacy.stage;delete legacy.inside;
 assert.deepEqual(waypointPosition(directPathology.state(),'pathology',d,legacy),a,'old events infer stage and membership from leg target/destination, never contact success');
}
assert.match(appSource,/labelSceneKey!==currentLabelScene\(\)/,'retry branches do not animate from unrelated old label positions');
assert.match(labelSource,/context\.measureText\(word\)/,'font measurement creates no visible SVG placeholders');
const mapperVersion=appSource.match(/waypoint-map\.mjs\?v=([A-Za-z0-9_.-]+)/)?.[1];assert(mapperVersion,'Current lies use a versioned mapper');assert(readFileSync(new URL('../static/attempt-ghosts.mjs',import.meta.url),'utf8').includes('waypoint-map.mjs?v='+mapperVersion),'Faded misses use the same versioned mapper as current lies');
console.log('Stable lies passed: identical weak/successful intended waypoint positions, legacy event inference, hidden measurements, retry-scene motion guard and unified ghost cache version.');

// The flag is a normal first-leg word, with a separate lie and label from the cup.
const flagPairs=new Map([['tee/waypoint',0],['hole/waypoint',.10],['hole/tee',.5]]);
const flagModel={index:new Map(['tee','waypoint','hole','bridge'].map((w,i)=>[w,i])),hub:()=>0,cosine(a,b){return a===b?1:flagPairs.get([a,b].sort().join('/'))??.4;}};
const flagGame=new Game(flagModel,'tee','hole',.27,{mode:'distance',waypoint:{word:'waypoint',threshold:.27},finish_mode:'range',waypoint_auto_finish:false});
const firstFlag=flagGame.submit('hole');assert.equal(firstFlag.success,true);assert.equal(firstFlag.waypoint_reached,undefined);assert.equal(flagGame.stage,0);assert.equal(flagGame.won,false);
for(const narrow of [true,false]){const d=waypointLayout(mapLayout(narrow),flagGame.state());assert.notDeepEqual(waypointPosition(flagGame.state(),'hole',d,firstFlag),waypointAnchors(d).flag);assert.deepEqual(waypointPosition(flagGame.state(),'hole',d,{stage:1}),waypointAnchors(d).flag);}
flagGame.submit('bridge');assert.equal(flagGame.stage,1);flagGame.submit('hole');assert.equal(flagGame.won,true);assert.equal(flagGame.state().attempts,3);assert.notEqual(wordLieKey('hole',firstFlag),currentLieKey(flagGame.state()));assert.deepEqual(restoreGame(flagModel,flagGame.state()).state(),flagGame.state());
console.log('First-leg flag passed: ordinary legal setup, mandatory dogleg, distinct first/second-leg lies, fixed flag landmark, reuse and saved replay.');
