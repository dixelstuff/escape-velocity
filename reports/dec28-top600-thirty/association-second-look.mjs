import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {SharedEvidenceStore} from '../../static/combined-cleverness/catalogue.mjs';
import {RELEASE} from '../../static/combined-cleverness/release.mjs';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {isBlockedPlayWord} from '../../static/playable-vocabulary.mjs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';
import {standing} from './context.mjs';
import {read} from './screen.mjs';
const {readFileSync} = fs;
const folder=new URL('./',import.meta.url);
const rows=fs.readdirSync(folder).filter(f=>/^review-(?:\d+|seeds)-\d+-\d+\.json$/.test(f)).flatMap(f=>read(f));
const ids=new Set(rows.filter(r=>!r.reason).map(r=>r.number));
const {e}=loadResearchModel();
const doglegs=[...new Set(read('nominations.json').nominations.filter(([n])=>ids.has(n)).map(([,words])=>words[1]))].sort();
const root = new URL('../../static/combined-cleverness/'+RELEASE.catalogue.file, import.meta.url);
const store = await new SharedEvidenceStore(root, {
  fetcher: async url => new Response(readFileSync(url)), manifestSha: RELEASE.catalogue.sha256,
}).init(e.words);
const targets = new Map(doglegs.map(word => [store.id(word), word]));
const responses = new Map([...targets.keys()].map(id => [id, new Map()]));
function add(target, neighbour, norm) {
  const word = e.words[neighbour], canonical = spellingIdentity(word);
  if (isBlockedPlayWord(word) || canonical === spellingIdentity(e.words[target])) return;
  const linked = responses.get(target);
  if (!linked.has(canonical) || linked.get(canonical).r123 < norm.r123) linked.set(canonical, {
    word: e.index.has(canonical) && !isBlockedPlayWord(canonical) ? canonical : word, ...norm,
  });
}
for (const asset of store.manifest.assets) {
  const bytes = gunzipSync(readFileSync(new URL(asset.gzip, root)));
  assert.equal(bytes.toString('ascii', 0, 4), 'WGC1');
  const [profiles, n, idBytes, weightBytes, keyBytes] = Array.from({ length: 5 }, (_, i) => bytes.readUInt32LE(4 + 4 * i));
  const masks = 44 + 20 * profiles + idBytes + weightBytes + keyBytes;
  let pos = masks - keyBytes, key = 0;
  const data = await store.chunk(asset.id);
  for (let i = 0; i < n; i++) {
    let byte, scale = 1;
    do { byte = bytes[pos++]; key += (byte & 127) * scale; scale *= 128; } while (byte & 128);
    if (!(bytes[masks + i] & 1)) continue;
    const a = Math.floor(key / store.manifest.vocabulary), b = key % store.manifest.vocabulary;
    if (!targets.has(a) && !targets.has(b)) continue;
    const norm = data.direct.get(key);
    if (norm.r123 < 5) continue;
    if (targets.has(a)) add(a, b, norm);
    if (targets.has(b)) add(b, a, norm);
  }
  assert.equal(pos, masks);
}
const results = doglegs.map(dogleg => {
  const known = [...responses.get(store.id(dogleg)).values()].sort((a,b)=>b.r123-a.r123||b.r1-a.r1||a.word.localeCompare(b.word));
  const top = known.slice(0,10);
  const geometry = standing(e,dogleg,top.map(link=>link.word));
  const inside = geometry.filter(g=>g.placement==='inside').length;
  return {dogleg,coverage:known.length,inside,flagged:known.length>=10 && inside<=2,top,geometry};
});
fs.writeFileSync(new URL('association-second-look.json',folder),JSON.stringify({source:RELEASE.catalogue,results},null,2)+'\n');
for(const result of results) console.log(result.dogleg,result.inside+'/'+result.geometry.length,result.flagged?'REVIEW':'');
