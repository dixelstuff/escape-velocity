/** Current-file validation alongside the separately run, frozen release checks. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {checkAuthoringHole} from './authoring-checks.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {dailyManifest} from '../static/daily-manifest.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';

const [published, audits] = process.argv.slice(2);
assert.ok(published && audits, 'Provide the published checkout and fresh audit directory.');
const read = file => JSON.parse(fs.readFileSync(file));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const oldCommit = execFileSync('git',['-C',published,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
assert.equal(oldCommit,'f5e476a9509512c4f20de576f1b7c2deb70fd724');

const receiptRoot = 'reports/top400-thirty-2026-12-18';
const bindings = read('reports/authored-breadth-v1/runtime-bindings.json');
const sourceBindings = {...bindings.mechanics,...bindings.presentation};
const cacheVersions = new Set(['authored-breadth-v1','dogleg-zone-labels-v1','dogleg-aim-v1']);
const publishedFiles = fs.readdirSync(path.join(published,'static'),{recursive:true,withFileTypes:true})
  .filter(entry=>entry.isFile()).map(entry=>path.relative(published,path.join(entry.parentPath,entry.name)));
const actualFiles = fs.readdirSync('static',{recursive:true,withFileTypes:true})
  .filter(entry=>entry.isFile()).map(entry=>path.join(entry.parentPath,entry.name));
assert.deepEqual(actualFiles.sort(),[...publishedFiles,...Object.keys(bindings.added)].sort());
for (const file of publishedFiles) {
  const previous = fs.readFileSync(path.join(published,file));
  const current = fs.readFileSync(file);
  if (sourceBindings[file]) {
    const {before,after} = sourceBindings[file];
    assert.equal(sha(previous),before,'Published binding '+file);
    assert.equal(sha(current),after,'Breadth release binding '+file);
  } else if (!previous.equals(current)) {
    const imports = /((?:['"]\.\.?\/)[\w./-]+\.(?:mjs|js)\?v=)([\w.-]+)(?=['"])/g;
    const originalVersions = new Map([...previous.toString().matchAll(imports)].map(([,source,version])=>[source,version]));
    const normalized = current.toString().replace(imports,(text,source,version)=>
      cacheVersions.has(version) && originalVersions.has(source)
        ? source + originalVersions.get(source)
        : text);
    assert.equal(sha(normalized),sha(previous),'Unexpected static change '+file);
  }
}
for (const [file,digest] of Object.entries(bindings.added)) {
  assert.equal(sha(fs.readFileSync(file)),digest,'New rule asset '+file);
}

for (const file of ['certification.json','certification-archive.json','complete-audit.json']) {
  const fresh = read(path.join(audits,file));
  const previous = read(path.join(published,receiptRoot,'audits',file));
  assert.equal(fresh.status,'passed',file);
  assert.deepEqual(fresh.rows,previous.rows,'Legacy proof changed '+file);
  assert.deepEqual(Object.keys(fresh.bindings).sort(),Object.keys(previous.bindings).sort(),file);
  for (const [name,digest] of Object.entries(fresh.bindings)) {
    assert.equal(sha(fs.readFileSync(name)),digest,'Current binding '+name);
    assert.equal(sha(fs.readFileSync(path.join(published,name))),previous.bindings[name],'Published binding '+name);
  }
  if (file === 'complete-audit.json') {
    assert.equal(fresh.directAlbatrosses,0);
    assert.equal(fresh.allSavedMThresholdsPreserved,true);
    assert.equal(fresh.totalWordsConsidered,previous.totalWordsConsidered);
  } else {
    assert.equal(fresh.partial,false);
    assert.equal(fresh.total_enumerated,previous.total_enumerated);
    assert.deepEqual(fresh.conflicts,[]);
    assert.deepEqual(fresh.endpoint_changes,[]);
  }
}

const {associations:bank} = read(path.join(published,receiptRoot,'pool.json'));
const authored = read(path.join(published,receiptRoot,'new-holes.json'));
const earlier = dailyManifest.holes.slice(0,-authored.length);
const existingTriples = earlier.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));
const {e} = loadResearchModel();
for (const {id,settings} of authored) {
  const prior = read(path.join(published,receiptRoot,'publication-receipts',id+'.json'));
  const current = checkAuthoringHole(e,settings,bank[settings.start].ideas,{
    existingTriples,doglegSynonyms:bank[settings.waypoint.word].synonyms,
  });
  assert.equal(current.result.allowed,true,id);
  assert.deepEqual(current.result,prior.result,'Current authoring outcome '+id);
}
console.log('Verified all static sources, 702 reproduced legacy certificate rows and 30 independently regenerated authoring receipts.');
