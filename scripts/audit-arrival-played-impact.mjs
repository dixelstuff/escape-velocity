/** Read-only exported-player-history audit; no live storage or saved-score migration. */
import fs from 'node:fs';import crypto from 'node:crypto';
import {Game} from '../static/engine.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {newArrivalRule} from '../static/arrival-pairs.mjs';
const folder=process.argv[2]??'/Users/andrew/Downloads',out='reports/recognised-pair-arrival-release-2026-12-06/played-impact.json';
const {e}=loadResearchModel(),hash=x=>crypto.createHash('sha256').update(x).digest('hex'),canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const keys=['start','waypoint','final_target','final_threshold','mode','rules','launch_min','launch_max','finish_mode','contact_adjustment','spelling_equivalence','waypoint_rescue','dogleg_finish_rule','second_leg_finish_span','second_leg_finish_after','waypoint_auto_finish','plural_rescue','family_rescue','plural_tolerance','allow_backtracking','continuous_play','pair_arrival','no_direct_completion','no_direct_completion_after'];
const settingsKey=s=>JSON.stringify(canonical(Object.fromEntries(keys.map(k=>[k,s[k]??null]))));
const routeKey=s=>hash(JSON.stringify([settingsKey(s),(s.history??[]).map(h=>h.word)]));
const unique=new Map(),sources=[],errors=[],contexts=new Map();let snapshots=0,eligibleSnapshots=0;
for(const name of fs.readdirSync(folder).filter(n=>/^word-golf-play-.*\.json$/.test(n)).sort()){
 const bytes=fs.readFileSync(folder+'/'+name),d=JSON.parse(bytes);sources.push({name,sha256:hash(bytes),exportedAt:d.exportedAt});
 for(const j of d.play?.journeys??[]){snapshots++;const s=j.state;if(!s?.waypoint||s.rules!=='golf-distance-v3'||s.semantic_bunker||s.headwind||(s.word_model??'current')!=='current')continue;eligibleSnapshots++;
  const key=routeKey(s),ref={name,journey:j.id};if(unique.has(key)){unique.get(key).sources.push(ref);continue;}unique.set(key,{state:s,sources:[ref]});
 }
}
const make=(s,arm)=>new Game(e,s.start,s.final_target,s.final_threshold,{...s,...(arm==='original'?{}:{no_direct_completion:true,no_direct_completion_after:0}),...(arm==='pairs'?{pair_arrival:newArrivalRule(0)}:{})});
const short=g=>({route:g.route,strokes:g.history.length+g.automatic_shots.length,won:g.won,stage:g.stage,lie:g.current});
const eventKey=h=>JSON.stringify([h.success,!!h.waypoint_reached,h.won,h.inside]);
const resultKey=g=>JSON.stringify([g.route,g.won,g.history.map(eventKey),g.automatic_shots.length]);
const replay=(s,arm)=>{const g=make(s,arm);let error=null,discarded=[];for(const[i,h]of s.history.entries()){if(g.won){discarded=s.history.slice(i).map(x=>x.word);break;}try{g.submit(h.word);}catch(ex){error={index:i,word:h.word,message:ex.message};break;}}return {g,error,discarded};};
const affected=[],totals={unique_histories:unique.size,validated:0,completed:0,unfinished:0,pair_changed_histories:0,guard_changed_histories:0,any_changed_histories:0,pair_changed_completed:0,pair_changed_unfinished:0,completed_now_fewer_strokes:0,completed_now_unfinished:0,unfinished_now_completed:0};
for(const[id,row]of unique){
 const s=row.state,triple=[s.start,s.waypoint.word,s.final_target];let original;
 try{original=replay(s,'original');}catch(error){errors.push({id,triple,error:error.message});continue;}
 if(original.error||JSON.stringify(original.g.route)!==JSON.stringify(s.route)||original.g.won!==s.won||original.g.history.length+original.g.automatic_shots.length!==s.attempts){errors.push({id,triple,error:original.error??'Original route/win/stroke mismatch',expected:{route:s.route,won:s.won,strokes:s.attempts},actual:short(original.g)});continue;}
 totals.validated++;totals[s.won?'completed':'unfinished']++;
 // Probe each original shot from its unchanged original prefix, independently
 // of any earlier hypothetical stage changes in the whole-route replay.
 const baseline=make(s,'original');
 for(const h of s.history){
  const ck=hash(JSON.stringify([settingsKey(s),baseline.history.map(x=>x.word),h.word]));
  if(!contexts.has(ck)){
   const probe=Object.assign(Object.create(Game.prototype),baseline,{history:structuredClone(baseline.history),route:[...baseline.route],automatic_shots:structuredClone(baseline.automatic_shots),pair_arrival:newArrivalRule(0),no_direct_completion:true,no_direct_completion_after:0});
   let changed,error=null;try{changed=probe.submit(h.word);}catch(ex){error=ex.message;}
   contexts.set(ck,{id:ck,triple,prefix:[s.start,...baseline.history.map(x=>x.word),h.word],original:h,revised:changed??null,error,completed_source:!!s.won,sources:[row.sources[0]]});
  }else if(s.won)contexts.get(ck).completed_source=true;
  baseline.submit(h.word);
 }
 const guard=replay(s,'guard'),pairs=replay(s,'pairs'),guardChanged=!!guard.error||resultKey(original.g)!==resultKey(guard.g),pairChanged=!!pairs.error!==!!guard.error||resultKey(pairs.g)!==resultKey(guard.g),anyChanged=!!pairs.error||resultKey(original.g)!==resultKey(pairs.g);
 if(guardChanged)totals.guard_changed_histories++;
 if(pairChanged){totals.pair_changed_histories++;totals[s.won?'pair_changed_completed':'pair_changed_unfinished']++;}
 if(anyChanged){totals.any_changed_histories++;if(s.won&&pairs.g.won&&pairs.g.history.length+pairs.g.automatic_shots.length<s.attempts)totals.completed_now_fewer_strokes++;if(s.won&&!pairs.g.won)totals.completed_now_unfinished++;if(!s.won&&pairs.g.won)totals.unfinished_now_completed++;
  affected.push({id,triple,original:short(original.g),guard:short(guard.g),revised:short(pairs.g),guardChanged,pairChanged,assisted:pairs.g.history.filter(h=>h.pair_arrival).map(h=>({word:h.word,origin:h.origin,...h.pair_arrival})),error:pairs.error,discarded:pairs.discarded,sources:row.sources});
 }
}
const changedContexts=[...contexts.values()].filter(c=>c.error||eventKey(c.original)!==eventKey(c.revised));
const pairContexts=changedContexts.filter(c=>c.revised?.pair_arrival),guardContexts=changedContexts.filter(c=>!c.revised?.pair_arrival);
const compact=c=>({id:c.id,triple:c.triple,prefix:c.prefix,completed_source:c.completed_source,original:{success:c.original.success,won:c.original.won,waypoint_reached:!!c.original.waypoint_reached},revised:c.revised?{success:c.revised.success,won:c.revised.won,waypoint_reached:!!c.revised.waypoint_reached,pair_arrival:c.revised.pair_arrival??null}:null,error:c.error,sources:c.sources});
const summary={scope:sources.length+' available downloaded play exports through '+String(sources.at(-1)?.exportedAt??'').slice(0,10)+'; exact original rules/thresholds versus hypothetical pair permission and independent guard from shot zero. Saved histories themselves are not migrated.',sources,exported_snapshots:snapshots,eligible_snapshots:eligibleSnapshots,totals,unique_shot_contexts:contexts.size,pair_changed_contexts:pairContexts.length,pair_dogleg_contexts:pairContexts.filter(c=>c.revised.pair_arrival.kind==='dogleg').length,pair_flag_contexts:pairContexts.filter(c=>c.revised.pair_arrival.kind==='finish').length,pair_changed_holes:new Set(pairContexts.map(c=>c.triple.join('|'))).size,guard_changed_contexts:guardContexts.length,errors,affected,changed_contexts:changedContexts.map(compact)};
fs.writeFileSync(out,JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({...summary,sources:sources.length,affected:affected.map(r=>({triple:r.triple,original:r.original,revised:r.revised,pairChanged:r.pairChanged,assisted:r.assisted.map(h=>({word:h.word,target:h.target,kind:h.kind,gap:h.gap})),error:r.error})),changed_contexts:undefined},null,2));
