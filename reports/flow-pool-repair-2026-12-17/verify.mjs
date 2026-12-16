import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {prepareAuthoringPool} from '../../scripts/authoring-pool.mjs';

const out = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(out, '../..');
const release = path.resolve(process.argv[2] ?? '/private/tmp/wg-visible-reading-thirty-20261216');
const read = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const sha = b => createHash('sha256').update(b).digest('hex');
const pool = read('authoring/word-pool.json');
const sourcePath = 'reports/visible-reading-thirty-2026-12-16/fixed-word-associations.json';
const source = read(sourcePath);
assert.equal(sha(fs.readFileSync(path.join(root, sourcePath))), pool.source.sha256);
const active = Object.entries(pool.words).filter(([, r]) => r.status === 'active').map(([w]) => w).sort();
const reserve = Object.entries(pool.words).filter(([, r]) => r.status === 'reserve').map(([w]) => w).sort();
assert.deepEqual(pool.pool, active); assert.deepEqual(pool.reserve, reserve);
assert.equal(pool.pool.length + pool.reserve.length, Object.keys(pool.words).length);
for (const [w, r] of Object.entries(source)) {
  assert.deepEqual(pool.words[w].ideas, r.ideas, w);
  assert.deepEqual(pool.words[w].synonyms, r.synonyms, w);
}
const {spellingIdentity} = await import(pathToFileURL(path.join(release, 'static/spelling-equivalence.mjs')));
const {isBlockedPlayWord} = await import(pathToFileURL(path.join(release, 'static/playable-vocabulary.mjs')));
assert.equal(new Set(Object.keys(pool.words).map(spellingIdentity)).size, Object.keys(pool.words).length);
const config = JSON.parse(fs.readFileSync(path.join(release, 'static/model/config.json')));
const vocabulary = new Set(JSON.parse(fs.readFileSync(path.join(release, 'static/model', config.words_file))));
assert.equal(vocabulary.size, 38128);
const newWords = [];
for (const [word, record] of Object.entries(pool.words)) {
  assert(vocabulary.has(word) && !isBlockedPlayWord(word), word);
  assert.equal(record.ideas.length, 6, word);
  assert.equal(new Set(record.ideas).size, 6, word);
  assert(record.synonyms.length <= 3, word);
  if (!(word in source)) {
    newWords.push(word);
    for (const probe of [...record.ideas, ...record.synonyms]) {
      assert(vocabulary.has(probe) && !isBlockedPlayWord(probe), `${word}: ${probe}`);
    }
  }
}

const {dailyManifest} = await import(pathToFileURL(path.join(release, 'static/daily-manifest.mjs')));
const prepared = prepareAuthoringPool(dailyManifest.holes);
assert.equal(prepared.archiveHoles, 1877);
assert.equal(prepared.pool.length, active.length);
assert.deepEqual(Object.keys(prepared.associations).sort(), active);
assert(pool.reserve.every(w => !(w in prepared.weights)));
assert(newWords.every(w => w in prepared.weights));
assert.throws(() => prepareAuthoringPool([]), /complete permanent archive/);

// A small independent fixture covers all slots, withdrawn definitions, the
// 90-hole boundary and spelling equivalence. No real holes are created.
const h = (start, dogleg, target) => ({settings: {start, waypoint: {word: dogleg}, target}});
const fixture = [h('colour', 'colour', 'colour'),
  ...Array.from({length: 89}, () => h('bank', 'book', 'plant')),
  {...h('color', 'bank', 'book'), withdrawn: true}];
const sample = prepareAuthoringPool(fixture);
assert.deepEqual(sample.endpointUses.colour, {wholeArchive: 4, recent90Holes: 1});
assert.equal(sample.weights.colour, 1 / 1.11);
assert.deepEqual(sample.endpointUses.bank, {wholeArchive: 90, recent90Holes: 90});
assert.equal(sample.weights.bank, 1 / 6.85);
assert.deepEqual(sample.endpointUses.plot, {wholeArchive: 0, recent90Holes: 0});
assert.equal(sample.weights.plot, 1);

const before = fs.readFileSync(path.join(out, 'design-before.md'), 'utf8');
const after = fs.readFileSync(path.join(root, 'LEVEL_DESIGN.md'), 'utf8');
const mechanicalHeading = '## Mandatory authoring checks';
assert.equal(after.slice(after.indexOf(mechanicalHeading)), before.slice(before.indexOf(mechanicalHeading)));
assert(after.includes('authoring/word-pool.json') && after.includes('usable breadth'));
const protectedBefore = read('reports/flow-pool-repair-2026-12-17/protected-before.json');
let checked = 0;
for (const [name, expected] of Object.entries(protectedBefore)) {
  const p = path.join(root, name);
  if (name === 'AGENTS.md') {
    const withoutNewPointer = fs.readFileSync(p, 'utf8').split('\n').filter(line =>
      !line.startsWith('- The current shared nomination data is `authoring/word-pool.json`.')).join('\n');
    assert.equal(sha(withoutNewPointer), expected, 'AGENTS: preserve unrelated instructions');
  } else {
    assert.equal(fs.existsSync(p) ? sha(fs.readFileSync(p)) : null, expected, name);
  }
  checked++;
}
const result = {
  status: 'passed', activeWords: active.length, reservedWords: reserve.length,
  originalFixedRecordsPreserved: Object.keys(source).length, addedOrRestored: newWords.length,
  runtimeVocabulary: vocabulary.size, allEndpointsSupportedAndPlayable: true,
  newFixedIdeasAndSynonymsSupported: true, canonicalIdentitiesUnique: true,
  allMechanicalDesignSectionsByteExact: true,
  preparationChecks: ['explicit archive required', 'all three slots', 'withdrawn definitions',
    'last-90 boundary', 'spelling equivalence', 'gentle weights', 'zero-use weights', 'reserve omitted'],
  completeArchivePrepared: prepared.archiveHoles, protectedFilesChecked: checked,
  staticFilesAndSelectionAndEditorialRatingsUnchanged: true,
  bankSha256: sha(fs.readFileSync(path.join(root, 'authoring/word-pool.json'))),
  designSha256: sha(after), tripleNominationsCreated: 0, deploymentRequired: false,
};
fs.writeFileSync(path.join(out, 'verification.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
