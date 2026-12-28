import fs from 'node:fs';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';import path from 'node:path';import{createHash}from'node:crypto';
const [checkout,file,assessmentFile,output]=process.argv.slice(2),url=pathToFileURL(path.resolve(checkout)+'/');
const {Game,restoreGame}=await import(new URL('static/engine.mjs',url));const{loadResearchModel}=await import(new URL('scripts/cleverness-research-utils.mjs',url));const{CombinedClevernessAnalyser,RELEASE}=await import(new URL('static/combined-cleverness/index.mjs',url));const{e,config}=loadResearchModel();
const bytes=fs.readFileSync(file),source=JSON.parse(bytes),assessment=JSON.parse(fs.readFileSync(assessmentFile)),batch=new Map(assessment.holes.map(h=>[h.id,h]));
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const shot=s=>({word:s.word,origin:s.origin,stage:s.stage,outcome:s.outcome,success:s.success,arrived:!!s.waypoint_reached,won:!!s.won,launch:s.launch,required:s.required,destination:s.destination,baseline:s.leg_baseline,scoringWord:s.scoring_word??s.word,automatic:s.automatic_shot??null,placement:s.dogleg_placement??null,aim:s.dogleg_aim??null,flagHeld:s.flag_finish_held??null,flagRecovery:s.flag_finish_recovery??null});
const verified=[],errors=[],states=new Map();
for(const j of source.play.journeys){
 const id=j.state.challenge?.id,row=batch.get(id);try{
  assert.equal(j.model_sha,config.vector_sha256);const native=restoreGame(e,j.state).state();assert.equal(native.won,j.state.won);assert.equal(native.attempts,j.state.attempts);assert.deepEqual(native.route,j.state.route);assert.deepEqual(native.history.map(shot),j.state.history.map(shot));
  verified.push({id:j.id,holeId:id,number:row?.number??null,won:native.won,strokes:native.attempts});states.set(j.id,native);
 }catch(error){errors.push({journeyId:j.id,holeId:id,number:row?.number??null,error:error.message});}
}
const directComparisons=[];
for(const row of assessment.holes){
 if(!row.best)continue;const j=source.play.journeys.find(j=>j.id===row.best.journeyId),s=j.state,arrival=s.history.find(h=>h.waypoint_reached),actualFirst=s.history.filter(h=>h.stage===0);if(actualFirst.length<2||!arrival)continue;
 const g=new Game(e,s.start,s.final_target,s.final_threshold,s),r=g.submit(arrival.word);directComparisons.push({number:row.number,setup:actualFirst[0].word,landing:arrival.word,direct:shot(r),directWon:g.won});
}
console.log('Saved-rule replay:',verified.length,'journeys,',verified.filter(r=>r.won).length,'finishes;',errors.length,'errors.');
const scored=[],analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:async f=>new Response(fs.readFileSync(f))});
for(const number of assessment.holes.filter(r=>r.best).map(r=>r.number)){
 const row=assessment.holes.find(r=>r.number===number),state=states.get(row.best.journeyId);assert(state);const c=await analyser.analyse(state);
 scored.push({number,journeyId:row.best.journeyId,route:state.route,stored:row.best.score,reproduced:c.score,unrounded:c.unrounded_score,exportedUnrounded:row.best.unrounded,version:RELEASE.score_version,baseline:c.baseline_score,strongestSequence:c.strongest_sequence,anchors:c.combined?.anchors,routeReuse:c.combined?.route_reuse??null,commonPivot:c.combined?.common_pivot??null,linguistic:c.combined?.linguistic_treatment??null,maximum:c.band_free?.maximum_for_legs,components:c.components});
 console.log('Focused score',number,row.best.score,'→',c.score);assert.equal(c.score,row.best.score);
}
const result={productionCommit:assessment.productionBase,sourceSha256:createHash('sha256').update(bytes).digest('hex'),modelSha256:config.vector_sha256,bindings:{engine:sha(new URL('static/engine.mjs',url)),release:sha(new URL('static/combined-cleverness/release.mjs',url))},verifiedJourneys:verified.length,verifiedFinishes:verified.filter(r=>r.won).length,newBatchJourneys:verified.filter(r=>r.number).length,newBatchFinishes:verified.filter(r=>r.number&&r.won).length,errors,verified,directComparisons,scored};
fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');assert.deepEqual(errors,[]);
