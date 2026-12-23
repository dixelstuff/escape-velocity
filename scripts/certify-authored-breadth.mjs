import {certificationBindings,verifyCertificationBindings} from './release-certification-bindings.mjs';
import {newArrivalRule} from '../static/arrival-pairs.mjs';
import oldEntry from '../static/dogleg-entry-data-v8.mjs';
import {V9_UNIFIED_PAIR_ID} from '../static/unified-pairs.mjs';
/** Exhaustive opening-shot check against the current approved rules. */
import assert from 'node:assert/strict';
import {newContactRule,ACTIVE_OUTGOING_CONTACT_VERSION,SMOOTH_OUTGOING_CONTACT_VERSION,isSmoothOutgoingContactVersion,contactWithoutOutgoingCut} from '../static/contact-adjustments.mjs';
import {Game} from '../static/engine.mjs';
import {newBreadthEligibility} from '../static/breadth-eligibility.mjs';
import {newDoglegEntry} from '../static/dogleg-entry.mjs';
import {pairHybridSettings, hybridThreshold} from '../static/hybrid-arrival-policy.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
import {certifiedCollection} from '../static/hybrid-arrival-collection.mjs';
import {isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';

const bindings=certificationBindings(['scripts/certify-authored-breadth.mjs']);
const {e} = loadResearchModel();
const outgoing = process.argv.includes('--outgoing-contact');
const versionArg=process.argv.indexOf('--contact-version');
const contactVersion=versionArg<0?ACTIVE_OUTGOING_CONTACT_VERSION:process.argv[versionArg+1];
const rule = newBreadthEligibility(0);
const collection = certifiedCollection(dailyManifest);
assert.equal(collection.holes.length, dailyManifest.holes.length);
const inspected = { holes: 0, words: 0, exact: 0, directChecks: 0, lostHits: 0, lostArrivals: 0, contactRescuesChanged: 0 };
const fields = ['origin','destination','trip_fraction','scoring_word','destination_word'];
const playable = e.words.map(word => !isBlockedPlayWord(word));

for (const hole of collection.holes) {
  const s = {...pairHybridSettings(hole.settings), dogleg_finish_rule:hole.settings.dogleg_finish_rule,
    dogleg_entry:newDoglegEntry(0), no_direct_completion:false,
    challenge:{version:'stroke-play-v1', id:hole.id, par:5, attempt:1, unlimited:true}};
  const historical=outgoing&&['frequency-phrases-v14','frequency-phrases-v15'].includes(contactVersion);
  if(historical){s.contact_adjustment=newContactRule(0,null,'frequency-phrases-v13');s.pair_arrival={version:'graded-recognised-arrival-v10',data:V9_UNIFIED_PAIR_ID,allowance:.025,after:0};s.dogleg_entry={version:'setup-earned-entry-v8',data:oldEntry.id,after:0};}
  else if(outgoing)s.contact_adjustment=newContactRule(0,null,contactWithoutOutgoingCut(contactVersion));
  const before = new Game(e,s.start,s.target,s.threshold,s);
  const after = new Game(e,s.start,s.target,s.threshold,{...s,breadth_eligibility:rule,
    ...(outgoing ? {contact_adjustment:newContactRule(0,null,contactVersion)} : {})});
  let maximum = null;
  for (const [i,word] of e.words.entries()) {
    inspected.words++;
    if (!playable[i] || before.sameWord(word,s.start)) continue;
    const canArrive = before.waypointDestination(word).destination+1e-7 >= before.threshold ||
      !!before.pairArrivalEvidence(word,'dogleg',false);
    // Fixed first-leg geometry rejects these for both rules. Also submit every
    // rejected word for the first three holes to check the shortcut directly.
    if (!canArrive && inspected.holes >= 3) continue;
    const launch = (game) => Object.assign(Object.create(Game.prototype),game,{
      history:[],route:[s.start],automatic_shots:[],
    }).submit(word);
    const oldShot = launch(before), shot = launch(after);
    inspected.exact++;
    for (const field of fields) assert.equal(shot[field],oldShot[field],hole.id+' '+word+' '+field);
    if(shot.contact_word!==oldShot.contact_word){
      // A stricter contact requirement can activate/deactivate the unchanged
      // narrow rescue. Its contact representation may differ; its fixed
      // semantic destination and scoring identity above must still match.
      assert(outgoing&&isSmoothOutgoingContactVersion(contactVersion),hole.id+' unexpected historical contact change');
      for(const candidate of [shot.contact_word,oldShot.contact_word].filter(Boolean))assert(after.e.cosine(word,candidate)>.65,hole.id+' invalid rescue representation');
      inspected.contactRescuesChanged++;
    }
    assert.ok(!shot.success || oldShot.success,hole.id+' '+word+' gained contact');
    assert.ok(!shot.waypoint_reached || oldShot.waypoint_reached,hole.id+' '+word+' gained arrival');
    assert.ok(!shot.waypoint_reached || canArrive,hole.id+' '+word+' failed geometry filter');
    assert.equal(shot.won,false,hole.id+' '+word+' bypassed the dogleg');
    if (oldShot.success && !shot.success) inspected.lostHits++;
    if (oldShot.waypoint_reached && !shot.waypoint_reached) inspected.lostArrivals++;
    if (shot.waypoint_reached) {
      inspected.directChecks++;
      const flag = before.e.cosine(shot.scoring_word??word,s.target);
      maximum = Math.max(maximum??-1,flag);
    }
  }
  assert.ok(maximum===null || maximum+1e-7<.50,hole.id+' exceeded the direct-arrival veto');
  assert.ok(s.dogleg_finish_rule.threshold+1e-12>=hybridThreshold(maximum),hole.id+' exceeded the saved threshold');
  inspected.holes++;
  if (inspected.holes%100===0) console.log('Certified',inspected.holes,'/',collection.holes.length);
}
assert.equal(inspected.words,collection.holes.length*e.words.length);
assert.ok(inspected.lostHits>0 && inspected.lostArrivals>0);
verifyCertificationBindings(bindings);
console.log(JSON.stringify({...inspected,contactVersion:outgoing?contactVersion:null,bindings}));
