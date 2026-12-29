/** Replay every published example and the frozen plans for the thirty unplayed holes. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createBrowserClient,restoreGame,Game} from '../static/engine.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {publicCollection,adminCollection} from '../static/public-course.mjs';
import {exampleRoutes} from '../static/example-routes.mjs';
globalThis.fetch=async u=>new Response(fs.readFileSync(new URL(u)));
globalThis.caches=undefined;
const client=await createBrowserClient({progressive:false});
const {e}=loadResearchModel(),cert=JSON.parse(fs.readFileSync('reports/outgoing-off-owner-release-2026-12-29/audits/flag-finish.json'));
const copy=g=>Object.assign(Object.create(Game.prototype),g,{history:[...g.history],route:[...g.route],automatic_shots:[...g.automatic_shots]});
async function play(h,words){
  let state=(await client.request('new',{...h.settings,challenge:{id:h.id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true}})).state;
  assert.equal(state.contact_adjustment.version,'frequency-phrases-v22');
  const events=[];
  for(const word of words){if(state.won)break;if(isBlockedPlayWord(word)){events.push({word,success:false,outcome:'fresh-input-excluded'});break;}const r=await client.request('submit',{word});state=r.state;events.push(r.event);if(!r.event.success)break;}
  return {won:state.won,route:state.route,strokes:state.attempts,events};
}
const examples=[];
for(const h of publicCollection.holes){
  const x=exampleRoutes[h.id],r=await play(h,x.route.slice(1));
  assert(r.won,h.id+' example must finish');assert.deepEqual(r.route,x.route);assert.equal(r.strokes,x.strokes);
  examples.push({id:h.id,strokes:r.strokes,won:true});
}
const unplayed=[];
for(const h of adminCollection.holes.filter(h=>!exampleRoutes[h.id])){
  const receipt=JSON.parse(fs.readFileSync('reports/dec28-top400-thirty/publication-receipts/'+h.id+'.json'));
  const branches=[];
  for(const branch of receipt.plan.branches){const words=branch.filter(Boolean);branches.push({words,...await play(h,words)});}
  let witness=branches.find(b=>b.won)??null;
  if(!witness){
    const initial=(await client.request('new',{...h.settings,challenge:{id:h.id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true}})).state;
    const g=restoreGame(e,initial),entry=cert.rows.find(x=>x.id===h.id).entry;
    for(const word of entry.slice(1)){assert(!isBlockedPlayWord(word),'A fresh entry witness contains excluded input');assert(g.submit(word).success);if(g.won)break;}
    if(g.won)witness={words:g.history.map(x=>x.word),won:true,route:g.route,strokes:g.attempts,source:'certified native entry'};
    else {
      const choices=e.words.filter(w=>!isBlockedPlayWord(w)&&!g.sameWord(w,g.current)&&!g.sameWord(w,g.target)).map(w=>({w,raw:e.cosine(g.current,w)})).sort((a,b)=>b.raw-a.raw);
      for(const {w} of choices){const event=g.pluralShot(w);if(!event.success||!event.won)continue;const trial=copy(g);try{trial.submit(w);}catch{continue;}if(!trial.won)continue;witness={words:trial.history.map(x=>x.word),won:true,route:trial.route,strokes:trial.attempts,source:'native completion from certified entry'};break;}
    }
  }
  if(witness){const replay=await play(h,witness.words);assert(replay.won);assert.deepEqual(replay.route,witness.route);}
  unplayed.push({id:h.id,hasCompletedWitness:!!witness,witness,branches});
}
const result={status:unplayed.every(x=>x.hasCompletedWitness)?'passed':'blocked',exampleCount:examples.length,unplayedCount:unplayed.length,examples,unplayed};
fs.writeFileSync('reports/outgoing-off-owner-release-2026-12-29/route-witnesses.json',JSON.stringify(result,null,2)+'\n');
assert.equal(examples.length,1006);assert.equal(unplayed.length,30);assert.equal(result.status,'passed','A new hole needs a retained current-rule completion witness');
console.log(JSON.stringify({status:result.status,examples:examples.length,unplayedWithWitness:unplayed.filter(x=>x.hasCompletedWitness).length}));
