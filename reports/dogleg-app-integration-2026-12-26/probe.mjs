import fs from 'node:fs';import {Game,createBrowserClient} from '../../static/engine.mjs';import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';import {adminCollection} from '../../static/public-course.mjs';import {exampleRoutes} from '../../static/example-routes.mjs';
const {e}=loadResearchModel();globalThis.caches=undefined;globalThis.fetch=async url=>new Response(fs.readFileSync(new URL(url)));const c=await createBrowserClient({progressive:false});const exampleResults=[],fixtures=[];let lists=0;
for(const [i,h]of adminCollection.holes.entries()){
 const {state:s}=await c.request('new',{...h.settings,challenge:{id:h.id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true}});if(s.dogleg_placement)lists++;
 const make=()=>new Game(e,s.start,s.final_target,s.final_threshold,s);
 if(fixtures.length<3&&s.dogleg_placement){
  const misses=s.dogleg_placement.words.filter(w=>!make().pluralShot(w).success);const setups=[];
  if(misses.length)for(const w of e.words){if(setups.length>=25)break;if(w===s.start)continue;const ev=make().pluralShot(w);if(ev.success&&!ev.inside&&ev.destination>s.baseline) setups.push(w);}
  outer:for(const w of misses)for(const setup of setups){const g=make();g.submit(setup);const hit=g.submit(w);if(hit.dogleg_placement){fixtures.push({id:h.id,number:i+1,tee:s.start,dogleg:s.waypoint.word,flag:s.final_target,word:w,setup});break outer;}}
 }
 const ex=exampleRoutes[h.id];if(ex){const g=make();let error=null;try{for(const w of ex.route.slice(1,-1)){if(g.won)break;g.submit(w);}}catch(err){error=err.message;}exampleResults.push({id:h.id,number:i+1,route:ex.route,won:g.won,actualRoute:g.route,strokes:g.state().attempts,expectedStrokes:ex.strokes,error,placed:g.history.filter(h=>h.dogleg_placement).map(h=>h.word)});}
}
const failed=exampleResults.filter(x=>!x.won||JSON.stringify(x.route)!==JSON.stringify(x.actualRoute)||x.strokes!==x.expectedStrokes||x.error);const out={holes:adminCollection.holes.length,nonempty:lists,fixtures,examples:exampleResults.length,failedExamples:failed};fs.writeFileSync('reports/dogleg-app-integration-2026-12-26/probe.json',JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out));
