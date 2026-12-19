import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createBrowserClient,restoreGame} from '../static/engine.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
import {CombinedClevernessAnalyser,RELEASE} from '../static/combined-cleverness/index.mjs';
import {applyRemovableCeiling} from '../static/combined-cleverness/removable-ceiling.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';

const {e,config}=loadResearchModel();
const fetcher=async url=>new Response(fs.readFileSync(fileURLToPath(url)));
globalThis.fetch=fetcher;
const client=await createBrowserClient({progressive:false});
const hole=dailyManifest.holes.find(h=>h.settings.start==='steam'&&h.settings.waypoint.word==='wax'&&h.settings.target==='sweet');
await client.request('new',{...hole.settings,validate_waypoint:false,challenge:{id:hole.id,version:'stroke-play-v1',unlimited:true,par:5,attempt:1}});
let state;
for(const word of ['heat','melt','chocolate'])state=(await client.request('submit',{word})).state;
assert(state.won);
const analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher});
const offline=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher,release:{...RELEASE,report_version:'offline-removable-ceiling-90',release_sha256:'offline-removable-ceiling-90',removable_ceiling:90}});
const saved=structuredClone(state),before=await analyser.analyse(state),after=await offline.analyse(state);
assert.equal(before.score,100);
assert.equal(after.score,90);
assert.equal(after.primary_score,90);
assert.equal(after.band_free.unrounded_score,90);
assert.deepEqual(after.combined.removable_ceiling.shorter,{route:['steam','heat','chocolate','sweet'],strokes:3,landing:'chocolate',score:97});
assert.deepEqual(state,saved);
assert.deepEqual(after.reproducibility.input.state,before.reproducibility.input.state);

const below={...before,score:80,unrounded_score:80.2};
const verifiedShorter=async s=>({route:s.route,strokes:s.attempts,landing:'chocolate',score:82});
assert.strictEqual(await applyRemovableCeiling(below,state,e,90,verifiedShorter),below);
const relative=await applyRemovableCeiling(before,state,e,90,verifiedShorter);
assert.equal(relative.score,81);
assert.equal(relative.combined.removable_ceiling.shorter.score,82);
const zero=await applyRemovableCeiling(before,state,e,90,async s=>({...await verifiedShorter(s),score:0}));
assert.equal(zero.score,0);
const close={...before,score:81,unrounded_score:81.2};
assert.strictEqual(await applyRemovableCeiling(close,state,e,90,verifiedShorter),close,'Keep the underlying score when it already displays at least a point lower');

const shortState=restoreGame(e,{...state,history:state.history.filter(shot=>shot.word!=='melt')}).state();
const shortBefore=await analyser.analyse(shortState),shortAfter=await offline.analyse(shortState);
assert.equal(shortBefore.score,97);
assert.equal(shortAfter.unrounded_score,shortBefore.unrounded_score);
assert.equal(shortAfter.combined.removable_ceiling,undefined);
await client.request('new',{...hole.settings,validate_waypoint:false,challenge:{id:hole.id,version:'stroke-play-v1',unlimited:true,par:5,attempt:1}});
let nested;
for(const word of ['heat','warm','melt','chocolate'])nested=(await client.request('submit',{word})).state;
assert(nested.won);
const alternate=restoreGame(e,{...nested,history:nested.history.filter(shot=>shot.word!=='melt')}).state();
const [nestedBefore,warmBefore,warmAfter,nestedAfter]=await Promise.all([
 analyser.analyse(nested),analyser.analyse(alternate),offline.analyse(alternate),offline.analyse(nested),
]);
assert(warmAfter.score<=Math.min(90,shortAfter.score-1));
assert(nestedAfter.score<=Math.min(90,after.score-1,warmAfter.score-1,shortAfter.score-1));
const fixtureScore=async current=>{
 const base=current.route.join(' ')==='steam heat chocolate sweet'?83:99;
 const report={route:current.route,strokes:current.attempts,landing:current.history.find(h=>h.waypoint_reached)?.word,
  score:base,unrounded_score:base,primary_score:base,combined:{},band_free:{formula:''}};
 return applyRemovableCeiling(report,current,e,90,fixtureScore);
};
assert.equal((await fixtureScore(shortState)).score,83);
assert.equal((await fixtureScore(state)).score,82);
assert.equal((await fixtureScore(alternate)).score,82);
assert.equal((await fixtureScore(nested)).score,81,'Two legal, nested deletion steps preserve two visible points');
assert(nestedAfter.unrounded_score<=nestedBefore.unrounded_score);
assert(warmAfter.unrounded_score<=warmBefore.unrounded_score);
console.log('Absolute 90 and the shorter-route margin verified, including exact saved rules, existing lower scores and the zero floor.');
