import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {Game,restoreGame} from '/private/tmp/wg-off-completely-removed-20261229/static/engine.mjs';
import {loadResearchModel} from '/private/tmp/wg-off-completely-removed-20261229/scripts/cleverness-research-utils.mjs';
import {CombinedClevernessAnalyser} from '/private/tmp/wg-off-completely-removed-20261229/static/combined-cleverness/index.mjs';
import {loadResearchModel as loadOld} from '/private/tmp/wg-dec28-top400-thirty/scripts/cleverness-research-utils.mjs';
import {CombinedClevernessAnalyser as OldAnalyser} from '/private/tmp/wg-dec28-top400-thirty/static/combined-cleverness/index.mjs';
import {unifiedPair} from '/private/tmp/wg-off-completely-removed-20261229/static/unified-pairs.mjs';
import {bindContactModel,contactPairFlags} from '/private/tmp/wg-off-completely-removed-20261229/static/contact-adjustments.mjs';
const R='/Users/andrew/Documents/Codex/escape velocity/reports/dec30-play-assessment',read=f=>JSON.parse(fs.readFileSync(f)),a=read(R+'/assessment.json'),merged=read(R+'/merged-journeys.json').journeys;
const {e,config}=loadResearchModel(),old=loadOld(),fetcher=async url=>new Response(fs.readFileSync(url));
const current=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher}),previous=new OldAnalyser(old.e,{modelSha:old.config.vector_sha256,fetcher});
const result={productionBase:a.productionBase,verified:[],restoreErrors:[],scored:[],scoreErrors:[],directComparisons:[],pairEvidence:[],feedbackOnly:[]};
const states=new Map();
for(const {journey:j,export:file} of merged){
 try{const s=restoreGame(e,j.state).state();assert.deepEqual(s.history,j.state.history);assert.deepEqual(s.route,j.state.route);assert.equal(s.won,j.state.won);assert.equal(s.attempts,j.state.attempts);states.set(j.id,s);result.verified.push({id:j.id,holeId:s.hole_id,won:s.won,strokes:s.attempts,export:file});}
 catch(error){result.restoreErrors.push({id:j.id,holeId:j.state.hole_id,error:error.message});}
}
console.log('Native restores',result.verified.length,'errors',result.restoreErrors.length);
for(const {journey:j} of merged.filter(x=>x.journey.state.won)){
 const s=states.get(j.id),stored=j.cleverness_playtest,version=stored?.band_free?.version;
 try{const report=await (version==='combined-swow-monotone-target-norm-v20'?previous:current).analyse(s),now=version==='combined-swow-monotone-target-norm-v20'?await current.analyse(s):report;
  if(stored){assert.equal(report.band_free.score,stored.band_free.score);assert(Math.abs(report.band_free.unrounded_score-stored.band_free.unrounded_score)<1e-9);}
  result.scored.push({id:j.id,holeId:s.hole_id,route:s.route,storedVersion:version,stored:stored?.band_free?.score??null,reproduced:report.band_free.score,unrounded:report.band_free.unrounded_score,currentScore:now.band_free.score,currentUnrounded:now.band_free.unrounded_score,commonPivot:now.combined.common_pivot,linguistic:now.combined.linguistic_treatment,ceiling:now.band_free.maximum_for_legs});
 }catch(error){result.scoreErrors.push({id:j.id,holeId:s.hole_id,error:error.message,stack:error.stack});}
}
console.log('Finished scores',result.scored.length,'errors',result.scoreErrors.length);
for(const row of a.holes){
 const played=row.ownerRouteSavedFinish??row.best;if(!played){result.feedbackOnly.push({number:row.number,id:row.id,route:row.ownerRoute,evidence:'Owner feedback only; no saved state or score available.'});continue;}
 const s=states.get(played.journeyId),first=s.history.filter(x=>x.stage===0),arrival=first.find(x=>x.waypoint_reached);
 if(first.length<2||!arrival)continue;
 const game=new Game(e,s.start,s.final_target,s.final_threshold,s);
 try {const shot=game.submit(arrival.word);result.directComparisons.push({number:row.number,id:row.id,actualSetup:first.slice(0,-1).map(x=>x.word),actualLanding:arrival.word,direct:{success:shot.success,arrived:!!shot.waypoint_reached,won:!!shot.won,raw:shot.launch,required:shot.required,destination:shot.destination,outcome:shot.outcome,placement:shot.dogleg_placement??null}});}
 catch(error){result.directComparisons.push({number:row.number,id:row.id,actualLanding:arrival.word,error:error.message});}
}
const index=bindContactModel(e);
for(const [left,right] of [['horse','fly'],['saddle','lock'],['tree','big'],['big','shot'],['traffic','jam'],['heart','pulse'],['heart','attack'],['source','hearing'],['moment','silence'],['drink','soda']]){
 result.pairEvidence.push({left,right,raw:e.cosine(left,right),pair:unifiedPair(left,right,index),contactFlags:contactPairFlags(left,right,e)});
}
fs.writeFileSync(R+'/native-replay.json',JSON.stringify(result,null,2)+'\n');
assert.deepEqual(result.restoreErrors,[]);assert.deepEqual(result.scoreErrors,[]);
console.log(JSON.stringify({verified:result.verified.length,scored:result.scored.length,directChecks:result.directComparisons.length,directArrivals:result.directComparisons.filter(x=>x.direct?.arrived).map(x=>({number:x.number,landing:x.actualLanding})),pairs:result.pairEvidence},null,2));
