import {wordLieKey} from './word-lies.mjs?v=compound-v3-dec28-v1';
import {waypointPosition} from './waypoint-map.mjs?v=compound-v3-dec28-v1';
import {projectPoint} from './map.mjs?v=wg20-desktop-course-v1';
import {usefulForwardMiss} from './play-feedback.mjs?v=wg19-combined-v13';
/** Compare only retries in this challenge, including a completed attempt replayed within the same challenge. */
export function previousAttempts(journeys,state,activeId){
 if(!state?.challenge)return [];
 const same=s=>s.challenge?.id===state.challenge.id&&s.challenge.version===state.challenge.version&&s.challenge.par===state.challenge.par&&s.challenge.attempt<state.challenge.attempt&&(s.challenge_failed||s.won)&&s.history.length&&(state.waypoint?s.waypoint?.word===state.waypoint.word&&s.final_target===state.final_target:['target','threshold'].every(k=>s[k]===state[k]))&&['start','word_model','mode','rules','finish_mode','launch_min','launch_max'].every(k=>s[k]===state[k])&&JSON.stringify(s.headwind??null)===JSON.stringify(state.headwind??null);
 const seen=new Set();
 return journeys.filter(j=>j.id!==activeId&&same(j.state)).sort((a,b)=>b.state.challenge.attempt-a.state.challenge.attempt||String(b.updatedAt).localeCompare(String(a.updatedAt))).filter(j=>{const n=j.state.challenge.attempt;if(seen.has(n))return false;seen.add(n);return true;}).slice(0,1).map(j=>({state:j.state}));
}
/** Retain the visible word anchors for faded labels and dots, without old travel lines. */
export function previousWordLabels(state,d,project){
 const latest=new Map();
 for(const h of state.history.filter(h=>h.success||usefulForwardMiss(h,state)))if(!((h.word===state.start&&(h.stage??0)===0)||(h.word===state.target&&(h.stage??0)===(state.stage??0))))latest.set(wordLieKey(h.word,h,state),h);
 const labels=[];
 for(const h of latest.values()){
  const aim=project?.(h);
  if(aim===null)continue;
  // A saved landing keeps its recorded position. Omit its ghost if the current
  // rules would draw it elsewhere on this map.
  if(h.success&&aim){
   const first=(h.stage??0)===0,recorded=h.flag_finish_held??h.flag_finish_aim,projected=aim.flag_finish_aim;
   if(Math.abs(aim.destination-h.destination)>1e-7||(first?aim.inside!==!!h.waypoint_reached:!!recorded!==!!projected||recorded?.ball_widths!==projected?.ball_widths))continue;
  }
  labels.push({key:wordLieKey(h.word,h,state),word:h.word,...(h.success&&!h.won&&(state.waypoint||state.challenge?.version==='stroke-play-v1')?{resumeThrough:h.attempt}:{}),pos:state.waypoint?waypointPosition(state,h.word,d,h,aim):projectPoint(h.destination,state.baseline,state.threshold,d,.88*[-62,54,-104,97,-28,15][(h.attempt-1)%6])});
 }
 return labels;
}
export function showPreviousLabels(state,preview=null){return !preview&&!state?.history?.some(h=>!h.assumed)&&!state?.won;}

/** A selected first-leg retry restores its objective, even over a remembered route. */
export function waypointRetryDisplay(state,previousEntry,editing=false,retrying=false){
 const firstLeg=!!state.waypoint&&state.stage===0;
 return {showTarget:firstLeg,reference:firstLeg&&!!previousEntry&&!editing&&!retrying,occupied:!!previousEntry&&!retrying};
}

/** A played target remains a navigable lie, never a new-shot shortcut. */
export function waypointTargetLie(state,source){
 if(!state?.waypoint||state.stage!==0)return null;
 const key=wordLieKey(state.waypoint.word,0,state);
 return source?.history?.findLast(h=>h.success&&!h.automatic&&wordLieKey(h.word,h,state)===key)??null;
}
