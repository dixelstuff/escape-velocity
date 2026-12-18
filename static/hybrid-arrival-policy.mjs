import {newFlagContactCurve} from './flag-contact-curve.mjs?v=cc12-watched28-nr02-v11';
import {newArrivalRule,ARRIVAL_VERSION,ARRIVAL_DATA_ID} from './arrival-pairs.mjs?v=cc12-watched28-nr02-v11';
import {newContactRule} from './contact-adjustments.mjs?v=cc12-watched28-nr02-v11';
/** Fixed per-hole arrival finishing. Historical strong-arrival-v1 stays intact. */
export const HYBRID_ARRIVAL_VERSION='hybrid-arrival-v2';
export const HYBRID_POLICY_VERSION='hybrid-arrival-policy-v1';
export const LEGACY_PAIR_HYBRID_POLICY_VERSION='hybrid-arrival-policy-v2-pairs';
export const PAIR_HYBRID_POLICY_VERSION='hybrid-arrival-policy-v3-unified-pairs';
export const HYBRID_BASELINE=.40;
export const HYBRID_REJECT=.50;
export const HYBRID_MARGIN=.01;
export const hybridThreshold=maximum=>Math.max(HYBRID_BASELINE,(maximum??-1)+HYBRID_MARGIN);
export const hybridRule=maximum=>({version:HYBRID_ARRIVAL_VERSION,threshold:hybridThreshold(maximum),after:0});
export const isHybridRule=rule=>rule?.version===HYBRID_ARRIVAL_VERSION;
export function validHybridRule(rule){return isHybridRule(rule)&&Number.isFinite(rule.threshold)&&rule.threshold>=HYBRID_BASELINE&&rule.threshold<HYBRID_REJECT+HYBRID_MARGIN&&rule.after===0;}
export const hybridTriple=s=>[s.start,s.waypoint?.word,s.final_target??s.target].join('|');
// Flag-side contact does not affect the first-leg arrivals certified here.
export const hybridSettingsKey=s=>JSON.stringify([hybridTriple(s),s.final_threshold??s.threshold,s.waypoint?.threshold??.265,s.launch_min??.095,s.launch_max??.215,s.plural_rescue??true,s.family_rescue??true,s.plural_tolerance??.025,...(['frequency-phrases-v4','frequency-phrases-v5','frequency-phrases-v6','frequency-phrases-v7','frequency-phrases-v8','frequency-phrases-v9','frequency-phrases-v10','frequency-phrases-v11'].includes(s.contact_adjustment?.version)?[{contact_adjustment:s.contact_adjustment}]:[]),...(s.pair_arrival?[{pair_arrival:s.pair_arrival}]:[]),...(s.no_direct_completion?[{no_direct_completion:true,version:s.no_direct_completion_version??'no-direct-completion-v1',after:s.no_direct_completion_after??0}]:[])]);
export function validHybridCertificate(c,s){return !!c?.allowed&&(c.version===HYBRID_POLICY_VERSION||[LEGACY_PAIR_HYBRID_POLICY_VERSION,PAIR_HYBRID_POLICY_VERSION].includes(c.version)&&c.arrival_version===s.pair_arrival?.version&&c.arrival_data===s.pair_arrival?.data)&&c.triple===hybridTriple(s)&&c.settingsKey===hybridSettingsKey(s)&&(c.maximum===null||Number.isFinite(c.maximum)&&c.maximum+1e-7<HYBRID_REJECT)&&c.threshold===hybridThreshold(c.maximum)&&validHybridRule(c.rule)&&c.rule.threshold===c.threshold;}
export function hybridSettings(settings){return {...settings,rules:'golf-distance-v3',mode:'distance',finish_mode:'range',waypoint_auto_finish:true,allow_backtracking:false,continuous_play:true,contact_adjustment:{version:'frequency-phrases-v3',after:0},spelling_equivalence:'uk-us-v1',waypoint_rescue:{version:'fixed-destination-v1',after:0},dogleg_finish_rule:{version:'strong-arrival-v1',after:0},second_leg_finish_span:.12,second_leg_finish_after:0};}

/** Author new holes with current arrival permission; never retrofit saved thresholds. */
export const pairHybridSettings=settings=>({...hybridSettings(settings),contact_adjustment:newContactRule(0),flag_contact_curve:newFlagContactCurve(0),pair_arrival:newArrivalRule(0),no_direct_completion:true,no_direct_completion_version:'no-direct-completion-v1',no_direct_completion_after:0});
