/** Approved outgoing-only taper; saved contact versions own activation. */
export const OUTGOING_SUPPORT_CURVE_VERSION='smooth-distance-played-hub-v1';
export const STRONGER_OUTGOING_SUPPORT_CURVE_VERSION='smooth-distance-played-hub-v2';
export const STRONGER_OUTGOING_SUPPORT_BASE_CUT=0.6127450980392157;
export const OUTGOING_SUPPORT_ONSET=1/3;
export const OUTGOING_SUPPORT_BASE_CUT=.425;
export const OUTGOING_SUPPORT_HUB_CUT=.10;
const clip=value=>Math.max(0,Math.min(1,value));
export function outgoingSupportMultiplier(fraction,playedHub,version=OUTGOING_SUPPORT_CURVE_VERSION){
  if(![OUTGOING_SUPPORT_CURVE_VERSION,STRONGER_OUTGOING_SUPPORT_CURVE_VERSION].includes(version))throw Error('Unknown outgoing support curve.');
  const baseCut=version===STRONGER_OUTGOING_SUPPORT_CURVE_VERSION?STRONGER_OUTGOING_SUPPORT_BASE_CUT:OUTGOING_SUPPORT_BASE_CUT;
  const x=clip((fraction-OUTGOING_SUPPORT_ONSET)/(1-OUTGOING_SUPPORT_ONSET));
  return 1-x*x*(3-2*x)*(baseCut+OUTGOING_SUPPORT_HUB_CUT*clip(playedHub));
}
export function outgoingSupportForShot(game,word,version=OUTGOING_SUPPORT_CURVE_VERSION){
  const current=game.e.cosine(game.current,game.target);
  const destination=game.waypointDestination(word).destination;
  if(destination<=current)return 1;
  const {trip_fraction}=game.requirement(game.current,word,current,destination);
  return outgoingSupportMultiplier(trip_fraction,game.e.hub?.(word)??0,version);
}
