import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createBrowserClient, Game, restoreGame} from '../static/engine.mjs';
import {activeClevernessKey} from '../static/active-cleverness.mjs';
import {previousWordLabels} from '../static/attempt-ghosts.mjs';
import {newBreadthEligibility} from '../static/breadth-eligibility.mjs';
import {PROFILE_ID, REACH_PROFILES} from '../static/breadth-profiles-v1.mjs';
import {newArrivalRule} from '../static/arrival-pairs.mjs';
import {bindContactModel, newContactRule} from '../static/contact-adjustments.mjs';
import {newDoglegEntry} from '../static/dogleg-entry.mjs';
import {newFlagContactCurve} from '../static/flag-contact-curve.mjs';
import {newShortLegRecovery} from '../static/short-leg-recovery.mjs';
import {unifiedPair} from '../static/unified-pairs.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
import {layoutLabels, mapLayout} from '../static/map.mjs';
import {waypointAnchors, waypointLabelObstacle, waypointLayout, waypointPosition} from '../static/waypoint-map.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';

const {e, config} = loadResearchModel();
const profiles = Object.values(REACH_PROFILES);
assert.equal(createHash('sha256').update(JSON.stringify(REACH_PROFILES)).digest('hex'), PROFILE_ID);
assert.equal(profiles.length, 326);
assert.equal(profiles.filter(profile => 'dogleg' in profile).length, 154);
assert.equal(profiles.filter(profile => profile.flagExtra === .0075).length, 188);
assert.equal(profiles.filter(profile => profile.flagExtra === .005).length, 71);

function start(id, prefix, rule) {
  const {settings} = dailyManifest.holes.find(hole => hole.id === 'daily-' + id);
  const game = new Game(e, settings.start, settings.target, settings.threshold, {
    ...settings,
    challenge: {version: 'stroke-play-v1', id, par: 5, attempt: 1},
    contact_adjustment: newContactRule(0),
    pair_arrival: newArrivalRule(0),
    dogleg_entry: newDoglegEntry(0),
    flag_contact_curve: newFlagContactCurve(0),
    short_leg_recovery: newShortLegRecovery(0),
    no_direct_completion: true,
    breadth_eligibility: rule,
  });
  for (const word of prefix) assert.ok(game.submit(word).success);
  return game;
}

const rule = newBreadthEligibility(0);
function compare(id, prefix, word) {
  const original = start(id, prefix).submit(word);
  const adjusted = start(id, prefix, rule).submit(word);
  for (const field of ['origin','leg_target','destination','trip_fraction','scoring_word','contact_word','destination_word']) {
    assert.equal(adjusted[field], original[field], word + ' ' + field);
  }
  return {original, adjusted};
}

const contact = compare('2030-11-17', [], 'much');
assert.equal(contact.original.success, true);
assert.equal(contact.adjusted.success, false);
assert.ok(Math.abs(contact.adjusted.required - 0.20967990083262794)<1e-12);
assert.equal(compare('2031-10-24', ['distorted'], 'mind').adjusted.success, true);

const dogleg = compare('2030-08-12', ['fill'], 'can');
assert.equal(dogleg.original.waypoint_reached, true);
assert.equal(dogleg.adjusted.success, true);
assert.equal(Boolean(dogleg.adjusted.waypoint_reached), false);
// Hole #192 reports WORK as a successful first-leg lie without reaching DEGREE.
const block = start('2031-01-20', [], rule);
const tee = block.state();
const work = block.submit('work');
const onWork = block.state();
assert.equal(work.success, true);
assert.equal(work.inside, false);
assert.ok(work.destination >= work.leg_threshold);
assert.equal(onWork.target, 'degree');
const restoredWork = restoreGame(e, onWork).state();
for (const narrow of [false, true]) {
  const d = waypointLayout(mapLayout(narrow), onWork);
  const bend = waypointAnchors(d).bend;
  const pad = 16 * d.artScale + 5;
  const pos = waypointPosition(onWork, 'work', d);
  assert.ok(Math.hypot((pos.x-bend.x)/(d.width*.065+pad), (pos.y-bend.y)/(40+pad)) >= 1-1e-7,
    'WORK and its ball must be outside the DEGREE area');
  assert.deepEqual(waypointPosition(tee, 'work', d, work), pos, 'The preview and finished shot share a lie');
  assert.deepEqual(waypointPosition(restoredWork, 'work', d), pos, 'Restoring the shot keeps it outside');
  const avoid = waypointLabelObstacle(d, pos);
  assert.equal(waypointLabelObstacle(d, bend), undefined, 'Inside lies can still use labels in the area');
  const label = {word:'work',...pos,width:60,height:19,avoid};
  const previous = new Map([['work',{x:bend.x-35,y:bend.y-12,width:70,height:25,anchorX:pos.x,anchorY:pos.y}]]);
  const box = layoutLabels([label],[],d.width,430,previous).labels.get('work');
  assert.ok(box.x+box.width<=avoid.x||box.x>=avoid.x+avoid.width||
    box.y+box.height<=avoid.y||box.y>=avoid.y+avoid.height,
    'The label packer moves even an existing label outside the shaded area');
}
const index = bindContactModel(e);
assert.equal(unifiedPair('can','fuel',index), null);
assert.ok(unifiedPair('back','yard',index)?.basic);
const targetPair = compare('2031-10-19', [], 'back');
assert.equal(targetPair.adjusted.waypoint_reached, true);

