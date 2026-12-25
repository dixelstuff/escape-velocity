/** Enforce the approved fresh-input scope against the exact published collection. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {BLOCKED_PLAY_WORDS,FROZEN_PROOF_BLOCKED_WORDS,NEWLY_BLOCKED_PLAY_WORDS,isBlockedPlayWord,isBlockedProofWord} from '../static/playable-vocabulary.mjs';
import {publicCollection,adminCollection} from '../static/public-course.mjs';
import {dailyManifest} from '../static/daily-manifest.mjs';
import {exampleRoutes} from '../static/example-routes.mjs';
const root='reports/vocabulary-app-release-2026-12-25',base='9bf849e8f93d6211e0c06c29f8348ef7331f87ed';
const read=p=>JSON.parse(fs.readFileSync(p)),sha=b=>createHash('sha256').update(b).digest('hex');
const prior=p=>execFileSync('git',['show',base+':'+p],{maxBuffer:32*1024*1024});
const manifest=read(root+'/patch-manifest.json'),block=read(root+'/blocklist.json'),fixture=read('tests/vocabulary-cleanup-20261225.json');
assert.equal(sha(fs.readFileSync('tests/vocabulary-cleanup-20261225.json')),manifest.files.find(f=>f.path==='tests/vocabulary-cleanup-20261225.json').newSha256);
assert.deepEqual(NEWLY_BLOCKED_PLAY_WORDS,block.newBlockedWords);
assert.deepEqual(BLOCKED_PLAY_WORDS,fixture.totalBlockedWords);
assert.deepEqual(FROZEN_PROOF_BLOCKED_WORDS,fixture.legacyBlockedWords);
assert.equal(NEWLY_BLOCKED_PLAY_WORDS.length,99);assert.equal(new Set(NEWLY_BLOCKED_PLAY_WORDS).size,99);assert.equal(BLOCKED_PLAY_WORDS.length,119);
assert(NEWLY_BLOCKED_PLAY_WORDS.includes('benjamin'));
for(const w of NEWLY_BLOCKED_PLAY_WORDS){assert(isBlockedPlayWord(' '+w.toUpperCase()+' '));assert(!isBlockedProofWord(w));}
for(const w of fixture.retainedControls)assert(!isBlockedPlayWord(w));
const runtime=['static/app.js','static/engine.mjs','static/hybrid-arrival-evaluator.mjs','static/index.html','static/opening-hole.mjs','static/playable-vocabulary.mjs'];
assert.deepEqual(execFileSync('git',['diff',base,'--name-only','--','static'],{encoding:'utf8'}).trim().split('\n').filter(Boolean).sort(),runtime);
for(const p of ['static/engine.mjs','static/hybrid-arrival-evaluator.mjs','static/playable-vocabulary.mjs'])assert.equal(sha(fs.readFileSync(p)),manifest.files.find(f=>f.path===p).newSha256,p);
const tag='vocabulary-cleanup-dec25-v1';
for(const p of ['static/app.js','static/index.html','static/opening-hole.mjs']){
 let expected=prior(p).toString();
 if(p==='static/app.js')expected=expected.replace('./engine.mjs?v=combined-dec23-v1','./engine.mjs?v='+tag);
 else if(p==='static/opening-hole.mjs')expected=expected.replace('./app.js?v=dec25-top600-v1','./app.js?v='+tag);
 else for(const f of ['opening-hole.mjs','app.js'])expected=expected.replace(f+'?v=dec25-top600-v1',f+'?v='+tag);
 assert.equal(fs.readFileSync(p,'utf8'),expected,p+' only approved cache chain');
}
assert.equal(publicCollection.holes.length,884);assert.equal(adminCollection.holes.length,914);assert.equal(dailyManifest.holes.length,2256);assert.equal(Object.keys(exampleRoutes).length,884);
for(const h of dailyManifest.holes)for(const w of [h.settings.start,h.settings.target,h.settings.waypoint?.word].filter(Boolean))assert(!NEWLY_BLOCKED_PLAY_WORDS.includes(w),'Endpoint collision '+h.id);
for(const x of Object.values(exampleRoutes))for(const w of x.route)assert(!NEWLY_BLOCKED_PLAY_WORDS.includes(w),'Example collision');
const pool=read('authoring/word-pool.json').pool;for(const w of pool)assert(!NEWLY_BLOCKED_PLAY_WORDS.includes(w),'Authoring pool collision');
console.log('Exact 99-word vocabulary release verified; 884 public / 914 admin / 2256 definitions and all examples unchanged; six runtime files only.');
