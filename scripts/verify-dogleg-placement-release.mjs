/** Current release scope: per-hole mechanics plus module-cache transport; no new scorer. */
import fs from 'node:fs';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
import {DOGLEG_PLACEMENT_DATA as data} from '../static/dogleg-placement-data.mjs';
import {adminCollection,publicCollection} from '../static/public-course.mjs';
import {isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
import {sha256} from '../static/dogleg-placement.mjs';
const baseline='0b9f1d795655274d0565778875fecca17458565b',prior=p=>execFileSync('git',['show',baseline+':'+p],{maxBuffer:64*1024*1024,encoding:'utf8'}),unversion=s=>s.replace(/\?v=[\w.-]+/g,'?v=VERSION');
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const {id,...payload}=data;assert.equal(id,sha256(JSON.stringify(canonical(payload))));assert.equal(data.source_baseline,baseline);assert.equal(data.model_sha256,JSON.parse(fs.readFileSync('static/model/config.json')).vector_sha256);
assert.equal(data.holes.length,914);assert.equal(publicCollection.holes.length,884);assert.equal(adminCollection.holes.length,914);
let entries=0,nonempty=0;for(const [id,start,dogleg,flag,threshold,words]of data.holes){const h=adminCollection.holes.find(h=>h.id===id);assert(h);assert.deepEqual([start,dogleg,flag,threshold],[h.settings.start,h.settings.waypoint.word,h.settings.target,h.settings.waypoint.threshold]);assert.deepEqual(words,[...new Set(words)].sort());for(const w of words){assert.equal(spellingIdentity(w),w);assert(!isBlockedPlayWord(w));}entries+=words.length;if(words.length)nonempty++;}
assert.equal(entries,10231);assert.equal(nonempty,555);
const newFiles=['static/dogleg-followup.mjs','static/dogleg-placement-catalogue.mjs','static/dogleg-placement-data.mjs','static/dogleg-placement.mjs'];
const published=new Set(execFileSync('git',['ls-tree','-r','--name-only',baseline,'--','static'],{encoding:'utf8'}).trim().split('\n'));
const discovered=execFileSync('git',['ls-files','--cached','--others','--exclude-standard','--','static'],{encoding:'utf8'}).trim().split('\n');assert.deepEqual([...new Set(discovered.filter(p=>!published.has(p)))].sort(),newFiles);
for(const [, ,dogleg,, ,words]of data.holes){if(dogleg==='interest'){assert(!words.includes('realize'));assert(!words.includes('group'));}if(dogleg==='core')assert(!words.includes('well'));if(dogleg==='capital')assert(!words.includes('provide'));}
const changed=execFileSync('git',['diff',baseline,'--name-only','--','static'],{encoding:'utf8'}).trim().split('\n').filter(Boolean),functional=new Set(['static/engine.mjs','static/semantic-analysis.mjs','static/cleverness-playtest-data.mjs','static/waypoint-map.mjs']);for(const p of changed)if(!functional.has(p)&&!newFiles.includes(p))assert.equal(unversion(fs.readFileSync(p,'utf8')),unversion(prior(p)),'Only module-cache identifiers may change: '+p);
for(const p of ['static/public-manifest.mjs','static/daily-manifest.mjs','static/example-routes.mjs','static/playable-vocabulary.mjs','static/combined-cleverness/release.mjs','static/cleverness-score-config.mjs'])assert.equal(fs.readFileSync(p,'utf8'),prior(p),'Frozen '+p);
console.log(JSON.stringify({passed:true,baseline,holes:914,nonempty,entries,data:id,scorerUnchanged:true,examplesUnchanged:true}));
