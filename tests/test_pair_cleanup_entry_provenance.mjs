/** Data-only non-monotonic entry consequence: losing direct access can earn existing setup reward. */
import assert from'node:assert/strict';
import{Game}from'../static/engine.mjs';import{loadResearchModel,researchSettings}from'../scripts/cleverness-research-utils.mjs';
import{pairHybridSettings}from'../static/hybrid-arrival-policy.mjs';import{newContactRule}from'../static/contact-adjustments.mjs';
import{newDoglegEntry}from'../static/dogleg-entry.mjs';import{newArrivalRule}from'../static/arrival-pairs.mjs';
import oldEntry from'../static/dogleg-entry-data-v8.mjs';import{V9_UNIFIED_PAIR_ID}from'../static/unified-pairs.mjs';
const{e}=loadResearchModel(),base={...pairHybridSettings(researchSettings('broker','thrust','mean')),dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4,after:0},dogleg_entry:newDoglegEntry(0),contact_adjustment:newContactRule(0,null,'frequency-phrases-v17'),pair_arrival:newArrivalRule(0),spelling_equivalence:'uk-us-v1'};
const run=old=>{const s=structuredClone(base);if(old){s.contact_adjustment=newContactRule(0,null,'frequency-phrases-v15');s.pair_arrival={version:'graded-recognised-arrival-v10',data:V9_UNIFIED_PAIR_ID,allowance:.025,after:0};s.dogleg_entry={version:'setup-earned-entry-v8',data:oldEntry.id,after:0};}const g=new Game(e,s.start,s.target,s.threshold,s);assert(g.submit('deal').success);return{g,event:g.submit('push')};};
const before=run(true),after=run(false);assert.equal(before.event.launch,after.event.launch);assert.equal(before.event.destination,after.event.destination);
assert.equal(before.event.dogleg_entry_finish.direct_equivalent,true);assert.equal(before.event.dogleg_entry_finish.threshold,.4);assert.equal(before.g.won,false);
assert.equal(after.event.dogleg_entry_finish.direct_equivalent,false);assert.equal(after.event.dogleg_entry_finish.threshold,.34);assert.equal(after.event.dogleg_entry_finish.existing_threshold,.4);assert.equal(after.g.won,true);assert.equal(after.g.state().attempts,3);
console.log('Hole #140: PUSH–THRUST removal changes direct-access proof; unchanged setup-earned .34 policy yields BROKER→DEAL→PUSH→MEAN in three strokes.');
