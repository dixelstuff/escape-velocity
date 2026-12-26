import {Game} from '../engine.mjs?v=dogleg-placement-dec26-v1';

async function* shorterFinishes(embeddings,state,strokes){
  const words=state.history.map(shot=>shot.word);
  const initial=new Game(embeddings,state.start,state.final_target,state.final_threshold,state);
  const stack=[{game:initial,next:0}],expanded=new Map(),completed=new Set();
  let checked=0;
  while(stack.length){
    const frame=stack.at(-1),{game}=frame;
    if(frame.next>=words.length||game.history.length+1>=strokes){stack.pop();continue;}
    const i=frame.next++;
    if(++checked%128===0)await new Promise(resolve=>setTimeout(resolve,0));
    const next=Object.assign(Object.create(Game.prototype),game,{
      history:game.history.slice(),route:game.route.slice(),automatic_shots:game.automatic_shots.slice(),
    });
    try{
      if(!next.submit(words[i]).success)continue;
    }catch{
      // Removing a prior shot can make a previously legal submission invalid.
      continue;
    }
    const key=next.history.map(shot=>shot.word).join('\0');
    if(next.won){
      if(next.history.length+next.automatic_shots.length>=strokes||completed.has(key))continue;
      completed.add(key);
      yield next.state();
      continue;
    }
    // An earlier occurrence of the same played prefix has all these continuations.
    const start=i+1;
    if((expanded.get(key)??Infinity)<=start)continue;
    expanded.set(key,start);
    stack.push({game:next,next:start});
  }
}

/** Apply the absolute cap and keep a visible point below each verified shorter finish. */
export async function applyRemovableCeiling(report,state,embeddings,ceiling,scoreShorter){
  if(ceiling==null||report.unrounded_score===0)return report;
  let value=report.unrounded_score,binding=null;
  for await(const shorter of shorterFinishes(embeddings,state,report.strokes)){
    const before=value;
    value=Math.min(value,ceiling);
    const final=await scoreShorter(shorter);
    const relative=Math.max(0,final.score-1);
    if(Math.round(value)>relative)value=relative;
    if(value<before){
      binding={route:final.route,strokes:final.strokes,landing:final.landing,score:final.score};
    }
    if(value===0)break;
  }
  if(!binding)return report;

  const score=Math.round(value);
  return {...report,score,primary_score:score,unrounded_score:value,
    combined:{...report.combined,removable_ceiling:{ceiling,margin:1,before:report.unrounded_score,shorter:binding}},
    band_free:{...report.band_free,score,unrounded_score:value,
      formula:report.band_free.formula+' Apply the final verified-removal ceiling and shorter-route margin.'}};
}
