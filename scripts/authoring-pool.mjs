/** Shared offline nomination data. Does not create triples or approve holes. */
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';

const bankFile = fileURLToPath(new URL('../authoring/word-pool.json', import.meta.url));
const designFile = fileURLToPath(new URL('../LEVEL_DESIGN.md', import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

export function prepareAuthoringPool(archiveHoles, {bankPath = bankFile, designPath = designFile} = {}) {
  if (!Array.isArray(archiveHoles) || !archiveHoles.length) {
    throw Error('Pass the actual current complete permanent archive, including withdrawn definitions.');
  }
  const bankBytes = fs.readFileSync(bankPath);
  const bank = JSON.parse(bankBytes);
  const pool = bank.pool;
  if (!Array.isArray(pool) || new Set(pool.map(spellingIdentity)).size !== pool.length) {
    throw Error('The active pool must contain unique spelling-equivalent identities.');
  }
  const count = holes => {
    const counts = new Map();
    for (const hole of holes) {
      const s = hole.settings;
      for (const word of [s?.start, s?.waypoint?.word, s?.target]) {
        if (typeof word !== 'string' || !word) throw Error('Expected permanent dogleg definitions.');
        const identity = spellingIdentity(word);
        counts.set(identity, (counts.get(identity) ?? 0) + 1);
      }
    }
    return counts;
  };
  const all = count(archiveHoles);
  const recent = count(archiveHoles.slice(-90));
  const {wholeArchiveCoefficient: a, recent90Coefficient: b} = bank.sampling;
  if (![a, b].every(n => Number.isFinite(n) && n >= 0)) throw Error('Invalid usage coefficients.');
  const endpointUses = {}, weights = {}, associations = {};
  for (const word of pool) {
    const record = bank.words[word];
    if (record?.status !== 'active' || record.ideas.length !== 6 || record.synonyms.length > 3) {
      throw Error(`Invalid fixed word record: ${word}`);
    }
    const identity = spellingIdentity(word);
    const wholeArchive = all.get(identity) ?? 0, recent90Holes = recent.get(identity) ?? 0;
    endpointUses[word] = {wholeArchive, recent90Holes};
    weights[word] = 1 / (1 + a * wholeArchive + b * recent90Holes);
    associations[word] = {ideas: [...record.ideas], synonyms: [...record.synonyms]};
  }
  return {
    version: bank.version, designSha256: sha(fs.readFileSync(designPath)), bankSha256: sha(bankBytes),
    archiveDefinitionsSha256: sha(JSON.stringify(archiveHoles)), archiveHoles: archiveHoles.length,
    weightRule: bank.sampling.weightFormula, pool: [...pool], weights, endpointUses, associations,
  };
}
