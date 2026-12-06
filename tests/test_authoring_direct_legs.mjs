/** Independent endpoint-screen regression: runtime input guards are not policy. */
import assert from 'node:assert/strict';
import {Game,waypointLegAccess} from '../static/engine.mjs';
import {loadResearchModel,researchSettings} from '../scripts/cleverness-research-utils.mjs';
import {authoringSettings,fullGameLegAccess} from '../scripts/authoring-checks.mjs';
const {e}=loadResearchModel();
const s=authoringSettings(researchSettings('sight','trust','stake'));
const tee=new Game(e,s.start,s.target,s.threshold,s),first=tee.submit('trust');
assert.equal(first.success,false,'Literal dogleg fails from the tee');
// Independent numerical evidence: TRUST–STAKE already exceeds the green
// threshold, so a direct endpoint swing has zero remaining distance and the
// saved minimum contact requirement. It is stronger than that requirement.
const contact=e.cosine('trust','stake');
assert.ok(contact>s.threshold);assert.ok(contact>s.launch_min);
// Inspect the authoritative shot evaluator in a second-leg endpoint context.
// Explicitly hypothetical: this is an editorial connection test, not a route.
const endpoint=new Game(e,s.start,s.target,s.threshold,s);
endpoint.current=endpoint.leg_start='trust';endpoint.target=endpoint.final_target;
endpoint.stage=1;endpoint.threshold=endpoint.final_threshold;
endpoint.baseline=endpoint.best_progress=endpoint.e.cosine('trust','stake');
const event=endpoint.pluralShot('stake');assert.equal(event.success,true);
assert.equal(event.required,s.launch_min);assert.equal(event.launch,contact);
assert.throws(()=>endpoint.submit('stake'),/Play another word/);
const check=fullGameLegAccess(e,s);
assert.equal(check.allowed,false,'SIGHT–TRUST–STAKE must fail its independent second-leg screen');
assert.equal(check.legs.length,2);assert.deepEqual(check.legs.map(l=>l.direct),[false,true]);
assert.equal(check.legs[1].screen,'independent-endpoint-connection');
assert.equal(check.legs[1].hypothetical_lie,true);assert.deepEqual(check.legs[1].event,event);
assert.ok(!('error' in check.legs[1]),'No flag-typing error is used as endpoint screening evidence');
assert.equal(waypointLegAccess(e,s).legs[1].direct,true,'Original second-leg policy is retained');
// Test leg two when leg one does succeed as well: input suppression must not
// turn CAT–DOG–PUPPY into a second-leg pass.
const both=authoringSettings(researchSettings('cat','dog','puppy'));
assert.deepEqual(fullGameLegAccess(e,both).legs.map(l=>l.direct),[true,true]);
assert.equal(fullGameLegAccess(e,both).allowed,false);
// First-leg failure remains independent too; passing controls exercise both.
for(const [words,expected] of [
 [['money','box','upset'],[true,false]],
 [['camp','affair','ticket'],[false,false]],
 [['quit','power','pop'],[false,false]]
]){
 const options=authoringSettings(researchSettings(...words)),before=JSON.stringify(options),result=fullGameLegAccess(e,options);
 assert.deepEqual(result.legs.map(l=>l.direct),expected,words.join('–'));
 assert.equal(result.allowed,!expected.some(Boolean));assert.equal(JSON.stringify(options),before);
}
console.log('Independent direct-leg screens passed: SIGHT–TRUST–STAKE, both-leg rejection, MONEY contact regression, and passing controls; flag-entry prohibition remains separate.');
