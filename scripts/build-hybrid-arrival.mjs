/** Build/check the complete standard collection with authoritative one-shot replays. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {evaluateHybridArrival} from '../static/hybrid-arrival-evaluator.mjs';
import {PAIR_HYBRID_POLICY_VERSION as HYBRID_POLICY_VERSION,pairHybridSettings as hybridSettings} from '../static/hybrid-arrival-policy.mjs';
// The documented public check uses complete current-rule certification once the
// unified policy is released. Preserve the older additive check below for its
// historical policy; do not relabel or rebuild its frozen input bindings.
if(process.argv.includes('--check')&&HYBRID_POLICY_VERSION==='hybrid-arrival-policy-v3-unified-pairs'){await import('./check-unified-pairs-release.mjs');process.exit(0);}
// Retained v1 holes keep their exact thresholds; validate their additive v2 proof.
if(process.argv.includes('--check')){const {hybridCatalogue}=await import('../static/hybrid-arrival-catalogue.mjs');if(hybridCatalogue.version==='hybrid-arrival-policy-v1'){await import('./verify-arrival-release.mjs');process.exit(0);}}
const check=process.argv.includes('--check'),dir='reports/hybrid-arrival-release/',read=f=>JSON.parse(fs.readFileSync(dir+f)),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
fs.mkdirSync(dir,{recursive:true});
const current=(await import('../static/public-manifest.mjs')).dailyManifest;
const old=process.argv.includes('--initial')&&fs.existsSync(dir+'previous-public.json')?read('previous-public.json'):current;
if(!check&&!fs.existsSync(dir+'previous-public.json'))fs.writeFileSync(dir+'previous-public.json',JSON.stringify(old,null,2)+'\n');
const modelConfig=JSON.parse(fs.readFileSync('static/model/config.json'));
const files=['static/arrival-pairs.mjs','static/arrival-pair-data.mjs','static/engine.mjs','static/hybrid-arrival-evaluator.mjs','static/hybrid-arrival-policy.mjs','static/contact-adjustments.mjs','static/contact-pair-table.mjs','static/contact-recognized-pairs.mjs','static/playable-vocabulary.mjs','static/spelling-equivalence.mjs','static/word-families.mjs','static/model/config.json','static/vocabulary-release.mjs',...['vector_fallback','words_file','hub_file'].map(k=>'static/model/'+modelConfig[k])];
assert.equal(sha('static/model/'+modelConfig.vector_fallback),modelConfig.vector_sha256,'Vector bytes do not match the declared model');assert.equal(sha('static/model/'+modelConfig.hub_file),modelConfig.hub_sha256);
if(process.argv.includes('--bind-data')){
 const {hybridCatalogue:c}=await import('../static/hybrid-arrival-catalogue.mjs');for(const[f,hash]of Object.entries(c.bindings))assert.equal(sha(f),hash,'Cannot extend bindings after an existing input changed');
 c.bindings=Object.fromEntries(files.map(f=>[f,sha(f)]));fs.writeFileSync('static/hybrid-arrival-catalogue.mjs','/** Frozen offline eligibility certificates. Rebuild with scripts/build-hybrid-arrival.mjs. */\nexport const hybridCatalogue='+JSON.stringify(c)+';\n');
 const summary=read('summary.json');summary.bindings=c.bindings;fs.writeFileSync(dir+'summary.json',JSON.stringify(summary,null,2)+'\n');console.log('Extended unchanged certificate bindings to actual model bytes.');process.exit(0);
}
const bindings=Object.fromEntries(files.map(f=>[f,sha(f)])),{e,config}=loadResearchModel(),original=e.cosine.bind(e);
const existing=check?(await import('../static/hybrid-arrival-catalogue.mjs')).hybridCatalogue:null;
if(check)assert.deepEqual(existing.bindings,bindings,'Hybrid certificates are stale; rebuild and review withdrawals');
const collection=check?(await import('../static/public-manifest.mjs')).dailyManifest:archive,rows={},withdrawals=[];
let i=0;for(const h of collection.holes){
 const cache=new Map();e.cosine=(a,b)=>{const k=a<b?a+'|'+b:b+'|'+a;if(!cache.has(k))cache.set(k,original(a,b));return cache.get(k);};
 const c=evaluateHybridArrival(e,h.settings);e.cosine=original;
 if(check){assert.equal(c.allowed,true,h.id+' fails hybrid eligibility');assert.deepEqual(c,existing.holes[h.id],h.id+' certificate mismatch');assert.deepEqual(h.settings.dogleg_finish_rule,c.rule,h.id+' has wrong finishing threshold');}
 rows[h.id]=c;if(++i%100===0)console.log(`${check?'Verified':'Audited'} ${i}/${collection.holes.length}`);
}
if(check){console.log('Hybrid release gate passed:',i,'public holes, exact rule/data bindings and zero direct albatrosses.');process.exit(0);}
const holes=old.holes.flatMap((h,index)=>{
 const c=rows[h.id];if(!c?.allowed){withdrawals.push({id:h.id,previousNumber:index+1,words:[h.settings.start,h.settings.waypoint.word,h.settings.target],...c});return [];}
 return [{...h,settings:{...hybridSettings(h.settings),dogleg_finish_rule:c.rule}}];
});
const catalogue={version:HYBRID_POLICY_VERSION,model:config.vector_sha256,bindings,holes:rows};
fs.writeFileSync('static/hybrid-arrival-catalogue.mjs','/** Frozen offline eligibility certificates. Rebuild with scripts/build-hybrid-arrival.mjs. */\nexport const hybridCatalogue='+JSON.stringify(catalogue)+';\n');
const manifest={...old,view:'hybrid-arrival-v2',hybridPolicy:HYBRID_POLICY_VERSION,entryHoleId:holes.some(h=>h.id===old.entryHoleId)?old.entryHoleId:holes[0]?.id,holes};assert.ok(manifest.entryHoleId);
fs.writeFileSync('static/public-manifest.mjs','/** Hybrid-certified curated view; permanent historical definitions remain archived. */\nexport const dailyManifest='+JSON.stringify(manifest)+';\n');
if(process.argv.includes('--initial')||!fs.existsSync(dir+'initial-public-ids.json'))fs.writeFileSync(dir+'initial-public-ids.json',JSON.stringify(holes.map(h=>h.id),null,2)+'\n');
fs.writeFileSync(dir+'withdrawals.json',JSON.stringify(withdrawals,null,2)+'\n');
fs.writeFileSync(dir+'summary.json',JSON.stringify({version:HYBRID_POLICY_VERSION,archiveCount:archive.holes.length,archiveAccepted:Object.values(rows).filter(c=>c.allowed).length,previousPublic:old.holes.length,publicAccepted:holes.length,publicWithdrawn:withdrawals.length,entryHoleId:manifest.entryHoleId,bindings},null,2)+'\n');
console.log('Built hybrid public collection:',holes.length,'accepted;',withdrawals.length,'withdrawn.');
