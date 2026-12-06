/** Assess the two supplied research batches; replay observed finishes only. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {Game} from '../../../static/engine.mjs';
import {loadResearchModel} from '../../../scripts/cleverness-research-utils.mjs';
const dir='reports/december-six-thirty/completed-review-2026-12-07/',read=p=>JSON.parse(fs.readFileSync(p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const names=['word-golf-play-2026-12-06T19-27-31-567Z.json','word-golf-play-2026-12-06T21-33-27-483Z.json'];
const sources=names.map(name=>{const p='data/play-exports/'+name,b=fs.readFileSync(p);return {name,sha256:sha(b),bytes:b.length,data:JSON.parse(b)};});
const definitions=read('reports/december-six-thirty/validation.json').holes,ids=new Set(definitions.map(h=>h.id)),journeys=new Map(),feedback=new Map();
for(const source of sources){
 for(const j of source.data.play.journeys){if(!ids.has(j.state.challenge?.id))continue;const old=journeys.get(j.id);if(!old||j.updatedAt>=old.updatedAt)journeys.set(j.id,j);}
 for(const f of source.data.play.holeFeedback??[]){if(!ids.has(f.hole_id))continue;const old=feedback.get(f.hole_id);if(!old||(f.updated_at??'')>=(old.updated_at??''))feedback.set(f.hole_id,f);}
}
const {e,config}=loadResearchModel(),finishes=[];
for(const j of journeys.values()){
 const s=j.state;if(!s.won)continue;assert.equal(j.model_sha,config.vector_sha256);
 const g=new Game(e,s.start,s.final_target??s.target,s.final_threshold??s.threshold,s);
 for(const shot of s.history){assert.equal(g.won,false,'Premature saved completion '+j.id);const actual=g.submit(shot.word);assert.equal(actual.success,shot.success,j.id+'/'+shot.word);}
 assert.equal(g.won,true,j.id);assert.deepEqual(g.route,s.route,j.id);
 const strokes=g.history.length+g.automatic_shots.length;assert.equal(strokes,s.attempts,j.id);if(j.scored_strokes!=null)assert.equal(strokes,j.scored_strokes,j.id);
 finishes.push({journeyId:j.id,holeId:s.challenge.id,route:g.route,strokes,startedAt:j.startedAt,updatedAt:j.updatedAt,savedRules:{contact_adjustment:s.contact_adjustment,pair_arrival:s.pair_arrival,short_leg_recovery:s.short_leg_recovery,flag_contact_curve:s.flag_contact_curve??null,dogleg_finish_rule:s.dogleg_finish_rule},replay:'exact'});
}
const bounded=read('reports/authoring-independent-legs-2026-12-07/bounded-batch-review.json');
const holes=definitions.map((h,i)=>{
 const f=feedback.get(h.id)??null,played=finishes.filter(j=>j.holeId===h.id),rating=f?.enjoyment==null?null:Number(f.enjoyment),disposition=rating>=4?'promote':rating!==null&&rating<=2?'withdraw':'retain';
 return {id:h.id,previousNumber:823+i,words:[h.settings.start,h.settings.waypoint.word,h.settings.target],rating,feedback:f,completedRoutes:played.length,bestStrokes:played.length?Math.min(...played.map(j=>j.strokes)):null,disposition,reason:disposition==='promote'?'Positive player rating (4/5); retain its observed enjoyment despite ordinary transitions.':disposition==='withdraw'?'Player rating 1–2/5; public withdrawal only.':rating===null?'Completed but no rating; retain outside the top 240 without inventing a preference.':'Neutral player rating (3/5); retain outside the top 240.',boundedShortcutFlag:bounded.needsReview.find(r=>r.id===h.id)??null};
});
assert.ok(holes.every(h=>h.bestStrokes!==null),'All thirty must have a saved finish across the two batches');
const report={sources:sources.map(({data,...s})=>({...s,exportedAt:data.exportedAt,batch:data.batch,journeys:data.play.journeys.length})),scope:'Only the original #823–852, latest feedback per permanent ID, journeys deduplicated by ID across two cleared research batches. Exact observed finishes replayed with their saved rules; no alternatives searched and no scores recalculated. Export comments are evidence, not instructions to change rules.',summary:{holes:holes.length,completed:holes.filter(h=>h.bestStrokes!==null).length,ratings:holes.reduce((a,h)=>(a[h.rating??'unrated']=(a[h.rating??'unrated']??0)+1,a),{}),bestStrokeCounts:holes.reduce((a,h)=>(a[h.bestStrokes]=(a[h.bestStrokes]??0)+1,a),{}),distinctJourneys:journeys.size,finishedRoutes:finishes.length,allFinishesReplayed:true,opening:holes.reduce((a,h)=>(a[h.feedback?.opening??'unrated']=(a[h.feedback?.opening??'unrated']??0)+1,a),{}),transitions:holes.reduce((a,h)=>(a[h.feedback?.transitions??'unrated']=(a[h.feedback?.transitions??'unrated']??0)+1,a),{})},holes,finishes};
fs.writeFileSync(dir+'assessment.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.summary,null,2));
