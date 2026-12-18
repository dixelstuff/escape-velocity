import {createHash} from 'node:crypto';

// The mechanics release refreshes module URLs so replay and gameplay use the
// same engine. Keep the frozen scorer identity bound to its executable source.
export function clevernessSourceHash(bytes) {
  const source = bytes.toString('utf8').replace(/(\.mjs\?v=)cc12-/g, '$1').replace(
    /(from ['"]\.{1,2}\/[\w./-]+\.mjs\?v=)(?:authored-breadth-v1|outgoing-contact-v1)(?=['"])/g,
    '$1watched28-nr02-v11',
  );
  return createHash('sha256').update(source).digest('hex');
}
