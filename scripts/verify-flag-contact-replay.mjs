/** Optional private-export audit. CI uses test_flag_contact_curve.mjs instead. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {Game} from '../static/engine.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {newContactRule} from '../static/contact-adjustments.mjs';
import {newArrivalRule} from '../static/arrival-pairs.mjs';
import {newShortLegRecovery} from '../static/short-leg-recovery.mjs';
import {newFlagContactCurve} from '../static/flag-contact-curve.mjs';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex'),{e,config}=loadResearchModel();
const files=JSON.parse(fs.readFileSync('data/play-exports/index.json')).exports,contexts=new Map();let events=0;
const mechanics=['waypoint','final_threshold','launch_min','launch_max','dogleg_finish_rule','contact_adjustment','pair_arrival','short_leg_recovery','no_direct_completion','no_direct_completion_after','waypoint_rescue','second_leg_finish_span','second_leg_finish_after','spelling_equivalence','plural_rescue','family_rescue','plural_tolerance','allow_backtracking','finish_mode','continuous_play'];
for(const file of files){
 const raw=fs.readFileSync('data/play-exports/'+file.file);assert.equal(sha(raw),file.sha256);
 for(const j of JSON.parse(raw).play?.journeys??[]){
  const s=j.state;if(!s?.waypoint||s.rules!=='golf-distance-v3'||(s.mode??'distance')!=='distance'||s.finish_mode!=='range'||s.headwind||s.semantic_bunker||(s.word_model??'current')!=='current'||(s.challenge?.par??5)!==5)continue;
  const g=new Game(e,s.start,s.final_target,s.final_threshold,s);
  for(const h of s.history){
   const before=g.state(),actual=g.submit(h.word);events++;
   for(const k of ['success','won','origin','stage','waypoint_reached','launch','required','destination'])if(k in h){
    if(typeof h[k]==='number'&&typeof actual[k]==='number')assert.ok(Math.abs(h[k]-actual[k])<=1e-6,file.file+'/'+h.word+'/'+k);else assert.equal(actual[k]??null,h[k]??null,file.file+'/'+h.word+'/'+k);
   }
   if(isBlockedPlayWord(h.word))continue;
   const key=sha(JSON.stringify([before.start,before.final_target,before.history.map(x=>x.word),h.word,Object.fromEntries(mechanics.map(k=>[k,before[k]??null]))]));
   if(!contexts.has(key))contexts.set(key,{before,word:h.word,e:g.e});
  }
 }
}
// Independent research operator: the production submittedRequirement helper
// is inactive here, because this probe carries no saved flag-contact rule.
class ReviewedA extends Game{
 shotResult(...args){const old=this.inSubmission;this.inSubmission=true;try{return super.shotResult(...args);}finally{this.inSubmission=old;}}
 finishRequirement(...args){const old=this.inSubmission;this.inSubmission=false;try{return super.finishRequirement(...args);}finally{this.inSubmission=old;}}
 requirement(origin,word,current=undefined,destination=undefined){
  const x=super.requirement(origin,word,current,destination);
  if(!this.inSubmission||this.stage!==1)return x;
  const d=destination??this.e.cosine(word,this.target),c=current??this.e.cosine(origin,this.target);
  return d<c?x:{...x,required:x.required-(this.launch_max-this.launch_min)*Math.max(0,x.trip_fraction-.65)*.125};
 }
}
function make(c,prototype){
 const p=Object.assign(Object.create(prototype),structuredClone(c.before),{e:c.e,bunkerModel:c.e,modern:true});const at=p.history.length;
 p.contact_adjustment=newContactRule(at,p.contact_adjustment);p.pair_arrival=newArrivalRule(at);p.short_leg_recovery=newShortLegRecovery(at);p.no_direct_completion=true;p.no_direct_completion_after=at;
 return p;
}
let newHits=0,newFinishes=0;
for(const c of contexts.values()){
 const baseline=make(c,Game.prototype),production=make(c,Game.prototype),review=make(c,ReviewedA.prototype);
 production.flag_contact_curve=newFlagContactCurve(c.before.history.length);
 const b=baseline.submit(c.word),p=production.submit(c.word),r=review.submit(c.word);
 assert.deepEqual(p,r,'Production differs from the reviewed A: '+c.word);
 if(c.before.stage===0)assert.deepEqual(p,b,'First leg changed: '+c.word);
 assert.ok(!(b.success&&!p.success));assert.ok(!(b.won&&!p.won));
 newHits+=!b.success&&p.success;newFinishes+=!b.won&&p.won;
}
const sources=['static/engine.mjs','static/flag-contact-curve.mjs','scripts/verify-flag-contact-replay.mjs'];
const report={model:config.vector_sha256,files,historical_events:events,distinct_contexts:contexts.size,exact_production_matches:contexts.size,new_hits:newHits,new_finishes:newFinishes,bindings:Object.fromEntries(sources.map(p=>[p,sha(fs.readFileSync(p))]))};
const out='reports/gentle-flag-contact-release-2026-12-07';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/production-parity.json',JSON.stringify(report,null,2)+'\n');
console.log({events,contexts:contexts.size,newHits,newFinishes,exactMatches:contexts.size});
