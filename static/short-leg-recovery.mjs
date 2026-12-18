/** Approved setting C. A saved suffix rule; never an ordinary backwards shot. */
import {standardContactEligible} from './contact-adjustments.mjs?v=cc12-watched28-nr02-v11';
export const SHORT_LEG_RECOVERY_VERSION='short-leg-finishing-recovery-v1';
export const SHORT_LEG_RECOVERY_ONSET=.05;
export const SHORT_LEG_RECOVERY_MAXIMUM=.075;
export function shortLegRecoveryEligible(state){
 return standardContactEligible(state)&&state.finish_mode==='range'&&!state.bunker_experiment&&
  (state.challenge?.par??5)===5&&(!state.challenge?.version||state.challenge.version==='stroke-play-v1');
}
export function shortLegRecoverySettings(value){
 if(value==null||value===false)return null;
 if(value.version!==SHORT_LEG_RECOVERY_VERSION||!Number.isInteger(value.after)||value.after<0)throw Error('Unknown short-leg recovery rule.');
 return {version:SHORT_LEG_RECOVERY_VERSION,after:value.after};
}
export const newShortLegRecovery=after=>shortLegRecoverySettings({version:SHORT_LEG_RECOVERY_VERSION,after});
export function shortLegRecoveryAllowance(gap){
 return .01+(SHORT_LEG_RECOVERY_MAXIMUM-.01)*Math.max(0,Math.min(1,1-Math.max(0,gap)/SHORT_LEG_RECOVERY_ONSET));
}
export function shortLegRecoveryEvidence(game,word,destination,connected){
 const rule=game.short_leg_recovery;
 if(!rule||game.history.length<rule.after||!connected||!shortLegRecoveryEligible(game)||game.stage!==1||
  !game.sameWord(game.current,game.leg_start)||game.history.some(h=>h.stage===1&&h.success))return null;
 const gap=game.threshold-game.baseline;
 if(gap>=SHORT_LEG_RECOVERY_ONSET||!game.finishesFrom(word,destination,false))return null;
 const allowance=shortLegRecoveryAllowance(gap),reference=Math.min(game.best_progress,game.threshold);
 if(destination+1e-7<reference-allowance)return null;
 return {version:rule.version,after:rule.after,gap,onset:SHORT_LEG_RECOVERY_ONSET,maximum:SHORT_LEG_RECOVERY_MAXIMUM,allowance,reference,destination};
}
