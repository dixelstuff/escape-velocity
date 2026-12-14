/** Preserve frozen pair-release code/data while allowing an explicitly bound
 * later hole-selection overlay. No engine/data/score changes may use this path. */
import crypto from 'node:crypto';import assert from 'node:assert/strict';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const CACHE=new Set(['static/admin-hole-order.mjs','static/app.js','static/daily-game.mjs','static/daily-ui.mjs','static/hybrid-arrival-collection.mjs','static/reset-personal-play.mjs','static/index.html']);
const SELECTION=new Set(['static/public-manifest.mjs','static/daily-manifest.mjs','static/hole-selection-policy.mjs']);
export function assertPairReleaseScope(path,expected,overlay,read){
 const current=read(path);if(sha(current)===expected)return;
 const row=overlay?.files?.[path];assert(row,'Unapproved frozen pair-release scope change: '+path);assert.equal(overlay.version,'authorised-hole-selection-overlay-v1');assert.equal(sha(current),row.currentSha256,'Stale selection overlay '+path);
 const baseline=read(row.baseline);assert.equal(sha(baseline),expected,'Frozen pair-release baseline changed '+path);
 if(row.mode==='cache-imports-only'){
  assert(CACHE.has(path),'Only cache imports may change in an approved dependency');
  const normalize=b=>b.toString().replace(/\?v=[\w.-]+/g,'?v=cache');assert.equal(normalize(current),normalize(baseline),'Executable change beyond cache tokens '+path);
 }else if(row.mode==='selection-only')assert(SELECTION.has(path),'No pair data, engine or scorer mutation is a selection change');
 else if(row.mode==='workflow-additive'){
  assert.equal(path,'.github/workflows/pages.yml');assert(Array.isArray(overlay.addedWorkflowCommands)&&overlay.addedWorkflowCommands.length>0);assert.equal(new Set(overlay.addedWorkflowCommands).size,overlay.addedWorkflowCommands.length);for(const command of overlay.addedWorkflowCommands){assert.match(command,/^node tests\/test_[a-z0-9_]+\.mjs$/,'Only additive test commands are allowed');assert(!baseline.toString().includes('          '+command+'\n'),'An existing check cannot be declared new');}
  let text=current.toString();for(const command of overlay.addedWorkflowCommands){const line='          '+command+'\n';assert.equal(text.split(line).length,2);text=text.replace(line,'');}assert.equal(text,baseline.toString(),'Prior workflow checks must remain exact');
 }else assert.fail('Unsupported scope overlay mode');
}
