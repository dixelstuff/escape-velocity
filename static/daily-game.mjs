import {removeOffDaily} from './off-removal.mjs?v=off-removed-dec29-v1';
import {validHybridCertificate} from './hybrid-arrival-policy.mjs?v=off-removed-dec29-v1';
import {bunkerExperimentId} from './semantic-bunker.mjs?v=wg19-combined-v13';
import {mergeDailyRecords} from './play-record-merge.mjs?v=off-removed-dec29-v1';
import {isRetiredHole} from './hole-retirement.mjs?v=compound-v3-dec28-v1';
import {invalidateStaleCleverness,hasCurrentCleverness,currentScore,currentBestCleverness,needsClevernessRefresh} from './current-cleverness.mjs?v=off-removed-dec29-v1';
import {scoreVersionFor} from './active-cleverness.mjs?v=off-removed-dec29-v1';
import {hasActiveHoleSelection,isActiveHole} from './hole-selection-policy.mjs?v=dec30-top400-thirty-v1';
/** Personal daily archive. No attempt budgets, submission state or scoring formulas. */
export const DAILY_KEY='word-golf.personal-daily.v1';
export const dayUTC=(date=new Date())=>date.toISOString().slice(0,10);
export const addDay=(day,n)=>new Date(Date.parse(day+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
export function golfResult(strokes){const diff=strokes-5;return diff<=-3?'Albatross':diff===-2?'Eagle':diff===-1?'Birdie':diff===0?'Par':diff===1?'Bogey':diff===2?'Double bogey':`${diff} over par`;}
export function strokeResultGroup(strokes,parPlus=false){
 if(strokes<=3)return 'Eagle';
 if(strokes===4)return 'Birdie';
 if(parPlus)return 'Par+';
 return strokes===5?'Par':strokes===6?'Bogey':'Double bogey+';
}
export class DailyGame{
 constructor(storage,manifest,{today=()=>dayUTC(),now=()=>new Date().toISOString()}={}){
  this.storage=storage;this.manifest=manifest;this.hiddenStatsIds=new Set(manifest.hideFromStats);this.today=today;this.now=now;this.warning='';this.data={version:1,selected:null,holes:{}};
  try{const raw=storage?.getItem(DAILY_KEY);this.savedRaw=raw;if(raw){const saved=JSON.parse(raw);if(saved.version!==1||!saved.holes||typeof saved.holes!=='object'||Array.isArray(saved.holes))throw Error('Invalid daily history');this.data=saved;}}
  catch(error){this.saveError=error.name+': '+error.message;this.warning='Saved daily progress could not be read. Export your play data before closing this page.';this.unreadable=true;}
  if(removeOffDaily(this.data))this.save();
  this.migrateDisplayScores();
 }
 migrateDisplayScores(){
  if(invalidateStaleCleverness(this.data))this.save();
 }

 keepBestStates(journeys){
  let changed=false;
  for(const h of Object.values(this.data.holes))for(const field of ['bestStrokes','bestCleverness']){
   const best=h[field],journey=best&&!best.state&&journeys.find(j=>j.id===best.journeyId&&j.state?.won);
   if(journey){best.state=structuredClone(journey.state);changed=true;}
  }
  if(changed)this.save();
 }
 refreshSaved(){
  if(this.unreadable)return;
  try{const raw=this.storage?.getItem(DAILY_KEY);if(raw&&raw!==this.savedRaw){this.data=mergeDailyRecords(JSON.parse(raw),this.data);this.savedRaw=raw;}}catch{}
 }
 published(){return this.manifest.holes.filter(h=>h.date<=this.today()&&!isRetiredHole(h)&&(!hasActiveHoleSelection(this.manifest)||isActiveHole(h)));}
 available(){const active=hasActiveHoleSelection(this.manifest);return this.manifest.holes.concat(active||this.manifest.includeCustom===false?[]:this.data.customHoles??[]).filter(h=>!isRetiredHole(h)&&(!active||isActiveHole(h)));}
 visibleRecords(){const ids=this.manifest.scopeToManifest?new Set(this.available().map(h=>h.id)):null;return Object.values(this.data.holes).filter(h=>!h.id.startsWith('custom-bunker-')&&!isRetiredHole(h)&&!this.hiddenStatsIds.has(h.id)&&(!ids||ids.has(h.id)));}
 definition(day){return this.available().find(h=>h.date===day);}
 addCustom(settings){if(hasActiveHoleSelection(this.manifest))throw Error('Custom holes are no longer available.');if(this.manifest.hybridPolicy&&settings.waypoint&&!settings.semantic_bunker&&!settings.bunker_experiment&&!validHybridCertificate(settings.hybrid_certificate,settings))throw Error('This hole needs a passing hybrid finishing check.');if(isRetiredHole(settings))throw Error('This hole has been retired. Choose a different combination.');const key=settings.bunker_experiment?bunkerExperimentId(settings):'custom-'+[settings.start,settings.waypoint.word,settings.target].map(encodeURIComponent).join('~');this.data.customHoles??=[];let def=this.data.customHoles.find(h=>h.id===key);if(!def){def={id:key,date:key,custom:true,settings:{...settings,par:5,continuous_play:true,golden_paths:[]}};this.data.customHoles.push(def);this.save();}return def;}
 latest(){return this.manifest.entryHoleId?this.available().find(h=>h.id===this.manifest.entryHoleId):this.published().at(-1);}
 selected(){return this.definition(this.data.selected)??this.latest();}
 save(){try{if(!this.storage||this.unreadable)throw Error();const raw=this.storage.getItem(DAILY_KEY);if(raw)this.data=mergeDailyRecords(JSON.parse(raw),this.data);const encoded=JSON.stringify(this.data);this.storage.setItem(DAILY_KEY,encoded);this.savedRaw=encoded;this.warning='';this.saveError='';}catch(error){this.saveError=error.name+': '+error.message;this.warning=error.code==='STALE_PLAY_BATCH'?error.message:error.name==='QuotaExceededError'?'Device storage is full. Export your play data before closing this page.':'Progress could not be saved on this device. Export your play data before closing this page.';}}
 visit(day){const def=this.definition(day);if(!def)throw Error('That daily hole is not available.');this.data.selected=day;const h=this.data.holes[def.id]??={id:def.id,date:def.date,tee:def.settings.start,waypoint:def.settings.waypoint.word,flag:def.settings.target};h.lastPlayedAt=this.now();this.save();return def;}
 record(journey,{persist=true}={}){const s=journey?.state,def=this.available().find(h=>h.id===s?.challenge?.id);if(!def||!s.challenge.unlimited||!s.waypoint)return;
  const h=this.data.holes[def.id]??={id:def.id,date:def.date,tee:s.start,waypoint:s.waypoint.word,flag:s.final_target??s.target};h.journeyId=journey.id;
  if(h.updatedAt!==journey.updatedAt){h.updatedAt=journey.updatedAt;h.lastPlayedAt=journey.updatedAt;}
  if(s.won){const scoreVersion=scoreVersionFor(s);h.completedAt=journey.updatedAt;const candidate={state:structuredClone(s),journeyId:journey.id,strokes:s.attempts,route:[...s.route],attempt:s.challenge.attempt,completedAt:journey.updatedAt,...(journey.cleverness_playtest?.band_free?.version===scoreVersion&&Number.isFinite(journey.cleverness_playtest.band_free.unrounded_score)?{cleverness:journey.cleverness_playtest.band_free.unrounded_score,scoreVersion:scoreVersion}:{})};if(!h.bestStrokes||candidate.strokes<h.bestStrokes.strokes||candidate.strokes===h.bestStrokes.strokes&&(candidate.cleverness??-1)>(h.bestStrokes.cleverness??-1))h.bestStrokes=candidate;
   const report=journey.cleverness_playtest,score=report?.band_free;
   if(score?.version===scoreVersion&&Number.isFinite(score.unrounded_score)&&(!h.bestCleverness||h.bestCleverness.version!==scoreVersion||score.unrounded_score>h.bestCleverness.unrounded))h.bestCleverness={...candidate,score:score.score,unrounded:score.unrounded_score,version:score.version};
  }if(persist)this.save();
 }
 /** Rebuild missing achievements from the current export batch, without changing the live lie. */
 recoverResults(journeys){
  const before=JSON.stringify(this.data),live=new Map(Object.entries(this.data.holes).map(([id,h])=>[id,{journeyId:h.journeyId,lastPlayedAt:h.lastPlayedAt,updatedAt:h.updatedAt,completedAt:h.completedAt}]));
  const word=w=>String(w??'').trim().toLowerCase();
  for(const j of [...journeys].filter(j=>j.state?.won).sort((a,b)=>String(a.updatedAt).localeCompare(String(b.updatedAt)))){
   const s=j.state,def=this.available().find(h=>h.id===s.challenge?.id);
   if(def&&word(s.start)===word(def.settings.start)&&word(s.waypoint?.word)===word(def.settings.waypoint.word)&&word(s.final_target??s.target)===word(def.settings.target))this.record(j,{persist:false});
  }
  for(const [id,fields]of live){const h=this.data.holes[id];for(const [k,v]of Object.entries(fields))if(v!==undefined)h[k]=v;else if(k==='journeyId')delete h[k];}
  if(JSON.stringify(this.data)!==before){this.save();return true;}return false;
 }
 recordReport(journey){const selected=this.data.selected,h=this.data.holes[journey?.state?.challenge?.id],latest=h?.journeyId,at=h?.lastPlayedAt,updated=h?.updatedAt,completedAt=h?.completedAt;this.record(journey);if(h){h.journeyId=latest;h.lastPlayedAt=at;h.updatedAt=updated;h.completedAt=completedAt;}this.data.selected=selected;this.save();}
 /** Refresh durable bests without inventing play/export records or changing recency. */
 recordRetainedReport(state,report,journey=null){
  const h=this.data.holes[state?.challenge?.id],score=report?.band_free,scoreVersion=scoreVersionFor(state);
  if(!h||!state?.won||score?.version!==scoreVersion||!Number.isFinite(score.unrounded_score)||JSON.stringify(report.route)!==JSON.stringify(state.route))return false;
  const matches=b=>b&&b.strokes===state.attempts&&JSON.stringify(b.route)===JSON.stringify(state.route);
  const known=[h.bestStrokes,h.bestCleverness,h.pendingCleverness].find(matches);
  if(!known&&!journey)return false;
  const candidate={...(known??{}),state:structuredClone(state),journeyId:known?.journeyId??journey.id,strokes:state.attempts,route:[...state.route],attempt:state.challenge.attempt,completedAt:known?.completedAt??journey?.updatedAt,cleverness:score.unrounded_score,scoreVersion:scoreVersion,score:score.score,unrounded:score.unrounded_score,version:scoreVersion};
  delete candidate.clevernessNeedsRefresh;
  if(matches(h.bestStrokes)||state.attempts===h.bestStrokes?.strokes&&score.unrounded_score>(h.bestStrokes.cleverness??-1))h.bestStrokes={...candidate};
  // Keep the previous best route until it too has a current score. A delayed
  // report for another route must not erase a potentially stronger old best.
  if(h.bestCleverness&&needsClevernessRefresh(h.bestCleverness)&&!matches(h.bestCleverness)){
   if(!h.pendingCleverness||!currentScore(h.pendingCleverness)||candidate.unrounded>h.pendingCleverness.unrounded)h.pendingCleverness=candidate;
  }else{
   const candidates=[candidate,h.bestCleverness,h.pendingCleverness,h.bestStrokes?.scoreVersion===scoreVersion?{...h.bestStrokes,score:Math.round(h.bestStrokes.cleverness),unrounded:h.bestStrokes.cleverness,version:scoreVersion}:null].filter(b=>b?.version===scoreVersion&&!b.clevernessNeedsRefresh);
   h.bestCleverness=candidates.sort((a,b)=>b.unrounded-a.unrounded)[0];delete h.pendingCleverness;
  }
  this.save();return true;
 }
 refreshCompletedAt(journeys){
  let changed=false;
  for(const h of Object.values(this.data.holes))if(h.bestStrokes&&!h.completedAt){const dates=journeys.filter(j=>j.state?.won&&j.state.challenge?.id===h.id).map(j=>j.updatedAt).sort();if(dates.length){h.completedAt=dates.at(-1);changed=true;}}
  if(changed)this.save();
 }
 refreshClevernessBests(journeys){
  this.keepBestStates(journeys);
  let changed=false;
  for(const h of Object.values(this.data.holes)){
   const quality=j=>j.cleverness_playtest?.band_free?.version===scoreVersionFor(j.state)&&Number.isFinite(j.cleverness_playtest.band_free.unrounded_score)?j.cleverness_playtest.band_free.unrounded_score:-1;
   const strokeRoutes=journeys.filter(j=>j.state?.won&&j.state.challenge?.id===h.id).sort((a,b)=>a.state.attempts-b.state.attempts||quality(b)-quality(a)||String(a.updatedAt).localeCompare(String(b.updatedAt)));
   const stroke=strokeRoutes[0];
   if(stroke&&(!h.bestStrokes||stroke.state.attempts<h.bestStrokes.strokes||stroke.state.attempts===h.bestStrokes.strokes&&quality(stroke)>=(h.bestStrokes.cleverness??-1))){const best={state:structuredClone(stroke.state),journeyId:stroke.id,strokes:stroke.state.attempts,route:[...stroke.state.route],attempt:stroke.state.challenge.attempt,completedAt:stroke.updatedAt,...(quality(stroke)>=0?{cleverness:quality(stroke),scoreVersion:scoreVersionFor(stroke.state)}:{})};if(JSON.stringify(h.bestStrokes)!==JSON.stringify(best)){h.bestStrokes=best;changed=true;}}
   const candidates=journeys.filter(j=>j.state?.won&&j.state.challenge?.id===h.id&&j.cleverness_playtest?.band_free?.version===scoreVersionFor(j.state)&&Number.isFinite(j.cleverness_playtest.band_free.unrounded_score));
   candidates.sort((a,b)=>b.cleverness_playtest.band_free.unrounded_score-a.cleverness_playtest.band_free.unrounded_score);
   const j=candidates[0],score=j?.cleverness_playtest.band_free,best=j?{state:structuredClone(j.state),journeyId:j.id,strokes:j.state.attempts,route:[...j.state.route],attempt:j.state.challenge.attempt,score:score.score,unrounded:score.unrounded_score,version:score.version}:null;
   if(best&&(!h.bestCleverness||!currentScore(h.bestCleverness)||best.unrounded>=h.bestCleverness.unrounded)&&JSON.stringify(h.bestCleverness)!==JSON.stringify(best)){h.bestCleverness=best;changed=true;}
  }if(changed)this.save();
 }
 current(){return this.data.holes[this.selected()?.id];}
 recent(){return this.visibleRecords().sort((a,b)=>String(b.lastPlayedAt).localeCompare(String(a.lastPlayedAt))||b.date.localeCompare(a.date)).slice(0,9);}
 stats({parPlus=false,includeAverageStrokes=false}={}){
  const completed=this.visibleRecords().filter(hasCurrentCleverness);
  const counts=parPlus?{Eagle:0,Birdie:0,'Par+':0}:{Eagle:0,Birdie:0,Par:0,Bogey:0,'Double bogey+':0};
  const group=h=>strokeResultGroup(h.bestStrokes.strokes,parPlus);
  for(const h of completed)counts[group(h)]++;
  const clever=completed.map(currentBestCleverness).filter(Boolean);
  // Result averages use the route that earned that stroke result, not a longer route's score.
  const routeScore=h=>Number.isFinite(h.bestStrokes.cleverness)?h.bestStrokes.cleverness:h.bestCleverness?.journeyId===h.bestStrokes.journeyId?h.bestCleverness?.unrounded??h.bestCleverness?.score:null;
  const clevernessByResult=Object.fromEntries(Object.keys(counts).map(name=>{const scores=completed.filter(h=>group(h)===name).map(routeScore).filter(Number.isFinite);return [name,scores.length?Math.round(scores.reduce((sum,n)=>sum+n,0)/scores.length):null];}));
  const summary={completed:completed.length,counts,clevernessByResult,averageBestCleverness:clever.length?Math.round(clever.reduce((n,b)=>n+b.score,0)/clever.length):null};
  if(includeAverageStrokes){
   const strokes=completed.map(h=>h.bestStrokes.strokes).filter(Number.isFinite);
   summary.averageStrokes=strokes.length?strokes.reduce((sum,n)=>sum+n,0)/strokes.length:null;
  }
  return summary;
 }
}
