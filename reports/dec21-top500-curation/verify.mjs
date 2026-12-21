import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { dailyManifest as active } from '../../static/public-manifest.mjs';
import { dailyManifest as archive } from '../../static/daily-manifest.mjs';
import { spellingIdentity } from '../../static/spelling-equivalence.mjs';

const curation = JSON.parse(fs.readFileSync(new URL('curation.json', import.meta.url)));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const original = execFileSync('git', ['show', curation.base + ':static/public-manifest.mjs'], { maxBuffer: 16 * 1024 * 1024 });
assert.equal(sha(original), curation.baseManifestSha256);
const previous = JSON.parse(original.toString().match(/export const dailyManifest=(.*);/s)[1]);
const old = new Map(previous.holes.map(hole => [hole.id, hole]));
const ids = active.holes.map(hole => hole.id);
assert.equal(archive.holes.length, curation.archiveCount);
assert.equal(new Set(ids).size, curation.activeCount);
assert.equal(ids.length, curation.activeCount);
assert.deepEqual(ids, curation.newIds);
assert.deepEqual(ids.slice(0, 10), curation.preservedOpening);
assert.equal(active.entryHoleId, previous.entryHoleId);
assert.deepEqual(active.holes, ids.map(id => old.get(id)));
const promoted = new Set(curation.promotions.map(row => row.id));
const withdrawn = new Set(curation.withdrawals.map(row => row.id));
assert.equal(promoted.size, 28);
assert.equal(withdrawn.size, 17);
assert.deepEqual(ids.filter(id => !promoted.has(id)), previous.holes.map(h => h.id).filter(id => !promoted.has(id) && !withdrawn.has(id)));
for (const row of curation.promotions) {
  assert.equal(previous.holes[row.previousNumber - 1].id, row.id);
  assert.equal(ids[row.number - 1], row.id);
  assert(row.number <= 500);
}
for (const row of curation.withdrawals) {
  assert(!ids.includes(row.id));
  assert.deepEqual(archive.holes.find(hole => hole.id === row.id), old.get(row.id));
}
const [exception] = curation.promotions.filter(row => row.explicitKeep);
assert.deepEqual([exception.previousNumber, exception.enjoyment, exception.easy], [785, null, true]);
const labels = active.holes.map(({settings}) => [settings.start, settings.waypoint.word, settings.target].map(spellingIdentity));
for (const [i, words] of labels.entries()) {
  assert(!labels.slice(i + 1, i + curation.repeatWindow + 1).some(row => row.some(word => words.includes(word))),
    'Nearby repeated endpoint at #' + (i + 1));
}
assert.equal(sha(fs.readFileSync('static/daily-manifest.mjs')), curation.archiveSha256);
assert.equal(sha(fs.readFileSync('static/hybrid-arrival-catalogue.mjs')), curation.certificatesSha256);
assert.equal(sha(fs.readFileSync('LEVEL_DESIGN.md')), curation.designSha256);
console.log('Verified 28 promotions, 17 public withdrawals, the original first ten, and exact archive and certificates.');
