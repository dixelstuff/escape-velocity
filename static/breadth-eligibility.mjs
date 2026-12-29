import {pairMembershipExcluded} from './pair-membership-exclusions.mjs?v=compound-v3-dec28-v1';
import {ARRIVAL_ALLOWANCE} from './arrival-pairs.mjs?v=outgoing-v2-dec29-v1';
import {bindContactModel,activeContactVersion,contactPairVersion} from './contact-adjustments.mjs?v=outgoing-v2-dec29-v1';
import {doglegEntryEligible} from './dogleg-entry.mjs?v=outgoing-v2-dec29-v1';
import {spellingIdentity} from './spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {unifiedPair} from './unified-pairs.mjs?v=outgoing-v2-dec29-v1';
import {PROFILE_ID, REACH_PROFILES} from './breadth-profiles-v1.mjs?v=wg19-combined-v13';

export const BREADTH_ELIGIBILITY_VERSION = 'authored-breadth-v1';
export const breadthEligibilityEligible = doglegEntryEligible;

const PAIR_VERSION = 'unified-pairs-v7';
const EPSILON = 1e-7;
const BREADTH_FLOOR = 0.8;
const BASE_CAP = 0.030;
const PROFILED_CONTACT_CAP = 0.0335;
const LIVE_CONTACT_CAP = 0.035;

export function breadthEligibilitySettings(value) {
  if (value == null || value === false) return null;
  if (value.version !== BREADTH_ELIGIBILITY_VERSION || value.data !== PROFILE_ID ||
      !Number.isInteger(value.after) || value.after < 0) {
    throw Error('Unknown breadth eligibility rule/data.');
  }
  return newBreadthEligibility(value.after);
}

export function newBreadthEligibility(after) {
  return {version: BREADTH_ELIGIBILITY_VERSION, data: PROFILE_ID, after};
}

export function breadthRecognisedPair(a, b, index, game) {
  const version=contactPairVersion(activeContactVersion(game?.contact_adjustment,game?.history?.length??0));
  if(pairMembershipExcluded(a,b,version))return false;
  const pair = unifiedPair(a, b, index, PAIR_VERSION);
  return pair?.basic || pair?.high;
}

function activeBreadth(game, word, through) {
  const rule = game.breadth_eligibility;
  if (!rule || through < rule.after || game.sameWord(word, game.target)) return null;
  const weight = Math.max(0, (game.e.hub(word) - BREADTH_FLOOR) / 0.2);
  const name = spellingIdentity(word);
  const profile = Object.hasOwn(REACH_PROFILES, name) ? REACH_PROFILES[name] : null;
  return weight > 0 || profile ? {weight, profile, index: bindContactModel(game.e)} : null;
}

function reachPressure(weight, median, enteredLink, increment) {
  const extra = Number.isFinite(median) && enteredLink <= median + EPSILON ? increment : 0;
  return BASE_CAP * weight + extra;
}

function clearDoglegMargin(game, word, destination, {weight, profile, index}) {
  const {e, target, threshold} = game;
  if (breadthRecognisedPair(word, target, index, game)) return true;
  const enteredLink = e.cosine(word, target);
  const pressure = reachPressure(weight, profile?.dogleg, enteredLink, 0.005);
  // Direct geometric arrivals take half the pressure.
  const margin = enteredLink + EPSILON >= threshold ? pressure * 0.5 : pressure;
  return pressure === 0 || destination + EPSILON >= threshold + margin;
}

/** The same dogleg margin for a landed shot and its map projection. */
export function clearsBreadthDogleg(game, word, destination, through) {
  const context = activeBreadth(game, word, through);
  return !context || clearDoglegMargin(game, word, destination, context);
}

/** Check eligibility after native contact, rescue and geometry have picked the shot. */
export function applyBreadthEligibility(game, word, shot) {
  if (!shot.success) return shot;
  const context = activeBreadth(game, word, game.history.length);
  if (!context) return shot;
  const {e, current, target, threshold, stage} = game;
  const {weight, profile, index} = context;

  if (weight > 0 && shot.forward && !breadthRecognisedPair(current, word, index, game)) {
    // The extra scrutiny fades out as the raw connection approaches the
    // requirement for a full-length shot at the ordinary maximum hub charge.
    const rawIncoming = e.cosine(current, word);
    const margin = game.launch_max + LIVE_CONTACT_CAP - rawIncoming;
    const scrutiny = Math.min(1, Math.max(0, margin / ARRIVAL_ALLOWANCE));
    const cap = profile ? PROFILED_CONTACT_CAP : BASE_CAP;
    const required = shot.required + cap * weight * shot.trip_fraction * scrutiny;
    if ((shot.effective_contact ?? shot.launch) + EPSILON < required) {
      return {...shot, required, connected: false, success: false, won: false, outcome: 'miss'};
    }
    shot = {...shot, required};
  }

  const outcome = shot.backtrack ? 'backtrack' : shot.forward ? 'landed' : 'recovery';
  if (stage === 0) {
    return shot.inside && !clearDoglegMargin(game, word, shot.destination, context)
      ? {...shot, inside: false, won: false, outcome}
      : shot;
  }

  const checksFinish = stage === 1 && shot.won && !shot.inside && !shot.backward_finish_rescue;
  if (!checksFinish || breadthRecognisedPair(word, target, index, game)) return shot;
  const enteredLink = e.cosine(word, target);
  const pressure = reachPressure(weight, profile?.flag, enteredLink, profile?.flagExtra);
  if (pressure === 0) return shot;
  const native = game.finishRequirement(shot.scoring_word ?? word, shot.destination, false).required;
  const needed = Math.min(threshold, native + pressure);
  const enteredCredit = Math.min(shot.destination, enteredLink + ARRIVAL_ALLOWANCE);
  return enteredCredit + EPSILON < needed ? {...shot, won: false, outcome} : shot;
}
