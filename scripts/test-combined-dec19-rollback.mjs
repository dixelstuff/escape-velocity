import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';

const path = 'reports/combined-swow-outgoing-release-2026-12-19/';
const rollback = process.argv.includes('--rollback');
if (rollback) {
  const target = new URL('../static/combined-cleverness/release.mjs', import.meta.url).pathname;
  const source = fs.readFileSync(new URL('../static/combined-cleverness/release-v12.mjs', import.meta.url), 'utf8');
  registerHooks({
    load(url, context, nextLoad) {
      if (new URL(url).pathname === target) return {format:'module', source, shortCircuit:true};
      return nextLoad(url, context);
    },
  });
}
const {createBrowserClient,restoreGame} = await import('../static/engine.mjs');
const {CombinedClevernessAnalyser,RELEASE} = await import('../static/combined-cleverness/index.mjs');
const {dailyManifest} = await import('../static/public-manifest.mjs');
const {loadResearchModel} = await import('./cleverness-research-utils.mjs');
const {e,config} = loadResearchModel();
const old=JSON.parse(fs.readFileSync(path+'v12-white-fixture.json'));
const scorerFixture=JSON.parse(fs.readFileSync('tests/combined-cleverness-fixtures.json'))[0];
const hole=dailyManifest.holes[704];
globalThis.fetch=async url=>new Response(fs.readFileSync(new URL(url)));
globalThis.caches=undefined;
const client=await createBrowserClient({progressive:false});
assert.deepEqual(restoreGame(e,old.state).state(),old.state);
await client.request('new',{
  ...hole.settings,
  validate_waypoint:false,
  challenge:{id:hole.id,version:'stroke-play-v1',unlimited:true,par:5,attempt:1},
});
const partial=(await client.request('submit',{word:'writing'})).state;
const white=(await client.request('submit',{word:'white'})).state;
assert.equal(white.won,rollback);
assert.equal(partial.contact_adjustment.version,rollback?'frequency-phrases-v11':'frequency-phrases-v12');
const score=await new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:globalThis.fetch}).analyse(scorerFixture.state);
assert.equal(RELEASE.score_version,rollback?'combined-swow-monotone-target-norm-v12':'combined-swow-monotone-target-norm-v13');
assert(Math.abs(score.unrounded_score-(rollback?scorerFixture.expected_v12_score:scorerFixture.expected_score))<1e-8);
if (!rollback) {
  client.retryNow(white,1,2);
  const paper=(await client.request('submit',{word:'paper'})).state;
  assert(paper.won);
  fs.writeFileSync(path+'v13-saved-fixtures.json',JSON.stringify({partial,white,paper},null,2)+'\n');
  console.log('Combined defaults produced the v13 miss, replacement finish and 50% singleton score.');
} else {
  const newer=JSON.parse(fs.readFileSync(path+'v13-saved-fixtures.json'));
  for (const state of Object.values(newer)) assert.deepEqual(restoreGame(e,state).state(),state);
  await client.request('restore',{state:newer.partial});
  const resumed=(await client.request('submit',{word:'white'})).state;
  assert.equal(resumed.won,false);
  assert.deepEqual(resumed.contact_adjustment,newer.partial.contact_adjustment);
  client.retryNow(resumed,1,2);
  const paper=(await client.request('submit',{word:'paper'})).state;
  assert(paper.won);
  assert.deepEqual(paper.route,newer.paper.route);
  console.log('Rollback restored v12 defaults and scoring, and preserved v13 saved routes and continuation.');
}
