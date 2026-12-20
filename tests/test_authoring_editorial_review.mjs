import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dailyManifest} from '../static/daily-manifest.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {boundedOpeningChecks} from '../scripts/authoring-checks.mjs';
import {freezeEditorialPlan, editorialEvidence, editorialDecision} from '../scripts/authoring-editorial-review.mjs';
import {liveSettings} from '../reports/settled-course-thirty-2026-12-20/screen.mjs';
import {standing, probeBranches} from '../reports/settled-course-thirty-2026-12-20/context.mjs';

const prior = new URL('../reports/settled-course-thirty-2026-12-20/', import.meta.url);
const batch = JSON.parse(fs.readFileSync(new URL('new-holes.json', prior)));
const {associations} = JSON.parse(fs.readFileSync(new URL('pool.json', prior)));
const {e} = loadResearchModel();
const cases = [
  {number:785, tee:'news', onward:'television', reject:'giveaway', win:true, previousOmission:true},
  {number:792, tee:'red', onward:'water', reject:'interchangeableColours', win:true, colours:['red','blue','yellow','grey']},
  {number:793, tee:'piece', onward:'curl'},
  {number:794, tee:'light', onward:'dog', reject:'restrictedOnward', setupWin:true},
  {number:795, tee:'bridge', onward:'wide', reject:'giveaway', win:true, previousOmission:true},
  {number:796, tee:'house', onward:'garden', reject:'giveaway', win:true},
];
for (const check of cases) {
  const id = batch[check.number - 785].id;
  const {settings} = dailyManifest.holes.find(h => h.id === id);
  const s = liveSettings(settings);
  const priorReview = JSON.parse(fs.readFileSync(new URL('publication-receipts/' + id + '.json', prior)));
  const plan = freezeEditorialPlan({words:[s.start,s.waypoint.word,s.target],
    standalone:associations[s.waypoint.word].ideas.map(word => ({word,reading:'Historical candidate fixture'})),
    firstThought:{tee:check.tee,onward:check.onward,reading:'Observed play or previous authoring fixture',
      onwardReading:'Observed continuation or previous authoring fixture'},
    alternatives:priorReview.branches.slice(0,2),
  });
  const geometry = standing(e, s.waypoint.word, plan.standalone.map(g => g.word));
  const branches = probeBranches(e, s, plan.branches);
  const {colours} = boundedOpeningChecks(e, s, associations[s.start].ideas);
  const evidence = editorialEvidence(plan, {geometry, branches, colours});
  if (check.previousOmission) assert(!priorReview.branches.some(branch => branch[0] === check.tee));
  if (check.win) assert(branches[0].shots[1]?.won, String(check.number));
  if (check.setupWin) assert(branches[2].shots.at(-1).won);
  if (check.colours) assert.deepEqual(colours.arrivalWords, check.colours);
  const assessment = {evidenceSha256:evidence.sha256};
  for (const concern of ['giveaway','restrictedOpening','restrictedOnward','interchangeableColours']) {
    assessment[concern] = {verdict:concern === check.reject ? 'reject' : 'clear', note:'Historical editorial fixture'};
  }
  assert.deepEqual(editorialDecision(evidence, assessment), {allowed:!check.reject, reasons:check.reject ? [check.reject] : []});
  assert.throws(() => editorialDecision(evidence, undefined), /Missing or stale/);
  assert.throws(() => editorialDecision(evidence, {...assessment, evidenceSha256:'old'}), /Missing or stale/);
  assert.throws(() => editorialDecision(evidence, {...assessment, giveaway:undefined}), /Missing judgment/);
  assert.throws(() => editorialEvidence(plan, {geometry, branches:branches.slice(1), colours}), /frozen probes/);
  if (check.win) {
    const missingOnward = [{...branches[0], shots:branches[0].shots.slice(0,1)}, ...branches.slice(1)];
    assert.throws(() => editorialEvidence(plan, {geometry, branches:missingOnward, colours}), /Missing onward/);
  }
  console.log('Historical editorial regression', check.number, check.reject ?? 'passing control');
}
