/** Exact native-vocabulary comparison from one legal dogleg lie per active hole.
 * This certifies mechanics, not the completeness of the incremental semantic bank. */
import {flagWitnessPrefixes} from './flag-finish-witnesses.mjs';
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {Game,createBrowserClient,restoreGame} from '../static/engine.mjs';
import {adminCollection} from '../static/public-course.mjs';import {exampleRoutes} from '../static/example-routes.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {isBlockedPlayWord} from '../static/playable-vocabulary.mjs';import {flagListed} from '../static/flag-finish-hold.mjs';
import {waypointLayout,waypointPosition,waypointAnchors} from '../static/waypoint-map.mjs';import {mapLayout} from '../static/map.mjs';
import {certificationBindings,verifyCertificationBindings} from './release-certification-bindings.mjs';
const i=process.argv.indexOf('--out'),out=i<0?'reports/flag-finish-release-2026-12-26/audits/flag-finish.json':process.argv[i+1];
const receiptFile=h=>{assert(/^[a-z0-9-]+$/.test(h.settings.course_set),'Expected the immutable authoring batch slug');return 'reports/'+h.settings.course_set+'/publication-receipts/'+h.id+'.json';};
const bindings=certificationBindings(['scripts/certify-flag-finish.mjs','scripts/flag-finish-witnesses.mjs',...adminCollection.holes.filter(h=>!exampleRoutes[h.id]).map(receiptFile)]),{e}=loadResearchModel();globalThis.caches=undefined;globalThis.fetch=async u=>new Response(fs.readFileSync(new URL(u)));const client=await createBrowserClient({progressive:false});
const counts={holes:0,words:0,exactShots:0,held:0,heldReachable:0,normalEvents:0,missAims:0,geometryChecks:0,recoveryWitnesses:0,nativeFollowups:0,weakRecoveryControls:0,entryFinished:0},rows=[];
const copy=g=>Object.assign(Object.create(Game.prototype),g,{history:[...g.history],route:[...g.route],automatic_shots:[...g.automatic_shots]});
for(const h of adminCollection.holes){
 const {state:s}=await client.request('new',{...h.settings,challenge:{id:h.id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true}});
 const make=()=>new Game(e,s.start,s.final_target,s.final_threshold,s),ex=exampleRoutes[h.id];let g=null;
 const prefixes=flagWitnessPrefixes(ex,ex?null:JSON.parse(fs.readFileSync(receiptFile(h))));
 for(const prefix of prefixes){const trial=make();try{for(const w of prefix){if(trial.stage===1||trial.won)break;const event=trial.submit(w);assert(event.success);}if(trial.stage===1){g=trial;break;}}catch{}}
 assert(g,h.id+' requires a legal dogleg witness');
 if(g.won){assert(!g.history.at(-1).flag_finish_held);counts.entryFinished++;counts.holes++;rows.push({id:h.id,entry:g.route,alreadyFinishedOnEntry:true});continue;}
 const native=Object.assign(Object.create(Game.prototype),g,{flag_finish_hold:null}),green=[],heldWords=[];
 for(const word of e.words){counts.words++;if(isBlockedPlayWord(word)||g.sameWord(word,g.current)||g.sameWord(word,g.target))continue;
  const destination=e.cosine(word,g.target),listed=flagListed(g,word);
  if(native.nativeFinishesFrom(word,destination,false))green.push(word);
  // Native finishing rescue only runs within the existing .025 finish shortfall.
  if(!listed&&native.finishShortfall(word,destination,false)>.025+1e-7&&counts.holes>=3)continue;
  const a=native.pluralShot(word),b=g.pluralShot(word);counts.exactShots++;
  if(a.success&&a.won&&listed){const {flag_finish_held,won,outcome,...rest}=b;assert(flag_finish_held);assert.equal(won,false);const {won:aw,outcome:ao,...ar}=a;assert.deepEqual(rest,ar);counts.held++;heldWords.push(word);}
  else{const {flag_finish_aim,...rest}=b;assert.deepEqual(rest,a,h.id+' '+word+' native event');if(flag_finish_aim){assert(listed&&!a.success);counts.missAims++;}counts.normalEvents++;}
 }
 const witnesses=[];
 for(const word of heldWords){
  const held=copy(g);let event;try{event=held.submit(word);}catch{continue;}assert(event.success&&!held.won);counts.heldReachable++;assert.equal(held.automatic_shots.length,0);assert.deepEqual(restoreGame(e,held.state()).state(),held.state());
  for(const narrow of [true,false])for(const turn of ['up','down']){const state={...held.state(),waypoint:{...held.waypoint,turn}},d=waypointLayout(mapLayout(narrow),state),p=waypointPosition(state,word,d,event),flag=waypointAnchors(d).flag,scale=d.artScale??1;assert(Math.hypot(p.x-flag.x,p.y-flag.y)>=(3*33+26.5)*scale-1e-7);counts.geometryChecks++;}
  let witness=null,weak=false;
  for(const next of green){if(flagListed(held,next)||held.sameWord(word,next))continue;const raw=e.cosine(word,next),before=Object.assign(Object.create(Game.prototype),held,{flag_finish_hold:null}).pluralShot(next),after=held.pluralShot(next);
   if(raw<.10-1e-7&&!before.success){assert.equal(after.success,false);weak=true;continue;}
   if(!after.success||!after.won)continue;
   if(!before.success){assert(raw>=.10-1e-7);assert(after.flag_finish_recovery);assert.equal(after.destination,before.destination);counts.recoveryWitnesses++;}else{assert.deepEqual(after,before);counts.nativeFollowups++;}
   const finished=copy(held);try{finished.submit(next);}catch{continue;}assert(finished.won);assert.equal(finished.automatic_shots.length,1);assert.deepEqual(restoreGame(e,finished.state()).state(),finished.state());witness={word,next,recovery:!!after.flag_finish_recovery};break;
  }
  if(weak)counts.weakRecoveryControls++;witnesses.push(witness??{word,next:null});
 }
 rows.push({id:h.id,entry:g.route,heldWords,witnesses});counts.holes++;if(counts.holes%100===0)console.log(JSON.stringify(counts));
}
assert.equal(counts.holes,adminCollection.holes.length);assert.equal(counts.words,(adminCollection.holes.length-counts.entryFinished)*38128);assert(counts.held>0&&counts.geometryChecks>0);verifyCertificationBindings(bindings);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify({status:'passed',scope:'One legal dogleg entry per active hole. All 38128 words considered from unfinished entry witnesses; already-finished native entry witnesses reported separately. Exact native finish/rescue filter, plus full-word controls on three holes. Not an all-lies or complete semantic-review claim.',counts,rows,bindings},null,2)+'\n');console.log(JSON.stringify({status:'passed',counts}));
