// Golden evidence refreshed only for the explicit OFF removal; original fixtures remain archived.
import fs from 'node:fs';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {CombinedClevernessAnalyser} from '../static/combined-cleverness/index.mjs';
import {RELEASE as V9} from '../static/combined-cleverness/release-v9.mjs';
import {watchedOccurrences,WATCHED_WORDS} from '../static/combined-cleverness/generic-word-policy.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
const fixtures=JSON.parse(fs.readFileSync('reports/off-complete-removal-2026-12-29/fixtures/linguistic-cleverness-fixtures.json')),{e,config}=loadResearchModel(),fetcher=async u=>new Response(fs.readFileSync(fileURLToPath(u))),policy={version:'watched-generic-target-soft6-v1',generic_max:.08,target_soft_max:6};
const release={...V9,score_version:'linguistic-on-frozen-v9-test',report_version:'linguistic-on-frozen-v9-test',release_sha256:'linguistic-on-frozen-v9-test',pair_version:'unified-pairs-v5',linguistic_policy:policy};
const old=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher,release:V9}),next=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher,release}),outputs=new Map();
for(const f of fixtures){
 const saved=JSON.stringify(f.state),before=await old.analyse(f.state),after=await next.analyse(f.state),t=after.combined.linguistic_treatment;
 assert(Math.abs(before.unrounded_score-f.expected_v9)<1e-8,f.id+' frozen v9 replay');
 assert(Math.abs(after.unrounded_score-f.expected_linguistic_on_v9)<1e-8,f.id+' reviewed joint algorithm');
 assert.equal(JSON.stringify(f.state),saved);assert.equal(after.components.strategic_effectiveness,after.combined.native_components.strategic_effectiveness);
 assert(t.retained_learned_evidence);assert(t.generic.score_delta<=1e-9);assert(t.target.delta>=-1e-9&&t.target.delta<=6*after.band_free.applied_factor+1e-9);assert(after.unrounded_score<=after.band_free.maximum_for_legs+1e-9);
 assert.deepEqual(after.reproducibility.input.state,before.reproducibility.input.state);outputs.set(f.id,after);
}
assert.equal(outputs.get('N0795').combined.linguistic_treatment.generic.affected,false,'SMALL–SCALE is protected');
assert(outputs.get('N1065').combined.linguistic_treatment.generic.score_delta<0,'WHITE generic use is trimmed');
assert(outputs.get('N1039').combined.linguistic_treatment.generic.score_delta<0,'HAPPY generic use is trimmed');
assert(outputs.get('N1126').combined.linguistic_treatment.target.delta>0,'Recognised target can add context credit');
assert(outputs.get('N0567').unrounded_score>outputs.get('N0566').unrounded_score,'Reviewed SHORT route order');
assert(outputs.get('N1381').unrounded_score>outputs.get('N1354').unrounded_score,'Reviewed LONG–DISTANCE route order');
assert.equal(WATCHED_WORDS.length,28);
const repeated={route:['tee','small','landing','small','white'],waypoint:{word:'turn'},final_target:'white',history:[{word:'small'},{word:'landing',waypoint_reached:true},{word:'small'}],automatic_shots:[{word:'white'}]};
const p=watchedOccurrences(repeated,{identity:spellingIdentity,pairLookup:(a,b)=>a==='small'&&b==='turn'?{basic:true,grade:3}:null});
assert.deepEqual(p.occurrences.map(o=>[o.position,o.target,o.protected]),[[1,'turn',true],[3,'white',false]],'Separate occurrences and active target boundary');
assert(!p.occurrences.some(o=>o.word==='white'),'Automatic finishing word is not penalised');
const fresh=()=>new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher,release});
const target=fixtures.find(f=>f.id==='N1126'),generic=fixtures.find(f=>f.id==='N1065');
const concurrent=await Promise.all([fresh().analyse(target.state),fresh().analyse(generic.state)]);
assert(Math.abs(concurrent[0].unrounded_score-target.expected_linguistic_on_v9)<1e-8);assert(Math.abs(concurrent[1].unrounded_score-generic.expected_linguistic_on_v9)<1e-8,'Scoped scoring context cannot leak across analysers');
console.log('Linguistic Cleverness passed: frozen-v9 parity, reviewed whole-route orders, recognition protection, native strategy/rules, target cap, occurrence boundaries and concurrent isolation.');
