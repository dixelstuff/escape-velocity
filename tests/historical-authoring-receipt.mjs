import {createHash} from 'node:crypto';

const version = 'full-game-authoring-v5-dogleg-synonyms';
const canonical = value => JSON.stringify(value, (_, item) =>
  item && typeof item === 'object' && !Array.isArray(item)
    ? Object.fromEntries(Object.entries(item).sort(([a], [b]) => a.localeCompare(b)))
    : item);
const sha = value => createHash('sha256').update(canonical(value)).digest('hex');

export function matchesV5PublicationReceipt(receipt, binding) {
  const expected = {...binding, version};
  return receipt.version === version && canonical(receipt.binding) === canonical(expected)
    && receipt.bindingHash === sha(expected) && receipt.resultHash === sha(receipt.result);
}
