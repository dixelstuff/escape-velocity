import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {prepareAuthoringPool} from '/private/tmp/wg-dec24-top500-thirty/scripts/authoring-pool.mjs';
import {dailyManifest as archive} from '/private/tmp/wg-dec24-top500-thirty/static/daily-manifest.mjs';
const W='/Users/andrew/Documents/Codex/escape velocity',R=W+'/reports/authoring-reset-2026-12-25';
const read=p=>JSON.parse(fs.readFileSync(p)),write=(name,d)=>fs.writeFileSync(R+'/'+name,JSON.stringify(d,null,2)+'\n');
const before=read(R+'/word-pool.before.json'),bank=read(W+'/authoring/word-pool.json');
const common={designPath:W+'/LEVEL_DESIGN.md',feedbackPath:W+'/reports/hole-enjoyment/current-catalogue.json'};
const originalFeedback=prepareAuthoringPool(archive.holes,{...common,bankPath:R+'/word-pool.before.json',feedbackPath:W+'/reports/dec25-play-assessment/catalogue-before.json'});
const refreshedFeedback=prepareAuthoringPool(archive.holes,{...common,bankPath:R+'/word-pool.before.json'});
const current=prepareAuthoringPool(archive.holes,{...common,bankPath:W+'/authoring/word-pool.json'});
assert.equal(archive.holes.length,2226);assert.equal(current.pool.length,1035);
assert.deepEqual(bank.pool,before.pool);assert.deepEqual(bank.reserve,before.reserve);assert.deepEqual(bank.sampling,before.sampling);
for(const w of ['pluck','elbow','light','long','size'])assert(!current.pool.includes(w));
for(const w of ['prime','yield','tend'])assert.equal(bank.words[w].nominationMultiplier,0.25);
for(const [word,multiplier] of [['trickle',0.5],['paper',0.75]]){
 assert.equal(bank.words[word].status,'active');assert.equal(current.nominationEvidence[word].preferenceMultiplier,multiplier);
 assert.equal(current.weights[word],refreshedFeedback.weights[word]*multiplier);
}
for(const word of current.pool){assert(current.weights[word]>0);assert.deepEqual(bank.words[word].ideas,before.words[word].ideas);assert.deepEqual(bank.words[word].synonyms,before.words[word].synonyms);}
for(const [word,record] of Object.entries(before.words))if(!['trickle','paper','beam','sight'].includes(word))assert.deepEqual(bank.words[word],record);
const oldBrief=fs.readFileSync(R+'/LEVEL_DESIGN.before.md','utf8'),brief=fs.readFileSync(W+'/LEVEL_DESIGN.md','utf8');
assert.equal(oldBrief.slice(oldBrief.indexOf('### Fixed opening evidence')),brief.slice(brief.indexOf('### Fixed opening evidence')));
assert.equal(oldBrief.slice(oldBrief.indexOf('## Mandatory authoring checks'),oldBrief.indexOf('### Dogleg-first and in context')),brief.slice(brief.indexOf('## Mandatory authoring checks'),brief.indexOf('### Dogleg-first and in context')));
assert(brief.includes('distant but flexible everyday words'));assert(brief.includes('Three is a cap, not a target'));assert(brief.includes('Check every planned second shot from the tee'));
const rows=current.pool.map(word=>({word,previousWeight:originalFeedback.weights[word],afterLatestFeedback:refreshedFeedback.weights[word],currentWeight:current.weights[word],evidence:current.nominationEvidence[word],uses:current.endpointUses[word]}));
write('prepared-pool.json',current);
write('weight-changes.json',{scope:'Current full archive held fixed; owner-rating refresh separated from two preference changes.',sourceFeedback:current.feedback,changed:rows.filter(r=>r.previousWeight!==r.currentWeight)});
write('verification.json',{currentArchive:2226,activePool:1035,activeAndReserveMembershipUnchanged:true,fixedWordIdeasUnchanged:true,samplingFormulaUnchanged:true,priorExclusionsAndSparseWeightsPreserved:true,mechanicalGateTailByteIdentical:true,editorialBranchCap:3,secondShotTeeComparisonRetained:true,briefWordsBefore:oldBrief.trim().split(/\s+/).length,briefWordsAfter:brief.trim().split(/\s+/).length,feedbackWeightsChanged:rows.filter(r=>r.previousWeight!==r.afterLatestFeedback).length,manualPreferenceChanges:{trickle:0.5,paper:0.75},feedbackSha256:current.feedback.catalogueSha256,briefSha256:current.designSha256,bankSha256:current.bankSha256,newHolesOrAppChanges:false});
console.log(JSON.stringify({pool:current.pool.length,archive:archive.holes.length,feedbackWordsChanged:rows.filter(r=>r.previousWeight!==r.afterLatestFeedback).length,manualPreferences:['trickle','paper'],mechanicalGates:'unchanged'}));
for(const word of ['trickle','paper','beam','sight']){const r=rows.find(r=>r.word===word);console.log(JSON.stringify(r));}
