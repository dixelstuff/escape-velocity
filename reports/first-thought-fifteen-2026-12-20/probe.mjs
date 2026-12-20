import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {dailyManifest} from '../../static/daily-manifest.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {editorialEvidence,freezeEditorialPlan} from '../../scripts/authoring-editorial-review.mjs';
import {exactCheck} from './exact.mjs';
import {contextSettings,standing,probeBranches,compact} from './context.mjs';
import {boundedChecks,holeWords,tripleKey,read} from './screen.mjs';

const path = name => new URL(name,import.meta.url);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const write = (name,value) => fs.writeFileSync(path(name),JSON.stringify(value)+'\n',{flag:'wx'});
const stage = process.argv[2];
assert(/^\d+$/.test(stage));
const {nominations} = read('nominations.json');
const {guesses,sourceSha256} = read('standalone.json');
assert.equal(sourceSha256,sha(fs.readFileSync(path('dogleg-guesses.txt'))));
const planFile = fs.readFileSync(path('visible-plans-'+stage+'.txt'));
const plans = planFile.toString().trim().split('\n').map(line => {
  const [index,first,reading,onwardReading,options] = line.split('|');
  const [number,words] = nominations[Number(index)-1];
  assert.equal(number,Number(index));
  const [tee,onward] = first.split('/');
  const alternatives = options ? options.split(';').map(branch => branch.split('/')) : [];
  return {number,plan:freezeEditorialPlan({words,standalone:guesses[words[1]],firstThought:{tee,onward,reading,onwardReading},alternatives})};
});
assert.equal(plans.length,new Set(plans.map(row => row.number)).size);
const freezeName = 'frozen-plans-'+stage+'.json';
const freeze = {planSourceSha256:sha(planFile),standaloneSourceSha256:sourceSha256,plans};
if (fs.existsSync(path(freezeName))) assert.deepEqual(read(freezeName),freeze,'Previously frozen probes changed');
else write(freezeName,freeze);

const {associations} = read('pool.json');
const existing = dailyManifest.holes.map(h => tripleKey(holeWords(h)));
const known = new Set(existing);
const {e} = loadResearchModel();
const rows = [];
for(const {number,plan} of plans){
  const [tee,dogleg] = plan.words, {ideas} = associations[tee], {synonyms} = associations[dogleg];
  let reasons = [];
  let geometry, branches, editorial, mechanical;
  try {
    if(known.has(tripleKey(plan.words))) reasons.push('Existing triple');
    if(!reasons.length){
      const preliminary = contextSettings(plan.words);
      const bounds = boundedChecks(e,preliminary,ideas,synonyms);
      reasons = bounds.reasons;
      if(!reasons.length){
        geometry = standing(e,dogleg,plan.standalone.map(g => g.word));
        branches = probeBranches(e,preliminary,plan.branches);
        if(!geometry.some(g => ['inside','near'].includes(g.placement))) reasons.push('Standalone guesses give little direction');
        if(!branches.some(b => b.reached)) reasons.push('No contextual arrival in two');
        if(!branches.some(b => b.onwardAdvanced)) reasons.push('No useful onward evidence from any contextual landing');
      }
    }
    if(!reasons.length){
      const result = exactCheck(e,researchSettings(...plan.words),associations,existing);
      reasons = result.reasons;
      if(result.allowed){
        branches = probeBranches(e,result.live.settings,plan.branches);
        const colours = result.live.opening.colours;
        editorial = editorialEvidence(plan,{geometry,branches,colours});
        mechanical = {binding:result.receipt.bindingHash,threshold:result.receipt.result.certificate.threshold,
          nativeDirectReplays:result.live.replay,colourArrivals:colours.arrivalWords,
          watchedArrivals:result.live.opening.watchShots.filter(r => r.event?.waypoint_reached).map(r => r.word),
          forwardOpenings:result.live.opening.shots.filter(r => r.event?.success && r.event.destination > r.event.leg_baseline)
            .map(r => [r.word,r.event.destination-r.event.leg_baseline])};
      }
    }
  }catch(error){
    if(!error.message.includes('synonym')) throw error;
    reasons.push(error.message);
  }
  rows.push({number,words:plan.words,reasons,geometry,branches,editorial,mechanical});
  if(editorial){
    console.log(number,plan.words.join(' '), '|', geometry.filter(g => g.placement!=='outside').map(g => g.word+':'+g.placement).join(' '),
      '|', compact(branches), '|', 'colour:'+mechanical.colourArrivals.join(','),
      'watch:'+mechanical.watchedArrivals.join(','), 'open:'+mechanical.forwardOpenings.map(r => r[0]).join(','));
  }
}
write('probes-'+stage+'.json',{frozenSha256:sha(fs.readFileSync(path('frozen-plans-'+stage+'.json'))),rows});
console.log('Frozen',plans.length,'editorial candidates',rows.filter(r => r.editorial).length);
