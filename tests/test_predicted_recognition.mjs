import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createBrowserClient,Game} from '../static/engine.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
import {CombinedClevernessAnalyser,RELEASE} from '../static/combined-cleverness/index.mjs';
import {RECOGNITION_PREDICTIONS} from '../static/combined-cleverness/recognition/binding.mjs';
import {recognitionScoring} from '../static/combined-cleverness/recognition/scoring.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';

const opts={index:new Map(),pairVersion:RELEASE.pair_version,predictedShare:.5,variantShare:.25};
const base={'bird|baby':{grade:2,weight:.1},'extra|flag':{grade:4,weight:0}};
const rows={
 'bird|baby':{grade:2,predictedSupport:.9,measuredSupport:.2,editorialFlag:false},
 'extra|flag':{grade:5,predictedSupport:.9,measuredSupport:null,editorialFlag:true},
 'exact|term':{grade:4,predictedSupport:.9,measuredSupport:.4,editorialFlag:false},
 'first|name':{grade:4,predictedSupport:.9,measuredSupport:null,editorialFlag:true},
 'slow|words':{grade:4,predictedSupport:.9,measuredSupport:null,editorialFlag:false,variantEvidence:{pairKey:'slow|word',sourceId:'test-survey',measuredSupport:.8}},
 'call|mating':{grade:5,predictedSupport:.8,measuredSupport:null,editorialFlag:false},
 'live|mismatch':{grade:2,predictedSupport:.8,measuredSupport:null,editorialFlag:false},
};
const {expressions,overrides}=recognitionScoring({...opts,base,catalogue:{lookup:(a,b)=>rows[[a,b].join('|')]},
 approvedGrades:{'exact|term':4,'first|name':4,'slow|words':4,'call|mating':5,'live|mismatch':4}});
assert.equal(expressions['bird|baby'],base['bird|baby']);
assert.equal(expressions['extra|flag'],base['extra|flag']);
assert.equal(expressions['first|name'],undefined);
assert.equal(expressions['live|mismatch'],undefined);
assert.equal(expressions['exact|term'].weight,.2);
assert.equal(overrides.get('exact|term').source,'measured');
assert.equal(expressions['slow|words'].weight,.1);
assert.equal(overrides.get('slow|words').source,'verified-variant');
assert.equal(expressions['call|mating'].weight,.4);
assert.equal(overrides.get('call|mating').source,'predicted');

const {e,config}=loadResearchModel(),requested=[];
const fetcher=async url=>{requested.push(String(url));return new Response(fs.readFileSync(fileURLToPath(url)));};
globalThis.fetch=fetcher;
const client=await createBrowserClient({progressive:false});
const hole=dailyManifest.holes.find(x=>x.settings.start==='flight'&&x.settings.waypoint.word==='roll'&&x.settings.target==='bird');
const settings={...hole.settings,validate_waypoint:false,challenge:{id:hole.id,version:'stroke-play-v1',unlimited:true,par:5,attempt:1}};
const fresh=(await client.request('new',settings)).state;
// These fixed recognition coefficients are calibrated against the pre-flag
// saved mechanics. Fresh-browser flag adoption has separate live-rule tests.
const fixture=new Game(e,fresh.start,fresh.final_target,fresh.final_threshold,{...fresh,flag_finish_hold:null});
fixture.submit('call');fixture.submit('mating');const state=fixture.state();
assert(state.won);
const options={modelSha:config.vector_sha256,fetcher};
const make=(tag,predictedShare,approvedGrades)=>new CombinedClevernessAnalyser(e,{...options,release:{...RELEASE,
 report_version:tag,release_sha256:tag,removable_ceiling:90,
 recognition_experiment:{binding:RECOGNITION_PREDICTIONS,approvedGrades,predictedShare,variantShare:.5},
}});
const gradeOnly=make('offline-grade',0,{'call|mating':5});
const approved=new CombinedClevernessAnalyser(e,options);
const publishedOnly=make('offline-live-scope',1,{});
const snapshot=structuredClone(state);
await approved.warm(state);
assert(!requested.some(path=>path.includes('/recognition/predictions-')));
const before=await gradeOnly.analyse(state),after=await approved.analyse(state),published=await publishedOnly.analyse(state);
assert(Math.abs(before.unrounded_score-76.3584865852493)<1e-8);
assert(Math.abs(after.unrounded_score-84.8903252612928)<1e-8);
assert.equal(published.unrounded_score,before.unrounded_score);
assert.deepEqual(after.reproducibility.input.state,before.reproducibility.input.state);
assert.deepEqual(state,snapshot);
assert.equal(after.combined.recognition_experiment.find(row=>row.pair==='call|mating').weight,.3667685);
assert(!after.combined.recognition_experiment.some(row=>'known' in row||'total' in row));
const combined=await approved.resources();
assert.equal(combined.expressions['fill|glass'].grade,2);
assert.equal(combined.expressions['fill|glass'].weight,.125*.5*.848306);
assert.equal(combined.expressions['delay|fill'].grade,1);
assert.equal(combined.expressions['delay|fill'].weight,0);
assert.equal(combined.recognitionOverrides.get('delay|fill').source,'approved-grade');
assert.equal(combined.recognitionOverrides.get('back|channel').source,'measured');
assert.equal(combined.recognitionOverrides.get('woman|wonder').source,'predicted');
if (RELEASE.score_version === 'combined-swow-monotone-target-norm-v17') {
  assert.equal(combined.expressions['dog|leg'].grade,5);
  assert.equal(combined.expressions['dog|leg'].weight,.5*.70164);
  assert.equal(combined.expressions['break|glass'].grade,3);
  assert.equal(combined.expressions['artificial|bot'].weight,0);
  assert.equal(combined.expressions['accelerate|off'].weight,0);
  assert.equal(combined.expressions['apple|cart'],undefined);
}

const n=requested.filter(path=>path.includes('/recognition/predictions-')).length;
assert(n>=1);assert.strictEqual(await approved.analyse(state),after);
assert.equal(requested.filter(path=>path.includes('/recognition/predictions-')).length,n);
console.log('Prediction evidence: measured precedence, verified variants, editorial and grade gates, approved offline scope, lazy assets, and unchanged saved mechanics passed.');
