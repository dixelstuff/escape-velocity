import fs from 'node:fs';import assert from 'node:assert/strict';
import {Game} from '../../static/engine.mjs';import {dailyManifest} from '../../static/public-manifest.mjs';
import {pairHybridSettings} from '../../static/hybrid-arrival-policy.mjs';import {newContactRule,ACTIVE_OUTGOING_CONTACT_VERSION} from '../../static/contact-adjustments.mjs';
import {newDoglegEntry} from '../../static/dogleg-entry.mjs';import {newBreadthEligibility} from '../../static/breadth-eligibility.mjs';import {newShortLegRecovery} from '../../static/short-leg-recovery.mjs';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';import {CombinedClevernessAnalyser,RELEASE} from '../../static/combined-cleverness/index.mjs';
import {exampleRoutes as before} from '../../static/example-routes.mjs';import {currentDoglegRules} from '../../static/dogleg-placement-catalogue.mjs';import {currentFlagRule} from '../../static/flag-finish-catalogue.mjs';
const R='reports/dec30-top400-thirty',read=p=>JSON.parse(fs.readFileSync(p)),rows=read(R+'/owner-played-routes.json'),{e,config}=loadResearchModel();
const analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:async file=>new Response(fs.readFileSync(file))}),results=[],failed=[];
for(const row of rows){
 const hole=dailyManifest.holes.find(h=>h.id===row.id);assert(hole);
 const settings={...pairHybridSettings(hole.settings),dogleg_finish_rule:hole.settings.dogleg_finish_rule,contact_adjustment:newContactRule(0,null,ACTIVE_OUTGOING_CONTACT_VERSION),dogleg_entry:newDoglegEntry(0),breadth_eligibility:newBreadthEligibility(0),short_leg_recovery:newShortLegRecovery(0),challenge:{id:row.id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true}};
 Object.assign(settings,currentDoglegRules(settings,0,config.vector_sha256)??{});settings.flag_finish_hold=currentFlagRule(settings,0,config.vector_sha256);
 const g=new Game(e,settings.start,settings.target,settings.threshold,settings),shots=[];let error=null;
 try{for(const word of row.route.slice(1,-1)){if(g.won)break;const shot=g.submit(word);shots.push(shot);if(!shot.success)break;}}catch(e){error=e.message;}
 if(error||!g.won||JSON.stringify(g.route)!==JSON.stringify(row.route)){failed.push({id:row.id,route:row.route,shots,error});continue;}
 const score=await analyser.analyse(g.state());results.push({id:row.id,hole:row.words,words:row.route.slice(1,-1),route:g.route,strokes:g.state().attempts,score:score.score,unrounded:score.unrounded_score,scoreVersion:RELEASE.score_version,source:row.routeEvidence==='owner-feedback-only'?'Exact owner feedback text; fresh native validation':'Exact owner-selected played route',shots});
 console.log('Verified owner example',results.length,'of24');
}
fs.writeFileSync(R+'/owner-example-verification.json',JSON.stringify({results,failed},null,2)+'\n');assert.equal(failed.length,0,'Owner route needs review; never replace with invented alternatives.');assert.equal(results.length,24);
const entries={...before};for(const r of results)entries[r.id]={strokes:r.strokes,score:r.score,route:r.route};assert.equal(Object.keys(before).length,1006);assert.equal(Object.keys(entries).length,1030);
fs.writeFileSync('static/example-routes.mjs','// Owner-selected recorded play; current native replay and v21 scoring.\nexport const scoreVersion='+JSON.stringify(RELEASE.score_version)+';\nexport const exampleRoutes='+JSON.stringify(entries,null,1)+';\n');
const picks=read('scripts/example-route-picks.json');assert.equal(picks.length,222);for(const r of results){assert(!picks.some(p=>p.id===r.id));picks.push({id:r.id,hole:r.hole,words:r.words});}assert.equal(picks.length,246);fs.writeFileSync('scripts/example-route-picks.json',JSON.stringify(picks,null,2)+'\n');
console.log('All24 exact chosen routes verified and recorded;246 durable owner picks.');