const finish = compare('2031-03-18', ['wonder'], 'literally');
assert.equal(finish.original.won, true);
assert.equal(finish.adjusted.won, false);
assert.equal(finish.adjusted.success, true);

const oldSave = start('2030-08-12', ['fill','can']).state();
assert.deepEqual(restoreGame(e,oldSave).state(), oldSave);
const deferred = start('2030-08-12', ['fill','can'], newBreadthEligibility(2)).state();
assert.deepEqual(deferred.history, oldSave.history);
assert.notEqual(activeClevernessKey(deferred,config.vector_sha256), activeClevernessKey(oldSave,config.vector_sha256));
assert.deepEqual(restoreGame(e,deferred).state(), deferred);
assert.throws(() => start('2030-08-12', [], {...rule,data:'unknown'}), /Unknown breadth eligibility rule/);
// A miss and a hit from a better lie should mark the same spot. Exercise
// both breadth denying entry and a recognised pair permitting it.
const fetchBefore = globalThis.fetch;
globalThis.fetch = async url => new Response(readFileSync(new URL(url)));
try {
  const client = await createBrowserClient({progressive:false});
  for (const [id,setup,word,inside] of [
    ['daily-2031-06-12','lane','point',false],
    ['daily-2029-01-12','good','period',true],
  ]) {
    const hole=dailyManifest.holes.find(item=>item.id===id);
    assert(hole,id);
    const opened = await client.request('new', {
      ...hole.settings, challenge:{version:'stroke-play-v1', id:hole.id, par:5, attempt:1, unlimited:true},
    });
    const missed = await client.request('submit',{word});
    assert.equal(missed.event.success,false,word);
    assert.equal(missed.event.inside,!inside,'The historical event retains its original flag');
    const aim = client.doglegProjection(missed.state,missed.event);
    assert.equal(aim.inside,inside);
    assert.deepEqual(client.doglegProjection(opened.state,missed.event),aim,'The same projection is available for the preview');
    const restored = await client.request('restore',{state:missed.state});
    assert.deepEqual(restored.state,missed.state);
    const retry = client.retryNow(restored.state,0,2);
    assert.equal((await client.request('submit',{word:setup})).event.success,true);
    const landed = await client.request('submit',{word});
    assert.equal(landed.event.success,true);
    assert.equal(Boolean(landed.event.waypoint_reached),inside);
    assert.equal(landed.event.destination,missed.event.destination);
    for (const narrow of [false,true]) {
      const d = waypointLayout(mapLayout(narrow),opened.state);
      const correct = waypointPosition(landed.state,word,d,landed.event);
      assert.deepEqual(waypointPosition(missed.state,word,d,missed.event,aim),correct);
      const ghosts=previousWordLabels(missed.state,d,shot=>client.doglegProjection(retry.state,shot,true));
      assert.deepEqual(ghosts.find(label=>label.word===word)?.pos,correct);
      if(word==='point'){
        const historical=start('2031-06-12',['lane']);
        assert.equal(historical.submit('point').waypoint_reached,true);
        const historicalState=historical.state();
        const historicalGhosts=previousWordLabels(historicalState,d,shot=>client.doglegProjection(retry.state,shot,true));
        assert.ok(!historicalGhosts.some(label=>label.word==='point'),
          'An older arrival cannot put a conflicting ghost on the current map');
      }
    }
  }
} finally {
  globalThis.fetch=fetchBefore;
}
console.log('Breadth eligibility and stable miss markers passed.');
