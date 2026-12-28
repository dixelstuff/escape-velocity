import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {prepareBatchPool} from './batch-pool.mjs';
import {read} from './screen.mjs';
assert(read('authoring-preflight.json').every(r=>r.exitCode===r.expectedCode));
const pool=prepareBatchPool(archive.holes);
const seed=2026122801;
const owner=read("owner-openings.json");
let s=seed;
function random(){s=(Math.imul(1664525,s)+1013904223)>>>0;return s/2**32;}
const weights=pool.pool.map(w=>pool.weights[w]);
const randomNominations=Array.from({length:10000},(_,i)=>{
 const picked=[];
 for(let j=0;j<3;j++){
  let x=random()*weights.reduce((a,w,k)=>a+(picked.includes(k)?0:w),0);
  const k=weights.findIndex((w,k)=>!picked.includes(k)&&(x-=w)<0);
  assert(k>=0);picked.push(k);
 }
 return [owner.nominations.length+i+1,picked.map(k=>pool.pool[k])];
});
const nominations=[...owner.nominations,...randomNominations];
assert(!pool.pool.includes('ramble'));
assert(!pool.pool.includes('ship')); // Scoped owner endpoint does not reactivate the rest.
for(const [name,row] of Object.entries({'pool.json':pool,'nominations.json':{seed,designSha256:pool.designSha256,bankSha256:pool.bankSha256,nominations}})){
 fs.writeFileSync(new URL(name,import.meta.url),JSON.stringify(row)+'\n',{flag:'wx'});
}
