import {pairMembershipExcluded} from '../../pair-membership-exclusions.mjs?v=off-removed-dec29-v1';
import {UNIFIED_PAIR_VERSION} from '../../unified-pairs.mjs?v=off-removed-dec29-v1';
import {checkedBytes} from '../geometry-store.mjs';
import {spellingIdentity} from '../../spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {RECOGNITION_PREDICTIONS} from './binding.mjs?v=off-removed-dec29-v1';

export {RECOGNITION_PREDICTIONS};

function pairKey(left, right) {
  const words = [left, right].map(word => spellingIdentity(word.trim().toLowerCase()));
  return words[0] === words[1] ? null : words.sort().join('|');
}

function decode(bytes, binding, pairVersion) {
  const {version, scale, rows} = JSON.parse(new TextDecoder().decode(bytes));
  if (version !== binding.version || scale !== 1_000_000 || !Array.isArray(rows) || rows.length !== binding.rows) {
    throw new Error('Recognition prediction catalogue format mismatch');
  }

  const catalogue = new Map();
  const supportedValue = value => value === null || (Number.isInteger(value) && value >= 0 && value <= scale);
  const support = value => value === null ? null : value / scale;
  for (const [key, grade, predicted, measured, editorialFlag, variant] of rows) {
    const words = key.split('|');
    if (words.length !== 2 || !words.every(Boolean) || pairKey(...words) !== key || catalogue.has(key) ||
        (grade !== null && (!Number.isInteger(grade) || grade < 1 || grade > 5)) ||
        !supportedValue(predicted) || !supportedValue(measured) || ![0, 1].includes(editorialFlag) ||
        (variant !== null && (!Array.isArray(variant) || variant.length !== 3 ||
          typeof variant[0] !== 'string' || typeof variant[1] !== 'string' ||
          variant[2] === null || !supportedValue(variant[2]))) || (grade === null ? predicted !== null : predicted === null && measured === null)) {
      throw new Error('Invalid recognition prediction catalogue row');
    }
    catalogue.set(key, {
      grade,
      predictedSupport: support(predicted),
      measuredSupport: support(measured),
      editorialFlag: Boolean(editorialFlag),
      variant,
    });
  }

  for (const entry of catalogue.values()) {
    if (entry.variant === null) {
      entry.variantEvidence = null;
    } else {
      const [pairKey, sourceId, measured] = entry.variant;
      const singular = catalogue.get(pairKey);
      if (!singular || singular.measuredSupport === null || singular.editorialFlag || entry.measuredSupport !== null) {
        throw new Error('Invalid source for recognition variant');
      }
      entry.variantEvidence = Object.freeze({pairKey, sourceId, measuredSupport: support(measured)});
    }
    delete entry.variant;
    Object.freeze(entry);
  }

  return Object.freeze({
    version,
    sourceSize: catalogue.size,
    size: [...catalogue.keys()].filter(key=>!pairMembershipExcluded(...key.split('|'),pairVersion)).length,
    *entries(){for(const [key,value]of catalogue)if(!pairMembershipExcluded(...key.split('|'),pairVersion))yield [key,value];},
    lookup(left, right) {
      return pairMembershipExcluded(left,right,pairVersion)?null:catalogue.get(pairKey(left, right)) ?? null;
    },
  });
}

async function openCatalogue(fetcher, binding, base, pairVersion) {
  const url = name => new URL(name, base);
  if (typeof DecompressionStream !== 'function') {
    const bytes = await checkedBytes(url(binding.file), binding.sha256, fetcher);
    return decode(bytes, binding, pairVersion);
  }

  const compressed = await checkedBytes(url(binding.gzip), binding.gzip_sha256, fetcher);
  const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
  const bytes = await new Response(stream).arrayBuffer();
  if (bytes.byteLength !== binding.bytes) throw new Error('Recognition prediction catalogue length mismatch');
  return decode(bytes, binding, pairVersion);
}

const defaultCatalogues=new Map();

/** Fetch the versioned sidecar on demand. Its values are before any scoring policy. */
export function loadRecognitionPredictions({fetcher, binding, base, pairVersion=UNIFIED_PAIR_VERSION} = {}) {
  if (fetcher || binding || base) {
    return openCatalogue(fetcher ?? fetch, binding ?? RECOGNITION_PREDICTIONS, base ?? import.meta.url,pairVersion);
  }
  if(!defaultCatalogues.has(pairVersion))defaultCatalogues.set(pairVersion,openCatalogue(fetch, RECOGNITION_PREDICTIONS, import.meta.url,pairVersion).catch(error => {
    defaultCatalogues.delete(pairVersion);
    throw error;
  }));
  return defaultCatalogues.get(pairVersion);
}
