/** Exact owner-approved pair data, preserving all historical readers and formulas. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
const R='reports/compound-v3-app-release-2026-12-28',read=p=>JSON.parse(fs.readFileSync(p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),json=x=>JSON.stringify(x,null,2)+'\n';
const data=p=>JSON.parse(fs.readFileSync(p,'utf8').split('export default ')[1].trim().replace(/;$/,''));
const delta=read(R+'/intake/approved-pair-delta.json'),old=data('static/unified-pair-data-v10.mjs'),oldEntry=data('static/dogleg-entry-data-v9.mjs'),words=read('static/model/words.json');
assert.equal(Object.keys(delta.numerical_updates).length,657);assert.equal(Object.keys(delta.membership_exclusions).length,60);assert.equal(old.pairs,50800);
const index=new Map();words.forEach((w,i)=>{const k=spellingIdentity(w);if(!index.has(k)||w===k)index.set(k,i);});
const stream=Buffer.from(old.keys,'base64'),g=Buffer.from(old.grades,'base64'),f=Buffer.from(old.flags,'base64'),rows=new Map();let at=0,key=0;
for(let i=0;i<old.pairs;i++){let d=0,m=1,b;do{b=stream[at++];d+=(b&127)*m;m*=128;}while(b&128);key+=d;const pair=[words[Math.floor(key/65536)],words[key%65536]].map(spellingIdentity).sort().join('|');assert(!rows.has(pair));rows.set(pair,{key,grade:g[i],flags:f[i]});}
assert.equal(at,stream.length);let removedPrimary=0;
for(const k of Object.keys(delta.membership_exclusions))removedPrimary+=Number(rows.delete(k));
for(const[k,v]of Object.entries(delta.numerical_updates)){const ids=k.split('|').map(w=>index.get(w));assert(ids.every(Number.isInteger)&&ids[0]!==ids[1],k);rows.set(k,{key:Math.min(...ids)*65536+Math.max(...ids),grade:v.grade,flags:1+(v.high?2:0)});}
assert.equal(rows.size,51418);assert.equal(removedPrimary,4);
const sorted=[...rows.values()].sort((a,b)=>a.key-b.key),bytes=[];let prev=0;for(const r of sorted){let n=r.key-prev;prev=r.key;do{const b=n%128;n=Math.floor(n/128);bytes.push(b|(n?128:0));}while(n);}
const highPairs=[...rows].filter(([,v])=>v.flags&2).map(([k,v])=>[k,v.grade]).sort(([a],[b])=>a.localeCompare(b));
const payload={...old,version:'unified-pairs-v11',previous:old.id,pairs:rows.size,keys:Buffer.from(bytes).toString('base64'),grades:Buffer.from(sorted.map(v=>v.grade)).toString('base64'),flags:Buffer.from(sorted.map(v=>v.flags)).toString('base64'),highPairs,approved_delta_sha256:sha(fs.readFileSync(R+'/intake/approved-pair-delta.json'))};delete payload.id;const next={...payload,id:sha(JSON.stringify(payload))};
fs.writeFileSync('static/unified-pair-data.mjs','// Generated from the bounded approved CR recovery v3; v10 stays frozen.\nexport default '+JSON.stringify(next)+';\n');
const pairs=new Map(oldEntry.pairs);for(const k of Object.keys(delta.membership_exclusions))pairs.delete(k);for(const[k,v]of Object.entries(delta.numerical_updates)){if(v.grade>=2)pairs.set(k,v.grade);else pairs.delete(k);}
const ep={...oldEntry,version:'setup-earned-entry-data-v10',source:next.id,pairs:[...pairs].sort(([a],[b])=>a.localeCompare(b)),bindings:{...oldEntry.bindings,approved_delta_sha256:payload.approved_delta_sha256}};delete ep.id;const entry={...ep,id:sha(JSON.stringify(ep))};fs.writeFileSync('static/dogleg-entry-data.mjs','// Approved scoped grade updates; old entry readers retained.\nexport default '+JSON.stringify(entry)+';\n');
fs.writeFileSync(R+'/mechanical-build.json',json({oldId:old.id,id:next.id,basicBefore:old.pairs,basicAfter:next.pairs,highBefore:old.highPairs.length,highAfter:highPairs.length,removedPrimary,entryBefore:oldEntry.pairs.length,entryAfter:entry.pairs.length,entryId:entry.id}));console.log({basic:next.pairs,high:highPairs.length,entry:entry.pairs.length,id:next.id});
