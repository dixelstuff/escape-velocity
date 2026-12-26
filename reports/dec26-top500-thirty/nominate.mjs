import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {prepareAuthoringPool} from '../../scripts/authoring-pool.mjs';
import {read} from './screen.mjs';
assert(read('authoring-preflight.json').every(r=>r.exitCode===r.expectedCode));
const pool=prepareAuthoringPool(archive.holes,{feedbackPath:new URL("feedback-catalogue.snapshot.json",import.meta.url)});
const seed=2026122601;
let s=seed;
function random(){s=(Math.imul(1664525,s)+1013904223)>>>0;return s/2**32;}
const weights=pool.pool.map(w=>pool.weights[w]);
const nominations=Array.from({length:10000},(_,i)=>{
 const picked=[];
 for(let j=0;j<3;j++){
  let x=random()*weights.reduce((a,w,k)=>a+(picked.includes(k)?0:w),0);
  const k=weights.findIndex((w,k)=>!picked.includes(k)&&(x-=w)<0);
  assert(k>=0);picked.push(k);
 }
 return [i+1,picked.map(k=>pool.pool[k])];
});
assert(!pool.pool.includes('ramble'));
for(const [name,row] of Object.entries({'pool.json':pool,'nominations.json':{seed,designSha256:pool.designSha256,bankSha256:pool.bankSha256,nominations}})){
 fs.writeFileSync(new URL(name,import.meta.url),JSON.stringify(row)+'\n',{flag:'wx'});
}
