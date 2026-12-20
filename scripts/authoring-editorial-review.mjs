import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const word = value => typeof value === 'string' && /^[a-z][a-z'-]*$/.test(value);
const text = value => typeof value === 'string' && value.trim().length > 0;
const concerns = ['giveaway', 'restrictedOpening', 'restrictedOnward', 'interchangeableColours'];

export function freezeEditorialPlan(plan) {
  const {words, standalone, firstThought, alternatives} = plan;
  assert(words?.length === 3 && words.every(word), 'Expected hole identity');
  assert(standalone?.length === 6 && new Set(standalone.map(g => spellingIdentity(g.word))).size === 6 &&
    standalone.every(g => word(g.word) && text(g.reading)), 'Expected six distinct dogleg guesses with readings');
  assert(firstThought && word(firstThought.tee) && word(firstThought.onward) &&
    text(firstThought.reading) && text(firstThought.onwardReading), 'First thought must name a tee shot and the natural next guess');
  assert(Array.isArray(alternatives) && alternatives.length <= 2 &&
    alternatives.every(branch => Array.isArray(branch) && branch.length === 3 && word(branch[0]) &&
      (branch[1] === '' || word(branch[1])) && word(branch[2])), 'Expected bounded contextual alternatives');
  const branches = [[firstThought.tee, '', firstThought.onward], ...alternatives];
  assert.equal(new Set(branches.map(digest)).size, branches.length, 'Duplicate contextual branch');
  return {...plan, branches, sha256: digest(plan)};
}

export function editorialEvidence(frozen, {geometry, branches, colours}) {
  const {sha256, branches: planned, ...plan} = frozen;
  assert.deepEqual(frozen, freezeEditorialPlan(plan), 'Changed frozen first-thought plan');
  assert.deepEqual(geometry.map(g => g.word), plan.standalone.map(g => g.word), 'Dogleg evidence does not match guesses');
  assert.deepEqual(branches.map(r => [r.setup, r.landing, r.onward]), planned, 'Context evidence does not match frozen probes');
  for (const [i, branch] of branches.entries()) {
    assert.equal(branch.shots[0]?.word, planned[i][0], 'Opening probe was skipped');
    if (branch.reached) {
      assert(branch.actualLanding && branch.shots.some(s => s.arrived), 'Missing actual landing');
      const arrival = branch.shots.findIndex(s => s.arrived);
      if (branch.shots[arrival].won) continue;
      assert.equal(branch.shots[arrival + 1]?.word, planned[i][2], 'Missing onward shot from actual landing');
      const onward = branch.shots[arrival + 1];
      assert(onward.error || spellingIdentity(onward.origin) === spellingIdentity(branch.actualLanding), 'Wrong onward origin');
    }
  }
  assert(colours?.enabled && colours.shots.length === 8 && Array.isArray(colours.followups), 'Missing live colour evidence');
  return {sha256: digest({sha256, geometry, branches, colours}),
    credibleContext: branches.some(r => r.reached),
    colourFinish: colours.followups.some(r => r.won === true || r.completed === true)};
}

export function editorialDecision(evidence, assessment) {
  assert(assessment?.evidenceSha256 === evidence.sha256, 'Missing or stale editorial assessment');
  const reasons = [];
  for (const concern of concerns) {
    const judgment = assessment[concern];
    assert((judgment?.verdict === 'clear' || judgment?.verdict === 'reject') && text(judgment.note),
      'Missing judgment about ' + concern);
    if (judgment.verdict === 'reject') reasons.push(concern);
  }
  if (!evidence.credibleContext) reasons.push('no-contextual-arrival-within-two');
  if (evidence.colourFinish) reasons.push('basic-colour-finish');
  return {allowed: reasons.length === 0, reasons};
}
