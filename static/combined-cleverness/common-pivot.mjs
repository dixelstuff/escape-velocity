import {unifiedPair} from '../unified-pairs.mjs?v=wg20-faster-startup-v1';

const clampUnit = value => Math.max(0, Math.min(1, value));

export function commonPivotTreatment(native, result, release, pairIndex) {
 const policy = release.common_pivot_policy;
 if (!policy) return null;
 const extra = result.scores.recommended - Math.max(policy.score_floor, result.anchors.ingenuity);
 if (extra <= 0) return null;

 const {state} = native.reproducibility.input;
 const {route, waypoint, final_target, target} = state;
 const {strongest_stage, strongest_sequence} = result.selection;
 if (strongest_sequence?.length !== 3) return null;
 const occurrences = (native.diagnostics.stages[strongest_stage]?.word_evidence ?? []).filter(({position}) =>
  strongest_sequence.every((word, index) => word === route[position + index - 1]),
 );
 if (occurrences.length !== 1) return null;

 const {position, evidence: {hub, context_switch: contrast}} = occurrences[0];
 if (!Number.isFinite(hub) || !Number.isFinite(contrast) || hub <= policy.hub_start || contrast >= policy.contrast_full) return null;
 const [incoming, pivot, onward] = strongest_sequence;
 const landing = native.reproducibility.evidence.position;
 const activeTarget = position <= landing ? waypoint.word : final_target ?? target;
 const links = [['incoming', incoming], ['active_target', activeTarget], ['onward', onward]];
 const protectedBy = links.filter(([, word]) => {
  const pair = unifiedPair(pivot, word, pairIndex, release.pair_version);
  return pair?.basic || pair?.high;
 }).map(([role, word]) => ({role, word}));
 const hubFactor = clampUnit((hub - policy.hub_start) / (policy.hub_full - policy.hub_start));
 const contrastFactor = 1 - clampUnit(contrast / policy.contrast_full);
 return {
  word: pivot,
  position,
  active_target: activeTarget,
  protected_by: protectedBy,
  applied_points: protectedBy.length ? 0 : policy.share * hubFactor * contrastFactor * extra,
 };
}
