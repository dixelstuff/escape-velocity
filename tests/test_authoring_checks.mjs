import {CONTACT_ADJUSTMENT_VERSION} from '../static/contact-adjustments.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game,waypointLegAccess,restoreGame} from '../static/engine.mjs';
import {isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {evaluateHybridArrival} from '../static/hybrid-arrival-evaluator.mjs';
import {loadResearchModel,researchSettings} from '../scripts/cleverness-research-utils.mjs';
import {authoringSettings,fullGameLegAccess,boundedOpeningChecks as currentBoundedOpeningChecks,checkAuthoringHole,authoringBinding,receiptIsCurrent,WATCH_WORDS} from '../scripts/authoring-checks.mjs';
const boundedOpeningChecks=(e,s,ideas)=>currentBoundedOpeningChecks(e,s,ideas,{colourChecks:false,directionChecks:false});
const {e}=loadResearchModel(),read=f=>JSON.parse(fs.readFileSync('reports/december-six-thirty/'+f)),ideas=read('tee-ideas.json'),holes=read('validation.json').holes;
const settings=tee=>authoringSettings(holes.find(h=>h.settings.start===tee).settings);
const mutation=process.env.AUTHORING_MUTATION;
// Historical fixtures explicitly bypass only duplicate rejection; all mechanics run.
const fixtureOptions={existingTriples:[],colourChecks:false,directionChecks:false,synonymChecks:false};
// Independent oracle: direct Game construction and events, no validator involved.
const money=settings('money'),mg=new Game(e,money.start,money.target,money.threshold,money),me=mg.submit('box');
assert.equal(me.success,true);assert.equal(me.waypoint_reached,true);assert.equal(mg.won,false);
assert.ok(me.required<(me.effective_contact??me.launch));assert.equal(mg.state().contact_adjustment.version,CONTACT_ADJUSTMENT_VERSION);
assert.equal(waypointLegAccess(e,money).allowed,true,'Faulty surrogate demonstrably misses this real direct shot');
const access=mutation==='surrogate'?waypointLegAccess(e,money):fullGameLegAccess(e,money);
assert.equal(access.allowed,false,'MONEY–BOX must be rejected from the actual Game event');
assert.equal(access.legs[0].event.success,true);
// Separate oracle: exact observed two submissions, including the automatic stroke.
const roof=settings('roof'),rg=new Game(e,roof.start,roof.target,roof.threshold,roof),entry=rg.submit('tiles');
assert.equal(entry.waypoint_reached,true);assert.equal(entry.won,false);assert.equal(rg.current,'tiles');
const finish=rg.submit('pattern');assert.equal(finish.success,true);assert.equal(rg.won,true);
assert.equal(rg.state().attempts,3);assert.equal(rg.automatic_shots.length,1);assert.equal(rg.automatic_shots[0].word,'show');
assert.deepEqual(restoreGame(e,rg.state()).state(),rg.state(),'Historical/saved replay remains exact');
const oldRoof=evaluateHybridArrival(e,roof);assert.equal(oldRoof.allowed,true,'The old gate alone misses this follow-up failure');
const bounded=mutation==='omit-followup'?{allowed:oldRoof.allowed}:boundedOpeningChecks(e,roof,ideas.roof);
assert.equal(bounded.allowed,false,'ROOF–TILES–PATTERN must fail the bounded check');
const tiles=bounded.followups.find(f=>f.word==='tiles');assert.equal(tiles.event.success,true);assert.equal(tiles.won,true);assert.equal(tiles.strokes,3);
assert.equal(bounded.followups.filter(f=>f.word==='tiles').length,1);
// Passing controls include a direct arrival whose literal follow-up does not finish.
for(const tee of ['camp']){
 const s=settings(tee),before=JSON.stringify(s),g=new Game(e,s.start,s.target,s.threshold,s);
 const literal=g.submit(s.waypoint.word);assert.equal(literal.success,false);
 assert.equal(fullGameLegAccess(e,s).legs.length,2);
 assert.equal(fullGameLegAccess(e,s).legs[1].direct,false,'Passing control independently passes leg two');
 if(tee==='quit'){const control=new Game(e,s.start,s.target,s.threshold,s);assert.equal(control.submit('stop').waypoint_reached,true);control.submit(s.waypoint.word);assert.equal(control.won,false);}
 const receipt=checkAuthoringHole(e,s,ideas[tee],fixtureOptions);assert.equal(receipt.result.allowed,true,receipt.result.reasons.join('; '));assert.equal(receipt.result.editorialReviewRequired,true);
 // Independent complete-vocabulary oracle under the assigned saved rule.
 let maximum=null,arrivals=0;
 for(const word of e.words){
  if(isBlockedPlayWord(word))continue;
  const replay=new Game(e,s.start,s.target,s.threshold,receipt.result.settings);
  if(replay.sameWord(word,s.start))continue;
  const event=replay.submit(word);if(!event.waypoint_reached)continue;
  arrivals++;maximum=Math.max(maximum??-1,replay.e.cosine(event.scoring_word??word,s.target));
  assert.equal(replay.won,false,'Every direct arrival must preserve the independent completion guard');
 }
 assert.equal(arrivals,receipt.result.certificate.arrivals);assert.equal(maximum,receipt.result.certificate.maximum);
 const binding=authoringBinding(authoringSettings(s),ideas[tee],fixtureOptions);assert.equal(receiptIsCurrent(receipt,binding),true);
 assert.equal(checkAuthoringHole(e,s,ideas[tee],{...fixtureOptions,cached:receipt}),receipt);
 assert.equal(receiptIsCurrent({result:receipt.result},binding),false,'Unbound historical caches are invalid');
 assert.equal(receiptIsCurrent({...receipt,version:'full-game-authoring-v1'},binding),false,'Prior weakened-policy receipts are invalid');
 for(const edit of [b=>b.settings.launch_min+=.001,b=>b.settings.contact_adjustment.version='frequency-phrases-v2',b=>b.settings.short_leg_recovery.after=1,b=>b.bindings['static/engine.mjs']='changed',b=>b.bindings['static/arrival-pair-data.mjs']='changed',b=>b.bindings['static/contact-recognized-pairs.mjs']='changed',b=>b.designSha256='changed',b=>b.ideas.reverse(),b=>b.existingTriples.push('new|duplicate|triple')]){
  const changed=structuredClone(binding);edit(changed);assert.equal(receiptIsCurrent(receipt,changed),false);
 }
 const tampered=structuredClone(receipt);tampered.result.allowed=false;assert.equal(receiptIsCurrent(tampered,binding),false);
 assert.equal(JSON.stringify(s),before,'No settings mutation');
}
for(const tee of ['money','roof','quit'])assert.equal(checkAuthoringHole(e,settings(tee),ideas[tee],fixtureOptions).result.allowed,false);
assert.match(checkAuthoringHole(e,settings('camp'),ideas.camp).result.reasons.join(),/duplicate/);
const invalid=checkAuthoringHole(e,researchSettings('yes','pattern','show'),ideas.roof);assert.match(invalid.result.reasons.join(),/not allowed/);
assert.throws(()=>boundedOpeningChecks(e,roof,ideas.roof.slice(1)),/six distinct/);
const reused=boundedOpeningChecks(e,roof,['light',...ideas.roof.slice(0,5)]);assert.deepEqual(reused.shots[0],reused.watchShots[WATCH_WORDS.indexOf('light')]);
// The dedicated independent regression verifies SIGHT–TRUST–STAKE physics.
// Ensure the shared exhaustive path applies that rejection as well.
const sight=authoringSettings(researchSettings('sight','trust','stake'));
assert.equal(evaluateHybridArrival(e,sight,{accessCheck:fullGameLegAccess}).allowed,false);
// The previous repair explicitly expected this toy's second-leg veto to vanish.
// That expectation weakened policy; both historical and current screening reject.
const toyWords=['tee','bend','flag','landing'],toy={words:toyWords,index:new Map(toyWords.map((w,i)=>[w,i])),hub:()=>0,cosine(a,b){if(a===b)return 1;return ({'bend|flag':.3,'bend|landing':.3,'landing|tee':.3,'flag|landing':.05})[[a,b].sort().join('|')]??.01;}};
const toySettings=authoringSettings({...researchSettings('tee','bend','flag'),plural_rescue:false,family_rescue:false});
assert.equal(evaluateHybridArrival(toy,toySettings).allowed,false);
assert.equal(evaluateHybridArrival(toy,toySettings,{accessCheck:fullGameLegAccess}).allowed,false);
assert.equal(fullGameLegAccess(toy,toySettings).legs[1].direct,true);
console.log('Authoring checks passed: independent full Game oracles, both diagnosed defects, positive controls, exact saved replay, bounded probe reuse and stale-cache rejection.');
