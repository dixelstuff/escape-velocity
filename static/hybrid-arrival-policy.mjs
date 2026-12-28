import {newFlagContactCurve} from './flag-contact-curve.mjs?v=compound-v3-dec28-v1';
import {newArrivalRule,ARRIVAL_VERSION,ARRIVAL_DATA_ID} from './arrival-pairs.mjs?v=compound-v3-dec28-v1';
import {newContactRule} from './contact-adjustments.mjs?v=compound-v3-dec28-v1';
import {hybridSettings} from './hybrid-arrival-certificate.mjs?v=combined-dec23-v1';
export * from './hybrid-arrival-certificate.mjs?v=combined-dec23-v1';

/** Author new holes with current arrival permission; never retrofit saved thresholds. */
export const pairHybridSettings=settings=>({...hybridSettings(settings),contact_adjustment:newContactRule(0),flag_contact_curve:newFlagContactCurve(0),pair_arrival:newArrivalRule(0),no_direct_completion:true,no_direct_completion_version:'no-direct-completion-v1',no_direct_completion_after:0});
