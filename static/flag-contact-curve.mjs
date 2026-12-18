/** Approved A: very gentle submitted-contact easing, never an arrival allowance. */
import {standardContactEligible} from './contact-adjustments.mjs?v=cc12-watched28-nr02-v11';
export const FLAG_CONTACT_CURVE_VERSION='gentle-flag-contact-v1';
export const FLAG_CONTACT_CURVE_ONSET=.65;
export const FLAG_CONTACT_CURVE_RELIEF=.125;
export function flagContactCurveEligible(state){
 return standardContactEligible(state)&&state.finish_mode==='range'&&!state.bunker_experiment&&
  (state.challenge?.par??5)===5&&(!state.challenge?.version||state.challenge.version==='stroke-play-v1');
}
export function flagContactCurveSettings(value){
 if(value==null||value===false)return null;
 if(value.version!==FLAG_CONTACT_CURVE_VERSION||!Number.isInteger(value.after)||value.after<0)throw Error('Unknown flag contact curve.');
 return {version:FLAG_CONTACT_CURVE_VERSION,after:value.after};
}
export const newFlagContactCurve=after=>flagContactCurveSettings({version:FLAG_CONTACT_CURVE_VERSION,after});
export function flagContactReduction(game,launch,current,destination){
 const rule=game.flag_contact_curve;
 if(!rule||game.history.length<rule.after||game.stage!==1||!flagContactCurveEligible(game)||destination<current)return 0;
 return (game.launch_max-game.launch_min)*Math.max(0,launch.trip_fraction-FLAG_CONTACT_CURVE_ONSET)*FLAG_CONTACT_CURVE_RELIEF;
}
