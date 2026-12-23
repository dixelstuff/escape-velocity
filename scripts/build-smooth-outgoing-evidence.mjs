/** Bind the tested mechanics update without changing scorer or pair data. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dailyManifest} from '../static/public-manifest.mjs';
import {publicCollection,adminCollection} from '../static/public-course.mjs';
const BASE='696ec356f8a1ed9645f691cd0828edc15edfc887';
const R='reports/smooth-outgoing-support-release-2026-12-23';
const read=p=>JSON.parse(fs.readFileSync(p));
const hash=b=>createHash('sha256').update(b).digest('hex');
const git=p=>execFileSync('git',['show',BASE+':'+p],{maxBuffer:128*1024*1024,stdio:['ignore','pipe','pipe']});
const previous=JSON.parse(git('reports/hole-certification/current.json'));
const oldScope=JSON.parse(git(previous.runtimeScope));
const changed=execFileSync('git',['diff','--name-only',BASE,'--','static']).toString().trim().split('\n').filter(Boolean);
const logic=new Set(['static/engine.mjs','static/contact-adjustments.mjs','static/outgoing-support-curve.mjs']);
const normalise=b=>b.toString().replace(/\?v=[A-Za-z0-9_.-]+/g,'?v=VERSION');
for(const p of changed)if(!logic.has(p)){
  const actual=fs.readFileSync(p),before=git(p);
  if(/\.(?:mjs|js|html)$/.test(p))assert.equal(normalise(actual),normalise(before),'Non-cache product change: '+p);
  else assert.deepEqual(actual,before,'Non-cache asset/data change: '+p);
}
for(const p of ['static/combined-cleverness/release.mjs','static/public-manifest.mjs','static/daily-manifest.mjs','static/hybrid-arrival-catalogue.mjs','static/unified-pair-data-v9.mjs'].filter(p=>fs.existsSync(p)))assert.deepEqual(fs.readFileSync(p),git(p),'Frozen data changed '+p);
const additions=['static/outgoing-support-curve.mjs','tests/test_smooth_outgoing_support.mjs',...fs.readdirSync('scripts').filter(n=>/^(?:build|test|verify|update)-smooth-outgoing|^update-outgoing-support-cache/.test(n)).map(n=>'scripts/'+n)];
const changes=execFileSync('git',['diff','--name-only',BASE]).toString().trim().split('\n').filter(p=>p&&!p.startsWith('reports/'));
const paths=[...new Set([...Object.keys(oldScope.scopes),...changed,...additions,...changes])].sort();
const scopes=Object.fromEntries(paths.map(p=>{let before=null;try{before=hash(git(p));}catch{}return[p,{before,after:hash(fs.readFileSync(p))}];}));
const write=(p,d)=>fs.writeFileSync(p,JSON.stringify(d,null,2)+'\n');
write(R+'/runtime-scope.json',{base:BASE,previousRuntimeScope:previous.runtimeScope,scopes,cacheOnlyFiles:changed.filter(p=>!logic.has(p)),coreFiles:[...logic],activeHoles:dailyManifest.holes.length,publicHoles:publicCollection.holes.length,adminHoles:adminCollection.holes.length});
const last=p=>JSON.parse(fs.readFileSync(p,'utf8').trim().split('\n').at(-1));
const oldProof=JSON.parse(git(previous.breadthProof));
const proofPaths=[...Object.keys(oldProof.bindings),'static/outgoing-support-curve.mjs','scripts/certify-authored-breadth.mjs'];
write(R+'/breadth-proof.json',{bindings:Object.fromEntries(proofPaths.map(p=>[p,hash(fs.readFileSync(p))])),result:last(R+'/audits/live-breadth.log'),previousOutgoingResult:last(R+'/audits/previous-outgoing.log'),outgoingResult:last(R+'/audits/live-outgoing.log')});
write('reports/hole-certification/current.json',{version:1,mode:'breadth-selection-v1',certificationRoot:R+'/audits',runtimeScope:R+'/runtime-scope.json',breadthProof:R+'/breadth-proof.json',reason:'Approved continuous distance and modest played-word hub outgoing reduction, with unchanged hole thresholds, pair data and scorer identity; old contact readers retained.'});
console.log('Bound mechanics-only scope:',dailyManifest.holes.length,'active/admin holes,',publicCollection.holes.length,'public approved; scorer metadata unchanged.');
