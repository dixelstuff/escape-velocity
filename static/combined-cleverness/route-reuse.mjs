import {spellingIdentity} from '../spelling-equivalence.mjs?v=compound-v3-dec28-v1';

/** Charge each use pattern once on a completed route, after the normal score. */
export function routeReuseTreatment(state,policy,score){
 const turn=state.history.findIndex(shot=>shot.success&&shot.waypoint_reached);
 const playedWords=shots=>shots.filter(shot=>shot.success).map(shot=>spellingIdentity(shot.word));
 const firstLeg=new Set(playedWords(state.history.slice(0,turn+1)));
 const secondLeg=turn<0?new Set():new Set(playedWords(state.history.slice(turn+1)));
 const repeatedWords=[...secondLeg].filter(word=>firstLeg.has(word));
 const namedDogleg=spellingIdentity(state.waypoint.word);
 const namedDoglegOnSecondLeg=secondLeg.has(namedDogleg);
 let repeatPoints=0;
 if(repeatedWords.length){
  const basePoints=policy.cross_leg_repeat_points;
  const taper=policy.cross_leg_repeat_taper;
  if(taper){
   const {start_score,end_score,max_points}=taper;
   const fraction=Math.max(0,Math.min(1,(score-start_score)/(end_score-start_score)));
   repeatPoints=basePoints+(max_points-basePoints)*fraction;
  }else repeatPoints=basePoints;
 }
 const namedPoints=namedDoglegOnSecondLeg?policy.named_dogleg_second_leg_points:0;
 return {
  repeated_words:repeatedWords,
  named_dogleg_on_second_leg:namedDoglegOnSecondLeg,
  cross_leg_repeat_points:repeatPoints,
  named_dogleg_second_leg_points:namedPoints,
  applied_points:Math.min(score,repeatPoints+namedPoints),
 };
}
