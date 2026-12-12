/** Recreate private minimal build inputs from the hash-bound accepted offline sources. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const [repository,output]=process.argv.slice(2),R='reports/pair-data-release-2026-12-12';
if(!repository||!output||fs.existsSync(output))throw Error('Usage: node scripts/project-pair-data-source.mjs OFFLINE_REPOSITORY NEW_PRIVATE_DIRECTORY');
const freeze=JSON.parse(fs.readFileSync(R+'/source-bindings.json')),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),inputs={};
for(const[name,binding]of Object.entries(freeze.files)){
 const file=name==='published-catalogue.json'?'reports/graded-pairs-refresh-2026-12-11/catalogue.json':binding.source,bytes=fs.readFileSync(name==='published-catalogue.json'?file:path.join(repository,file));
 assert.equal(sha(bytes),binding.source_sha256,'Accepted source drift '+file);inputs[name]=JSON.parse(bytes);
}
for(const[p,name]of [['reports/pair-grading/master-pair-catalogue.json','master.json'],['reports/pair-grading/current-reviewed-catalogue.json','research.json']]){const pointer=JSON.parse(fs.readFileSync(path.join(repository,p)));assert.equal(pointer.path,freeze.files[name].source);assert.equal(pointer.sha256,freeze.files[name].source_sha256);}
const projections={
 'master.json':{rows:Object.fromEntries(Object.entries(inputs['master.json'].rows).map(([k,r])=>[k,Object.fromEntries(['words','in_scope','effective_grade','reviewed','locked','held','review_flags','caveats'].map(f=>[f,r[f]]))]))},
 'research.json':{rows:Object.fromEntries(Object.entries(inputs['research.json'].rows).map(([k,r])=>[k,{human_strength:Math.max(0,...(r.recognition_evidence??[]).filter(n=>n.total>=8).map(n=>Math.max(0,2*n.beta11_mean-1))),has_direct_human_norm:!!r.recognition_evidence?.length}]))},
 'locks.json':{pairs:Object.fromEntries(Object.entries(inputs['locks.json'].pairs).map(([k,r])=>[k,{grade:r.grade}]))},
 'holds.json':{pairs:Object.fromEntries(Object.entries(inputs['holds.json'].pairs).map(([k,r])=>[k,{observations:(r.observations??[]).map(o=>({kind:o.kind,reference_grade:o.reference_grade??null,returned_grade:o.returned_grade??null}))}]))},
 'membership-exclusions.json':{pairs:Object.fromEntries(Object.keys(inputs['membership-exclusions.json'].pairs).map(k=>[k,true]))}
};
const bytes=Object.fromEntries(Object.entries(projections).map(([k,v])=>[k,Buffer.from(JSON.stringify(v)+'\n')]));bytes['published-catalogue.json']=fs.readFileSync('reports/graded-pairs-refresh-2026-12-11/catalogue.json');
for(const[k,b]of Object.entries(bytes))assert.equal(sha(b),freeze.files[k].projection_sha256,'Projection differs '+k);
fs.mkdirSync(output,{recursive:true});for(const[k,b]of Object.entries(bytes))fs.writeFileSync(path.join(output,k),b);fs.writeFileSync(path.join(output,'freeze.json'),JSON.stringify(freeze,null,2)+'\n');
console.log('Accepted source hashes and private projections reproduced. Raw research evidence remains offline.');
