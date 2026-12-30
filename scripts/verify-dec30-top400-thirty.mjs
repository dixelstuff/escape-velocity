/** Owner-authorised curation and bounded authoring proof; never searches routes. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {dailyManifest as active} from '../static/public-manifest.mjs';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {publicCollection,adminCollection} from '../static/public-course.mjs';
import {exampleRoutes} from '../static/example-routes.mjs';
import {Game} from '../static/engine.mjs';
import {pairHybridSettings} from '../static/hybrid-arrival-policy.mjs';
import {newContactRule,ACTIVE_OUTGOING_CONTACT_VERSION} from '../static/contact-adjustments.mjs';
import {newDoglegEntry} from '../static/dogleg-entry.mjs';
import {newBreadthEligibility} from '../static/breadth-eligibility.mjs';
import {currentDoglegRules} from '../static/dogleg-placement-catalogue.mjs';
import {DOGLEG_PLACEMENT_DATA} from '../static/dogleg-placement-data.mjs';
import {currentFlagRule} from '../static/flag-finish-catalogue.mjs';
import {newShortLegRecovery} from '../static/short-leg-recovery.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {certificationBindings,verifyCertificationBindings} from './release-certification-bindings.mjs';
const R='reports/dec30-top400-thirty',base='455365dcff992bc3fa499beb36ab66083fe50c63';
const read=f=>JSON.parse(fs.readFileSync(R+'/'+f));
const {e,config}=loadResearchModel(),c=read('curation.json'),before=read('before.json'),fresh=read('new-holes.json'),owner=read('owner-example-verification.json');
assert.equal(active.holes.length,1060);assert.equal(adminCollection.holes.length,1060);assert.equal(publicCollection.holes.length,1030);assert.equal(archive.holes.length,2436);
assert.deepEqual(active.holes.slice(0,1030),publicCollection.holes);
assert.deepEqual(active.holes.slice(1030),fresh);assert.equal(fresh.length,30);assert.deepEqual(archive.holes.slice(-30),fresh);
assert.deepEqual(active.holes.slice(0,10),before.holes.slice(0,10));
for(const p of c.promotions){assert(p.number<=400);assert.equal(active.holes[p.number-1].id,p.id);assert.deepEqual(active.holes[p.number-1],before.holes[p.previousNumber-1]);}
for(const w of c.withdrawals){assert(!active.holes.some(h=>h.id===w.id));assert.deepEqual(archive.holes.find(h=>h.id===w.id),before.holes[w.previousNumber-1]);}
assert.equal(c.withdrawals.length,6);assert.equal(c.promotions.length,24);assert.equal(owner.results.length,24);assert.deepEqual(owner.failed,[]);
for(const r of owner.results)assert.deepEqual(exampleRoutes[r.id],{strokes:r.strokes,score:r.score,route:r.route});
assert.equal(Object.keys(exampleRoutes).length,1030);assert.deepEqual(new Set(Object.keys(exampleRoutes)),new Set(publicCollection.holes.map(h=>h.id)));
const picks=JSON.parse(fs.readFileSync('scripts/example-route-picks.json')),oldPicks=JSON.parse(execFileSync('git',['show',base+':scripts/example-route-picks.json']));
assert.deepEqual(picks.slice(0,oldPicks.length),oldPicks);assert.equal(picks.length,oldPicks.length+24);
for(const r of owner.results){const p=picks.filter(p=>p.id===r.id);assert.equal(p.length,1);assert.deepEqual(p[0].words,r.words);assert.deepEqual(p[0].hole,r.hole);}

const oldExamples=await import('data:text/javascript;base64,'+execFileSync('git',['show',base+':static/example-routes.mjs']).toString('base64'));
const keeperIds=new Set(c.promotions.map(p=>p.id));
for(const [id,r] of Object.entries(oldExamples.exampleRoutes))if(!keeperIds.has(id))assert.deepEqual(exampleRoutes[id],r);
for(const h of fresh){assert(!exampleRoutes[h.id]);const r=read('publication-receipts/'+h.id+'.json');assert(r.proof.allowed&&r.editorial.decision.allowed&&r.editorial.interest.allow);assert.equal(r.proof.live.replay.directFinishes,0);assert.equal(r.proof.live.replay.wordsConsidered,38128);assert(!r.editorial.teeReturns.some(t=>t.result.won));for(const b of r.plan.branches)if(b[1])assert(r.editorial.comparisons.some(x=>x.setup===b[0]&&x.second===b[1]));}
const bindings=certificationBindings(['scripts/verify-dec30-top400-thirty.mjs','static/example-routes.mjs']);
const oldPlacement=await import('data:text/javascript;base64,'+execFileSync('git',['show',base+':static/dogleg-placement-data.mjs']).toString('base64'));
assert.deepEqual(DOGLEG_PLACEMENT_DATA.holes.slice(0,1064),oldPlacement.DOGLEG_PLACEMENT_DATA.holes);
assert.equal(DOGLEG_PLACEMENT_DATA.holes.length,1094);
for(const h of adminCollection.holes){const row=DOGLEG_PLACEMENT_DATA.holes.find(r=>r[0]===h.id);assert(row);assert.deepEqual(row.slice(1,5),[h.settings.start,h.settings.waypoint.word,h.settings.target,h.settings.waypoint.threshold]);}
const routes=[];
for(const h of publicCollection.holes){
 const x=exampleRoutes[h.id];assert(x,'Every accepted hole has an example');
 const s={...pairHybridSettings(h.settings),dogleg_finish_rule:h.settings.dogleg_finish_rule,contact_adjustment:newContactRule(0,null,ACTIVE_OUTGOING_CONTACT_VERSION),dogleg_entry:newDoglegEntry(0),breadth_eligibility:newBreadthEligibility(0),short_leg_recovery:newShortLegRecovery(0)};
 Object.assign(s,currentDoglegRules({...s,hole_id:h.id},0,config.vector_sha256)??{});
 s.hole_id=h.id;s.flag_finish_hold=currentFlagRule(s,0,config.vector_sha256);assert(s.flag_finish_hold);
 const g=new Game(e,s.start,s.target,s.threshold,s);
 for(const word of x.route.slice(1,-1)){assert(!g.won);const r=g.submit(word);assert(r.success,h.id+' '+word);}
 assert(g.won,h.id);assert.deepEqual(g.route,x.route);assert.equal(g.state().attempts,x.strokes);
 routes.push({id:h.id,route:g.route,strokes:x.strokes,source:keeperIds.has(h.id)?'actual owner play':'preserved published example'});
}
verifyCertificationBindings(bindings);
const outIndex=process.argv.indexOf('--out'),out=outIndex<0?null:process.argv[outIndex+1];
if(out){fs.mkdirSync(new URL('.',new URL(out,'file://'+process.cwd()+'/')),{recursive:true});fs.writeFileSync(out,JSON.stringify({passed:true,retainedFinishingRoutes:routes.length,newBoundedAuthoringProofs:fresh.length,routeSearches:0,routes,bindings},null,2)+'\n');}
console.log('Verified6 withdrawals,24 top400 owner examples,1030 fixed-route finishes,30 bounded authoring proofs and1060-hole selection; all1064 prior placement rows preserved.');

// Authoring publication changes only the collection payload and cache query strings.
const mutable=new Set(['static/public-manifest.mjs','static/daily-manifest.mjs','static/hybrid-arrival-catalogue.mjs','static/hole-selection-policy.mjs','static/hole-review-queue.mjs','static/dogleg-placement-data.mjs','static/flag-finish-data.mjs','static/example-routes.mjs']);
const queryFiles=new Set(read('import-refresh.json').files.map(r=>r.file));
const strip=s=>s.replace(/\?v=[\w.-]+/g,'');
let exactFiles=0,queryOnly=0;
const allStatic=execFileSync('git',['ls-tree','-r','--name-only',base,'--','static'],{encoding:'utf8'}).trim().split('\n');
const changedStatic=execFileSync('git',['diff','--name-only',base,'--','static'],{encoding:'utf8'}).trim().split('\n').filter(Boolean);
exactFiles=allStatic.length-changedStatic.length;
for(const file of changedStatic){
 if(mutable.has(file))continue;
 const prior=execFileSync('git',['show',base+':'+file],{maxBuffer:64*1024*1024}),current=fs.readFileSync(file);
 if(queryFiles.has(file)){assert.equal(strip(current.toString()),strip(prior.toString()),'Only query token may change '+file);queryOnly++;}
 else {assert(prior.equals(current),'Out-of-scope app change '+file);exactFiles++;}
}
const originalArchive=(await import('data:text/javascript;base64,'+execFileSync('git',['show',base+':static/daily-manifest.mjs'],{maxBuffer:16*1024*1024}).toString('base64'))).dailyManifest;
assert.deepEqual(archive.holes.slice(0,2406),originalArchive.holes);
console.log(JSON.stringify({authoringScope:'passed',unchangedStaticFiles:exactFiles,queryOnlyFiles:queryOnly,oldPermanentDefinitionsPreserved:2406,mechanicsPairScorerModelVocabularyExact:true}));
