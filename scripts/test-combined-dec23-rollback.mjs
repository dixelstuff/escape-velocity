/** Compatibility reader preflight, using a disposable copy; never rewrites the candidate. */
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';
import {createBrowserClient} from '../static/engine.mjs';import {dailyManifest} from '../static/public-manifest.mjs';
const R='reports/combined-outgoing-stats-pair-cleanup-2026-12-23',sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'wg-compatible-reader-'));fs.mkdirSync(path.join(dir,'static'));
for(const name of fs.readdirSync('static'))if(name!=='engine.mjs')fs.symlinkSync(path.resolve('static',name),path.join(dir,'static',name));
const source=fs.readFileSync('static/engine.mjs','utf8'),needle='return doglegEntryEligible(state)?ACTIVE_OUTGOING_CONTACT_VERSION:CONTACT_ADJUSTMENT_VERSION;';assert.equal(source.split(needle).length,2);
fs.writeFileSync(path.join(dir,'static/engine.mjs'),source.replace(needle,"return doglegEntryEligible(state)?'frequency-phrases-v15':CONTACT_ADJUSTMENT_VERSION;"));
const previousFetch=globalThis.fetch;globalThis.fetch=async url=>new Response(fs.readFileSync(new URL(url)));
try{
 const current=await createBrowserClient({progressive:false}),h=dailyManifest.holes[0],settings={...h.settings,challenge:{version:'stroke-play-v1',id:h.id,par:5,attempt:1,unlimited:true}};
 await current.request('new',settings);const saved=(await current.request('submit',{word:'judge'})).state;assert.equal(saved.contact_adjustment.version,'frequency-phrases-v17');
 const {createBrowserClient:rollbackClient}=await import(pathToFileURL(path.join(dir,'static/engine.mjs'))),rollback=await rollbackClient({progressive:false});
 const fresh=(await rollback.request('new',settings)).state;assert.equal(fresh.contact_adjustment.version,'frequency-phrases-v15');
 assert.deepEqual((await rollback.request('restore',{state:saved})).state,saved);
 assert.deepEqual(rollback.retryNow(saved,0,2).state.contact_adjustment,saved.contact_adjustment);
 assert.deepEqual(rollback.retryNow(saved,saved.history.length,3).state.contact_adjustment,saved.contact_adjustment);
 await rollback.request('restore',{state:saved});const won=(await rollback.request('submit',{word:'evidence'})).state;assert(won.won);assert.deepEqual(won.history.slice(0,saved.history.length),saved.history);assert.deepEqual(won.route,['character','judge','evidence','frame']);
 const files=['static/engine.mjs','static/contact-adjustments.mjs','static/outgoing-support-curve.mjs','static/unified-pairs.mjs','static/unified-pair-data.mjs','static/unified-pair-data-v9.mjs','static/pair-membership-exclusions.mjs'];
 const result={passed:true,freshRollbackRule:'frequency-phrases-v15',restoredRule:'frequency-phrases-v17',teeRetryPreservesSavedVersion:true,prefixPreserved:true,continuedToFinish:true,route:won.route,bindings:Object.fromEntries(files.map(p=>[p,sha(p)])),disposableReaderSha256:sha(path.join(dir,'static/engine.mjs')),scope:'Native browser-client compatible-reader preflight. Not a rendered or deployed rollback package; data/readers must remain available and caches/release bindings must be rebuilt for a production rollback.'};
 fs.writeFileSync(R+'/rollback-reader.json',JSON.stringify(result,null,2)+'\n');console.log('Saved v17 restored, tee/prefix retained and completed with compatible rollback reader; fresh exploration v15.');
}finally{globalThis.fetch=previousFetch;fs.rmSync(dir,{recursive:true,force:true});}
