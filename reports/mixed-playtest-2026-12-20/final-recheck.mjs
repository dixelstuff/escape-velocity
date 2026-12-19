import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dailyManifest as publicManifest} from '../../static/public-manifest.mjs';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {hybridCatalogue} from '../../static/hybrid-arrival-catalogue.mjs';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {prepareAuthoringPool} from '../../scripts/authoring-pool.mjs';
import {exactCheck} from './exact.mjs';
import {probeBranches,standing} from './context.mjs';
import {holeWords,tripleKey,read} from './screen.mjs';

const folder=new URL('./',import.meta.url);
const raw=f=>fs.readFileSync(new URL(f,folder));
const sha=x=>createHash('sha256').update(x).digest('hex');
const {ordered,designSha256,bankSha256}=read('review.json'), baseline=read('archive-proof.json'), curation=read('curation.json');
const {associations}=read('pool.json'), revisions=read('revisions.json'), holes=read('new-holes.json');
const bank={fresh:associations,revision:{...associations,...revisions.associations}};
const oldArchive=archive.holes.slice(0,-29), {e}=loadResearchModel();
const existing=oldArchive.map(h=>tripleKey(holeWords(h)));
const oldPublic=JSON.parse(execFileSync('git',['show',baseline.base+':static/public-manifest.mjs'],{encoding:'utf8',maxBuffer:8*1024*1024})
  .match(/export const dailyManifest=(.*);/s)[1]).holes;
assert.equal(sha(JSON.stringify(oldArchive)),baseline.archiveDefinitionsSha256);
assert.equal(sha(JSON.stringify(oldPublic)),baseline.publicDefinitionsSha256);
assert.equal(oldArchive.length,2042);
assert.equal(oldPublic.length,763);
assert.deepEqual(prepareAuthoringPool(oldArchive),read('pool.json'));
assert.equal(sha(fs.readFileSync('LEVEL_DESIGN.md')),designSha256);
assert.equal(sha(fs.readFileSync('authoring/word-pool.json')),bankSha256);
assert.equal(sha(JSON.stringify(Object.fromEntries(baseline.originalCertificateIds.map(id=>[id,hybridCatalogue.holes[id]])))),baseline.certificatesSha256);
const withdraw=new Set(curation.withdrawnIds), promote=new Set(curation.promotedIds);
assert.equal(publicManifest.holes.length,786);
assert.deepEqual(publicManifest.holes.slice(-29),holes);
assert.deepEqual(archive.holes.slice(-29),holes);
assert.deepEqual(publicManifest.holes.slice(0,-29).filter(h=>!promote.has(h.id)),oldPublic.filter(h=>!withdraw.has(h.id)&&!promote.has(h.id)));
for(const [i,id] of curation.promotedIds.entries()){
 const position=curation.promotionPositions[i]-1;
 assert(position<500);
 assert.deepEqual(publicManifest.holes[position],oldPublic.find(h=>h.id===id));
}
assert.equal(new Set(archive.holes.map(h=>h.id)).size,2071);
assert.equal(publicManifest.entryHoleId,holes[0].id);
const bindings=Object.fromEntries(['screen.mjs','exact.mjs','context.mjs','context-plans-1.txt','context-plans-2.txt','revisions.json','editorial-shortlist.txt']
  .map(f=>[f,sha(raw(f))]));
fs.mkdirSync(new URL('publication-receipts/',folder));
for(const [i,h] of holes.entries()){
 const row=ordered[i], a=bank[row.kind];
 assert.equal(row.kind,i%3===2?'revision':'fresh');
 assert.deepEqual(holeWords(h),row.words);
 const proof=exactCheck(e,h.settings,a,existing);
 assert(proof.allowed,proof.reasons.join('; '));
 assert.deepEqual(proof.receipt.result.settings,h.settings);
 assert.deepEqual(proof.receipt.result.certificate,hybridCatalogue.holes[h.id]);
 assert.deepEqual(proof.live.replay,row.liveReplay);
 assert.equal(proof.live.replay.directFinishes,0);
 const geometry=standing(e,row.words[1],a[row.words[1]].ideas);
 const context=probeBranches(e,proof.live.settings,row.branches);
 assert.deepEqual(geometry,row.geometry);
 assert.deepEqual(context,row.evidence);
 assert(new Set(context.filter(x=>x.onwardAdvanced).map(x=>x.actualLanding)).size>=2);
 if(row.words.join('|')==='balance|rash|draft')assert.equal(context[0].actualLanding,'decisions');
 fs.writeFileSync(new URL('publication-receipts/'+h.id+'.json',folder),JSON.stringify({proof,bindings,geometry,context},null,0)+'\n',{flag:'wx'});
}
console.log('Final sources reproduce all 29 native receipts and preserve every prior definition and certificate.');
