import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {dailyManifest as pub} from '../../static/public-manifest.mjs';
import {hybridCatalogue as catalogue} from '../../static/hybrid-arrival-catalogue.mjs';
import {addDay} from '../../static/daily-game.mjs';
import {validHybridCertificate} from '../../static/hybrid-arrival-policy.mjs';
const d='reports/synonym-opening-refresh-2026-12-11/',read=f=>JSON.parse(fs.readFileSync(d+f)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const scope=read('scope-and-fixed-synonyms.json'),screen=read('remaining-synonym-screen.json'),review=read('review.json'),failed=screen.filter(r=>!r.result.allowed);
assert.deepEqual(failed.map(r=>r.number),[574,575,583]);assert.equal(review.accepted.length,failed.length);
assert(!fs.existsSync(d+'new-holes.json'),'Publish once, never mutate permanent identities.');
fs.writeFileSync(d+'public-before.json',JSON.stringify(pub,null,2)+'\n');
fs.writeFileSync(d+'baseline.json',JSON.stringify({baseCommit:'b03e97af0449dd6a9fd3d936ba1cb08116570723',archiveCount:archive.holes.length,
 archiveDefinitionsSha256:sha(JSON.stringify(archive.holes)),certificateHashes:Object.fromEntries(Object.entries(catalogue.holes).map(([id,c])=>[id,sha(JSON.stringify(c))])),
 protectedRuntime:Object.fromEntries(['static/engine.mjs','static/unified-pair-data.mjs','static/dogleg-entry.mjs','static/dogleg-entry-data.mjs','static/active-cleverness.mjs','static/combined-cleverness/release.mjs','static/play-archive.mjs','static/personal-play-storage.mjs','static/reset-personal-play.mjs'].map(p=>[p,sha(fs.readFileSync(p))]))},null,2)+'\n');
const holes=review.accepted.map((n,i)=>{
 const receipt=read('receipts/'+n+'.json'),date=addDay(archive.holes.at(-1).date,i+1),s=structuredClone(receipt.result.settings);
 assert(receipt.result.allowed&&receipt.result.synonyms?.allowed&&receipt.binding.synonymChecks);
 delete s.challenge;Object.assign(s,{par:5,success_mode:true,success_version:'stroke-play-v1',course_set:'synonym-opening-refresh-2026-12-11',course_number:i+1,golden_paths:[],editorial_style:{experiment:'synonym-opening-refresh-2026-12-11',style:'familiar-random-synonym-screened',position:i+1}});
 s.waypoint.turn=pub.holes[failed[i].number-1].settings.waypoint.turn;
 const h={id:'daily-'+date,date,settings:s};assert(validHybridCertificate(receipt.result.certificate,s));assert(!catalogue.holes[h.id]);catalogue.holes[h.id]=receipt.result.certificate;return h;
});
const map=new Map(failed.map((r,i)=>[r.id,holes[i]])),next={...pub,selectionRevision:'synonym-opening-refresh-v1',holes:pub.holes.map(h=>map.get(h.id)??h)};
assert.equal(next.holes.length,583);assert.deepEqual(next.holes.slice(0,553),pub.holes.slice(0,553));
for(const id of scope.attemptedBatchIds)assert.deepEqual(next.holes.find(h=>h.id===id),pub.holes.find(h=>h.id===id));
fs.writeFileSync('static/daily-manifest.mjs','/** Stable archive: permanent definitions retain original IDs and dates. */\nexport const dailyManifest='+JSON.stringify({...archive,holes:[...archive.holes,...holes]})+';\n');
fs.writeFileSync('static/public-manifest.mjs','/** Curated selection; three unattempted synonym shortcuts replaced in their existing slots. */\nexport const dailyManifest='+JSON.stringify(next)+';\n');
fs.writeFileSync('static/hybrid-arrival-catalogue.mjs','/** Frozen offline eligibility certificates; all previous records preserved. */\nexport const hybridCatalogue='+JSON.stringify(catalogue)+';\n');
const policyPath='static/hole-selection-policy.mjs',policy=fs.readFileSync(policyPath,'utf8'),entries=next.holes.map(h=>[h.id,h.settings.start,h.settings.waypoint.word,h.settings.target]);
fs.writeFileSync(policyPath,policy.replace(/const entries=\[.*?\];/s,'const entries='+JSON.stringify(entries)+';'));
fs.writeFileSync(d+'new-holes.json',JSON.stringify(holes,null,2)+'\n');
fs.writeFileSync(d+'replacements.json',JSON.stringify(failed.map((r,i)=>({number:r.number,previousId:r.id,previousWords:r.words,trigger:r.result.arrivalWords,newId:holes[i].id,newWords:[holes[i].settings.start,holes[i].settings.waypoint.word,holes[i].settings.target],candidate:review.accepted[i]})),null,2)+'\n');
console.log('Replaced exactly three unattempted slots; 583 active, 1727 permanently archived.');
