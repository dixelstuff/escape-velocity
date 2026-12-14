import assert from 'node:assert/strict';import crypto from 'node:crypto';import {assertPairReleaseScope} from '../scripts/pair-selection-scope.mjs';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),old=Buffer.from("import x from './data.mjs?v=v7';\nexport const immutable=1;\n"),fresh=Buffer.from(old.toString().replace('v=v7','v=selection'));
function run(path,current,{baseline=old,expected=sha(old),mode='cache-imports-only',version='authorised-hole-selection-overlay-v1',currentSha=sha(current),commands}={}){const overlay={version,addedWorkflowCommands:commands,files:{[path]:{baseline:'frozen',currentSha256:currentSha,mode}}};return assertPairReleaseScope(path,expected,overlay,p=>p==='frozen'?baseline:current);}
assertPairReleaseScope('static/engine.mjs',sha(old),null,()=>old);
run('static/app.js',fresh);run('static/public-manifest.mjs',Buffer.from('approved new selection'),{mode:'selection-only'});
assert.throws(()=>assertPairReleaseScope('static/app.js',sha(old),null,()=>fresh),/Unapproved/);
assert.throws(()=>run('static/engine.mjs',fresh),/Only cache/);
assert.throws(()=>run('static/unified-pair-data.mjs',fresh,{mode:'selection-only'}),/No pair data/);
assert.throws(()=>run('static/app.js',Buffer.from(fresh.toString().replace('immutable=1','immutable=2'))),/Executable change/);
assert.throws(()=>run('static/app.js',fresh,{currentSha:sha(old)}),/Stale selection/);
assert.throws(()=>run('static/app.js',fresh,{baseline:Buffer.from('altered frozen source')}),/baseline changed/);
assert.throws(()=>run('static/app.js',fresh,{version:'unknown'}));
const commands=['node tests/test_familiar_forward_thirty.mjs','node tests/test_pair_selection_scope.mjs'],workflow=Buffer.from('run: |\n          node retained-check.mjs\n'),added=Buffer.from(workflow.toString()+commands.map(c=>'          '+c+'\n').join(''));
run('.github/workflows/pages.yml',added,{baseline:workflow,expected:sha(workflow),mode:'workflow-additive',commands});
assert.throws(()=>run('.github/workflows/pages.yml',Buffer.from(added.toString().replace('          node retained-check.mjs\n','')),{baseline:workflow,expected:sha(workflow),mode:'workflow-additive',commands}),/Prior workflow/);
console.log('Pair selection scope: exact frozen files and bound cache/selection overlays pass; engine/data edits, stale hashes, altered baselines, missing overlay and removed workflow checks all fail.');

const newer=['node tests/test_superlative_thirty.mjs'];
run('.github/workflows/pages.yml',Buffer.from(workflow.toString()+newer.map(c=>'          '+c+'\n').join('')),{baseline:workflow,expected:sha(workflow),mode:'workflow-additive',commands:newer});
assert.throws(()=>run('.github/workflows/pages.yml',added,{baseline:workflow,expected:sha(workflow),mode:'workflow-additive',commands:['node scripts/remove-checks.mjs']}),/Only additive/);
assert.throws(()=>run('.github/workflows/pages.yml',added,{baseline:workflow,expected:sha(workflow),mode:'workflow-additive',commands:['node tests/test_pair_selection_scope.mjs','node tests/test_pair_selection_scope.mjs']}));
