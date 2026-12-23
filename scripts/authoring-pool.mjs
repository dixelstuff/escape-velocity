/** Shared offline nomination data. Does not create triples or approve holes. */
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';

const bankFile = fileURLToPath(new URL('../authoring/word-pool.json', import.meta.url));
const designFile = fileURLToPath(new URL('../LEVEL_DESIGN.md', import.meta.url));
const feedbackFile = fileURLToPath(new URL('../reports/hole-enjoyment/current-catalogue.json', import.meta.url));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

export function prepareAuthoringPool(archiveHoles, {bankPath = bankFile, designPath = designFile, feedbackPath = feedbackFile} = {}) {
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
  const policy = bank.sampling.feedback;
  let feedback = null;
  const outcomes = new Map();
  if (policy) {
    if (policy.version !== 'owner-enjoyment-v1' || !Number.isInteger(policy.archiveWindow) || policy.archiveWindow < 1 ||
      !Number.isFinite(policy.rejectionCoefficient) || policy.rejectionCoefficient <= 0) throw Error('Invalid feedback policy.');
    const bytes = fs.readFileSync(feedbackPath), catalogue = JSON.parse(bytes);
    if (!Array.isArray(catalogue.holes)) throw Error('Expected the current enjoyment catalogue.');
    const archiveIds = new Set(archiveHoles.map(hole => hole.id));
    const rated = new Map();
    for (const row of catalogue.holes) {
      if (!archiveIds.has(row.id)) throw Error('Incomplete archive: missing feedback identity ' + row.id + '. Pass the complete current permanent archive.');
      if (rated.has(row.id)) throw Error('Duplicate feedback identity: ' + row.id);
      rated.set(row.id, row.enjoyment);
    }
    const seen = new Set();
    for (const hole of archiveHoles.slice(-policy.archiveWindow)) {
      if (seen.has(hole.id)) continue;
      seen.add(hole.id);
      const rating = Number(rated.get(hole.id));
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) continue;
      const s = hole.settings;
      for (const word of new Set([s.start, s.waypoint.word, s.target].map(spellingIdentity))) {
        if (!outcomes.has(word)) outcomes.set(word, {kept: [], rejected: []});
        outcomes.get(word)[rating >= 4 ? 'kept' : 'rejected'].push(hole.id);
      }
    }
    feedback = {version: policy.version, catalogueSha256: sha(bytes), archiveWindow: policy.archiveWindow,
      rejectionCoefficient: policy.rejectionCoefficient, consideredHoleIds: [...seen]};
  }
  const endpointUses = {}, weights = {}, associations = {}, nominationEvidence = {};
  for (const word of pool) {
    const record = bank.words[word];
    if (record?.status !== 'active' || record.ideas.length !== 6 || record.synonyms.length > 3) {
      throw Error(`Invalid fixed word record: ${word}`);
    }
    const identity = spellingIdentity(word);
    const wholeArchive = all.get(identity) ?? 0, recent90Holes = recent.get(identity) ?? 0;
    endpointUses[word] = {wholeArchive, recent90Holes};
    const preferenceMultiplier = record.nominationMultiplier ?? 1;
    if (!Number.isFinite(preferenceMultiplier) || preferenceMultiplier <= 0 || preferenceMultiplier > 1) {
      throw Error('Invalid nomination multiplier: ' + word);
    }
    const outcome = outcomes.get(identity) ?? {kept: [], rejected: []};
    const usageWeight = 1 / (1 + a * wholeArchive + b * recent90Holes);
    const feedbackMultiplier = policy ? 1 / (1 + policy.rejectionCoefficient * outcome.rejected.length / (1 + outcome.kept.length)) : 1;
    weights[word] = usageWeight * preferenceMultiplier * feedbackMultiplier;
    nominationEvidence[word] = {usageWeight, preferenceMultiplier, feedbackMultiplier, ...outcome};
    associations[word] = {ideas: [...record.ideas], synonyms: [...record.synonyms]};
  }
  return {
    version: bank.version, designSha256: sha(fs.readFileSync(designPath)), bankSha256: sha(bankBytes),
    archiveDefinitionsSha256: sha(JSON.stringify(archiveHoles)), archiveHoles: archiveHoles.length,
    weightRule: bank.sampling.weightFormula, pool: [...pool], weights, endpointUses, associations,
    feedback, nominationEvidence,
  };
}
