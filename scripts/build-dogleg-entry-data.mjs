/** Frozen entry-only permission view: released grades plus explicit user decisions. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
import {UNIFIED_PAIR_ID} from '../static/unified-pairs.mjs';
const R='reports/setup-earned-entry-release-2026-12-11',read=p=>JSON.parse(fs.readFileSync(p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const paths=[R+'/approved-penalty-words.json',R+'/editorial-locks.json',R+'/pair-membership-exclusions.json',R+'/editorial-lock-metadata.json','reports/unified-pairs-release-2026-12-09/catalogue.json'];const [list,lockData,removed,metadata,catalogue]=paths.map(read),locks=lockData.pairs;
assert.equal(list.words.length,66);assert.equal(new Set(list.words).size,66);assert(!list.words.includes('form')&&!list.words.includes('taken'));
const rows=new Map();for(const [key,row]of Object.entries(catalogue.rows)){
 if(removed.pairs[key])continue;const lock=locks[key],grade=lock?.grade??row.grade;
 const blockers=lock?(metadata.pairs[key]?.caveats??row.caveats??[]).filter(c=>['name_dependent','requires_unstated_word'].includes(c)):row.blockers??[];
 if([2,3,4,5].includes(grade)&&!blockers.length)rows.set(key,grade);
}
// Explicit decisions can introduce an entry-only reviewed pair; no research model grades are promoted.
for(const [key,row]of Object.entries(locks))if(!removed.pairs[key]&&metadata.pairs[key]?.in_scope&&[2,3,4,5].includes(row.grade)&&!(metadata.pairs[key]?.caveats??catalogue.rows[key]?.caveats??[]).some(c=>['name_dependent','requires_unstated_word'].includes(c)))rows.set(key,row.grade);
const pairs=[...rows].map(([k,g])=>[k.split('|').map(spellingIdentity).sort().join('|'),g]).sort((a,b)=>a[0].localeCompare(b[0]));assert.equal(new Set(pairs.map(p=>p[0])).size,pairs.length);
const bindings=Object.fromEntries(paths.map(p=>[p,sha(fs.readFileSync(p))])),payload={version:'setup-earned-entry-data-v1',source:UNIFIED_PAIR_ID,words:list.words,pairs,bindings},id=sha(JSON.stringify(payload));const text='// Generated, frozen entry-only permissions; contact/mid-leg/scoring tables stay unchanged.\nexport default '+JSON.stringify({...payload,id})+';\n';const file='static/dogleg-entry-data.mjs';if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8'),text);else fs.writeFileSync(file,text);console.log({id,words:list.words.length,pairs:pairs.length,source:UNIFIED_PAIR_ID});
