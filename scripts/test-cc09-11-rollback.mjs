/** Test v11 defaults using the updated runtime's versioned readers. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';

const directory = 'reports/cc09-cc11-live-pairs-2026-12-18';
const rollback = process.argv.includes('--rollback');
if (rollback) {
  const target = new URL('../static/combined-cleverness/release.mjs', import.meta.url).pathname;
  const source = fs.readFileSync(new URL('../static/combined-cleverness/release-v11.mjs', import.meta.url), 'utf8');
  registerHooks({
    load(url, context, nextLoad) {
      if (new URL(url).pathname === target) return {format: 'module', source, shortCircuit: true};
      return nextLoad(url, context);
    },
  });
}

const {RELEASE} = await import('../static/combined-cleverness/release.mjs');
const {createBrowserClient, restoreGame} = await import('../static/engine.mjs');
const {dailyManifest} = await import('../static/public-manifest.mjs');
const {loadResearchModel} = await import('./cleverness-research-utils.mjs');
const {e} = loadResearchModel();
const old = JSON.parse(fs.readFileSync(directory+'/v11-browser-fixture.json'));
const hole = dailyManifest.holes.find(hole => hole.id === old.id);
globalThis.fetch = async url => new Response(fs.readFileSync(new URL(url)));
globalThis.caches = undefined;
const client = await createBrowserClient({progressive:false});

for (const state of [old.partial, old.state]) {
  assert.deepEqual(restoreGame(e,state).state(),state);
}
await client.request('new',{
  ...hole.settings,
  validate_waypoint:false,
  challenge:{id:hole.id,version:'stroke-play-v1',unlimited:true,par:5,attempt:1},
});
const partial = (await client.request('submit',{word:'plant'})).state;
const completed = (await client.request('submit',{word:'home'})).state;
assert(completed.won);
assert.equal(partial.contact_adjustment.version,rollback?'frequency-phrases-v10':'frequency-phrases-v11');
assert.equal(RELEASE.score_version,rollback?'combined-swow-monotone-target-norm-v11':'combined-swow-monotone-target-norm-v12');

if (!rollback) {
  fs.writeFileSync(directory+'/v12-saved-fixtures.json',JSON.stringify({partial,completed},null,2)+'\n');
  console.log('New v12 routes created, and both v11 fixtures restore exactly.');
} else {
  const newer = JSON.parse(fs.readFileSync(directory+'/v12-saved-fixtures.json'));
  for (const state of Object.values(newer)) assert.deepEqual(restoreGame(e,state).state(),state);
  await client.request('restore',{state:newer.partial});
  const continued = (await client.request('submit',{word:'home'})).state;
  assert(continued.won);
  assert.deepEqual(continued.history[0],newer.partial.history[0]);
  for (const rule of ['contact_adjustment','pair_arrival','dogleg_entry','breadth_eligibility']) {
    assert.deepEqual(continued[rule],newer.partial[rule]);
  }
  console.log('Rollback defaults are v11. Saved v11 and v12 routes restore and newer rules survive continuation.');
}
