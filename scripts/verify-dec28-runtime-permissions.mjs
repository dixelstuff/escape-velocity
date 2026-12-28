/** Collection publication preserves every active pair reader and permission. */
import fs from 'node:fs';import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(p)),before=read(process.argv[2]),after=read(process.argv[3]);
for(const x of [before,after]){assert.equal(x.schema,'word-golf-active-pair-export-v2');assert.equal(x.coverage.pairVersion,'unified-pairs-v11');assert.equal(x.coverage.contact,'frequency-phrases-v19');assert.equal(x.coverage.scoreVersion,'combined-swow-monotone-target-norm-v19');assert(x.coverage.enumeratedRichPairs>1000000);}
const a=structuredClone(before),b=structuredClone(after);delete a.coverage.runtimeRoot;delete b.coverage.runtimeRoot;assert.deepEqual(b,a,'No active pair membership, grade, contact, arrival, entry, prediction, expression or generic exemption changes are authorised in this collection release.');
console.log(JSON.stringify({passed:true,baseline:'3081e5c294f303214bd6a5008c1e919667ddc2ab',primaryPairs:Object.keys(after.rows).length,allNativePermissionMapsExact:true,unionKeys:after.coverage.completeUnionKeys,enumeratedRichPairs:after.coverage.enumeratedRichPairs}));
