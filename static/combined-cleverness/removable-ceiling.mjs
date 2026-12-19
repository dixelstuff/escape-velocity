import {Game} from '../engine.mjs?v=wg19-combined-v13';

function findShorterFinish(embeddings,state,strokes){
  const words=state.history.map(shot=>shot.word);
  const initial=new Game(embeddings,state.start,state.final_target,state.final_threshold,state);

  function visit(game,start){
    if(game.won){
      const attempts=game.history.length+game.automatic_shots.length;
      if(attempts>=strokes)return null;
      return {route:game.route,strokes:attempts,landing:game.history.find(shot=>shot.waypoint_reached)?.word};
    }
    // A strictly shorter finish needs space for at least the next manual shot.
    if(game.history.length+1>=strokes)return null;
    for(let i=start;i<words.length;i++){
      const next=Object.assign(Object.create(Game.prototype),game,{
        history:game.history.slice(),route:game.route.slice(),automatic_shots:game.automatic_shots.slice(),
      });
      try{
        if(!next.submit(words[i]).success)continue;
      }catch{
        // Deletion can make a formerly legal submission invalid on this lie.
        continue;
      }
      const shorter=visit(next,i+1);
      if(shorter)return shorter;
    }
    return null;
  }

  return visit(initial,0);
}

/** Apply a final absolute ceiling only when a saved-rule replay proves a shorter finish. */
export function applyRemovableCeiling(report,state,embeddings,ceiling){
  if(ceiling==null||report.unrounded_score<=ceiling)return report;
  // With the shipped leg factors a score above 90 has at most five strokes.
  const proof=report.diagnostics.coherence.removal_proof;
  const shorter=proof?.valid&&proof.strokes<report.strokes
    ?{route:proof.route,strokes:proof.strokes,landing:proof.dogleg}
    :findShorterFinish(embeddings,state,report.strokes);
  if(!shorter)return report;

  return {...report,score:ceiling,primary_score:ceiling,unrounded_score:ceiling,
    combined:{...report.combined,removable_ceiling:{ceiling,before:report.unrounded_score,shorter}},
    band_free:{...report.band_free,score:ceiling,unrounded_score:ceiling,
      formula:report.band_free.formula+' Apply the final verified removable-shot ceiling.'}};
}
