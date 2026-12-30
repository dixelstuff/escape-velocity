// Earlier raw recipes remain verified in the frozen baseline; current data is the explicit OFF-free projection.
if(process.argv.includes('--check')){const {RELEASE}=await import('../static/combined-cleverness/release.mjs');if(RELEASE.app_word_removal){await import('./verify-off-permission-data.mjs');process.exit(0);}}
/** Frozen entry-only permission view from the current shared released grades. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
import {UNIFIED_PAIR_ID,UNIFIED_PAIR_VERSION} from '../static/unified-pairs.mjs';
import {RELEASE} from '../static/combined-cleverness/release.mjs';
if(UNIFIED_PAIR_VERSION==='unified-pairs-v12'){
 const old=(await import('../static/dogleg-entry-data-v10.mjs')).default,delta=JSON.parse(fs.readFileSync('reports/nr05-app-release-2026-12-28/intake/approved-pair-delta.json')),pairs=new Map(old.pairs);for(const k of Object.keys(delta.membership_exclusions))pairs.delete(k);for(const[k,v]of Object.entries(delta.numerical_updates)){if(v.grade>=2)pairs.set(k,v.grade);else pairs.delete(k);}
 const payload={...old,version:'setup-earned-entry-data-v11',source:UNIFIED_PAIR_ID,pairs:[...pairs].sort(([a],[b])=>a.localeCompare(b)),bindings:{...old.bindings,approved_delta_sha256:crypto.createHash('sha256').update(fs.readFileSync('reports/nr05-app-release-2026-12-28/intake/approved-pair-delta.json')).digest('hex')}};delete payload.id;const id=crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex'),text='// Approved scoped grade updates; old entry readers retained.\nexport default '+JSON.stringify({...payload,id})+';\n';if(process.argv.includes('--check'))assert.equal(fs.readFileSync('static/dogleg-entry-data.mjs','utf8'),text);else fs.writeFileSync('static/dogleg-entry-data.mjs',text);console.log({id,pairs:pairs.size});process.exit(0);
}
if(UNIFIED_PAIR_VERSION==='unified-pairs-v11'){
 const old=(await import('../static/dogleg-entry-data-v9.mjs')).default,delta=JSON.parse(fs.readFileSync('reports/compound-v3-app-release-2026-12-28/intake/approved-pair-delta.json')),pairs=new Map(old.pairs);for(const k of Object.keys(delta.membership_exclusions))pairs.delete(k);for(const[k,v]of Object.entries(delta.numerical_updates)){if(v.grade>=2)pairs.set(k,v.grade);else pairs.delete(k);}
 const payload={...old,version:'setup-earned-entry-data-v10',source:UNIFIED_PAIR_ID,pairs:[...pairs].sort(([a],[b])=>a.localeCompare(b)),bindings:{...old.bindings,approved_delta_sha256:crypto.createHash('sha256').update(fs.readFileSync('reports/compound-v3-app-release-2026-12-28/intake/approved-pair-delta.json')).digest('hex')}};delete payload.id;const id=crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex'),text='// Approved scoped grade updates; old entry readers retained.\nexport default '+JSON.stringify({...payload,id})+';\n';if(process.argv.includes('--check'))assert.equal(fs.readFileSync('static/dogleg-entry-data.mjs','utf8'),text);else fs.writeFileSync('static/dogleg-entry-data.mjs',text);console.log({id,pairs:pairs.size});process.exit(0);
}
if(UNIFIED_PAIR_VERSION==='unified-pairs-v10'){
 const removal=JSON.parse(fs.readFileSync('reports/pair-cleanup-runtime-2026-12-23/approved-removals.json')),excluded=new Set(removal.keys);
 const old=(await import('../static/dogleg-entry-data-v8.mjs')).default,data=(await import('../static/dogleg-entry-data.mjs')).default;
 const payload={...old,version:'setup-earned-entry-data-v9',source:UNIFIED_PAIR_ID,pairs:old.pairs.filter(([key])=>!excluded.has(key)),bindings:{...old.bindings,cleanup_manifest_sha256:removal.manifest_sha256}};delete payload.id;
 const id=crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
 assert.deepEqual(data,{...payload,id});console.log('Exact 146 cleanup entry subtraction checked; historical v8 retained.');process.exit(0);
}
if(UNIFIED_PAIR_VERSION==='unified-pairs-v9'){
 const intake=JSON.parse(fs.readFileSync('reports/approved-external-pairs-release-2026-12-21/gameplay-intake.json'));
 const old=(await import('../static/dogleg-entry-data-v7.mjs')).default;
 const data=(await import('../static/dogleg-entry-data.mjs')).default;
 const pairs=new Map(old.pairs);
 for(const row of intake.changes){
  assert.equal(pairs.get(row.key)??null,row.entryBefore,row.key);
  if(row.entryAfter!==null)pairs.set(row.key,row.entryAfter);else pairs.delete(row.key);
 }
 const payload={version:'setup-earned-entry-data-v8',source:UNIFIED_PAIR_ID,words:old.words,
  pairs:[...pairs].sort((a,b)=>a[0].localeCompare(b[0])),bindings:{adjudications_sha256:intake.source}};
 const id=crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
 assert.equal(intake.entryId,id);
 assert.deepEqual(data,{...payload,id});
 console.log('Versioned entry permissions match the approved gameplay data.');
 process.exit(0);
}
if(UNIFIED_PAIR_VERSION==='unified-pairs-v8'){
 const R=RELEASE.pair_release_report,old=(await import('../static/dogleg-entry-data-v6.mjs')).default;
 const catalogue=JSON.parse(fs.readFileSync(R+'/catalogue.json')).rows;
 const pairs=Object.entries(catalogue).filter(([,r])=>r.grade>=2&&!r.blockers.length).map(([k,r])=>[k,r.grade]).sort((a,b)=>a[0].localeCompare(b[0]));
 const payload={version:'setup-earned-entry-data-v7',source:UNIFIED_PAIR_ID,words:old.words,pairs,bindings:{approved_sha256:crypto.createHash('sha256').update(fs.readFileSync(R+'/approved.json')).digest('hex')}};
 const id=crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
 assert.deepEqual((await import('../static/dogleg-entry-data.mjs')).default,{...payload,id});
 console.log('Entry permissions match the approved catalogue.');
 process.exit(0);
}
if(RELEASE.score_version==='combined-swow-monotone-target-norm-v11'){
 const R=RELEASE.pair_release_report,oldText=fs.readFileSync('static/dogleg-entry-data-v5.mjs','utf8'),old=JSON.parse(oldText.slice(oldText.indexOf('export default ')+15).trim().replace(/;$/,'')),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
 const delta=JSON.parse(fs.readFileSync(R+'/accepted/accepted-pair-delta.json')),pairs=new Map(old.pairs);for(const r of delta.rows)pairs.set(r.pair_key,r.grade);
 const payload={...old,version:'setup-earned-entry-data-v6',source:UNIFIED_PAIR_ID,pairs:[...pairs].sort((a,b)=>a[0].localeCompare(b[0])),bindings:{accepted_delta_sha256:sha(fs.readFileSync(R+'/accepted/accepted-pair-delta.json'))}};delete payload.id;
 const text='// Generated exact NR02 entry permissions; old data/readers retained.\nexport default '+JSON.stringify({...payload,id:sha(JSON.stringify(payload))})+';\n';
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync('static/dogleg-entry-data.mjs','utf8'),text);else fs.writeFileSync('static/dogleg-entry-data.mjs',text);console.log('NR02 entry permissions checked; old version5 retained.');process.exit(0);
}
if(RELEASE.linguistic_policy){
 const R=RELEASE.pair_release_report,oldText=fs.readFileSync('static/dogleg-entry-data-v4.mjs','utf8'),old=JSON.parse(oldText.slice(oldText.indexOf('export default ')+15).trim().replace(/;$/,'')),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
 const payload={...old,version:'setup-earned-entry-data-v5',source:UNIFIED_PAIR_ID,pairs:JSON.parse(fs.readFileSync(R+'/prepared-pairs/proposed-entry-pairs.json')).pairs,bindings:{prepared_entry_sha256:sha(fs.readFileSync(R+'/prepared-pairs/proposed-entry-pairs.json'))}};delete payload.id;
 const text='// Generated from prepared NR01 entry permissions; old readers and numeric settings retained.\nexport default '+JSON.stringify({...payload,id:sha(JSON.stringify(payload))})+';\n';
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync('static/dogleg-entry-data.mjs','utf8'),text);else fs.writeFileSync('static/dogleg-entry-data.mjs',text);console.log('Joint entry permissions checked; old version4 retained.');process.exit(0);
}
if(RELEASE.score_version==='combined-swow-monotone-target-norm-v9'){await import('./build-cc-entry-pairs.mjs');process.exit(0);}
if(RELEASE.score_version==='combined-swow-monotone-target-norm-v8'){await import('./build-gp-entry-pairs.mjs');process.exit(0);}
if(RELEASE.pair_release_report){await import('./build-entry-pair-update.mjs');process.exit(0);}
const R='reports/setup-earned-entry-release-2026-12-11',read=p=>JSON.parse(fs.readFileSync(p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const paths=[R+'/approved-penalty-words.json','reports/graded-pairs-refresh-2026-12-11/catalogue.json'];const [list,catalogue]=paths.map(read);
assert.equal(list.words.length,66);assert.equal(new Set(list.words).size,66);assert(!list.words.includes('form')&&!list.words.includes('taken'));
const rows=new Map(Object.entries(catalogue.rows).filter(([key,row])=>[2,3,4,5].includes(row.grade)&&!row.blockers.length).map(([key,row])=>[key,row.grade]));
const pairs=[...rows].map(([k,g])=>[k.split('|').map(spellingIdentity).sort().join('|'),g]).sort((a,b)=>a[0].localeCompare(b[0]));assert.equal(new Set(pairs.map(p=>p[0])).size,pairs.length);
const bindings=Object.fromEntries(paths.map(p=>[p,sha(fs.readFileSync(p))])),payload={version:'setup-earned-entry-data-v1',source:UNIFIED_PAIR_ID,words:list.words,pairs,bindings},id=sha(JSON.stringify(payload));const text='// Generated, frozen entry-only permissions; contact/mid-leg/scoring tables stay unchanged.\nexport default '+JSON.stringify({...payload,id})+';\n';const file=UNIFIED_PAIR_VERSION==='unified-pairs-v2'?'static/dogleg-entry-data-v1.mjs':'static/dogleg-entry-data.mjs';if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8'),text);else fs.writeFileSync(file,text);console.log({id,words:list.words.length,pairs:pairs.length,source:UNIFIED_PAIR_ID});
