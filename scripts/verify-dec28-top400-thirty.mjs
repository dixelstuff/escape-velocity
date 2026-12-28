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
const R='reports/dec28-top400-thirty',base='d6eb74ece385770126bd6eecaabcc4cf5b957654';
const read=f=>JSON.parse(fs.readFileSync(R+'/'+f));
const {e,config}=loadResearchModel(),c=read('curation.json'),before=read('before.json'),fresh=read('new-holes.json'),owner=read('owner-example-verification.json');
assert.equal(active.holes.length,1037);assert.equal(adminCollection.holes.length,1037);assert.equal(publicCollection.holes.length,1007);assert.equal(archive.holes.length,2406);
assert.deepEqual(active.holes.slice(0,1007),publicCollection.holes);
assert.deepEqual(active.holes.slice(1007),fresh);assert.equal(fresh.length,30);assert.deepEqual(archive.holes.slice(-30),fresh);
assert.deepEqual(active.holes.slice(0,10),before.holes.slice(0,10));
for(const p of c.promotions){assert(p.number<=400);assert.equal(active.holes[p.number-1].id,p.id);assert.deepEqual(active.holes[p.number-1],before.holes[p.previousNumber-1]);}
for(const w of c.withdrawals){assert(!active.holes.some(h=>h.id===w.id));assert.deepEqual(archive.holes.find(h=>h.id===w.id),before.holes[w.previousNumber-1]);}
assert.equal(c.withdrawals.length,3);assert.equal(c.promotions.length,27);assert.equal(owner.results.length,27);assert.deepEqual(owner.failed,[]);
for(const r of owner.results)assert.deepEqual(exampleRoutes[r.id],{strokes:r.strokes,score:r.score,route:r.route});
assert.equal(Object.keys(exampleRoutes).length,1007);assert.deepEqual(new Set(Object.keys(exampleRoutes)),new Set(publicCollection.holes.map(h=>h.id)));
const picks=JSON.parse(fs.readFileSync('scripts/example-route-picks.json')),oldPicks=JSON.parse(execFileSync('git',['show',base+':scripts/example-route-picks.json']));
assert.deepEqual(picks.slice(0,oldPicks.length),oldPicks);assert.equal(picks.length,oldPicks.length+27);
for(const r of owner.results){const p=picks.filter(p=>p.id===r.id);assert.equal(p.length,1);assert.deepEqual(p[0].words,r.words);assert.deepEqual(p[0].hole,r.hole);}

const oldExamples=await import('data:text/javascript;base64,'+execFileSync('git',['show',base+':static/example-routes.mjs']).toString('base64'));
const keeperIds=new Set(c.promotions.map(p=>p.id));
for(const [id,r] of Object.entries(oldExamples.exampleRoutes))if(!keeperIds.has(id))assert.deepEqual(exampleRoutes[id],r);
for(const h of fresh){assert(!exampleRoutes[h.id]);const r=read('publication-receipts/'+h.id+'.json');assert(r.proof.allowed&&r.editorial.decision.allowed&&r.editorial.interest.allow);assert.equal(r.proof.live.replay.directFinishes,0);assert.equal(r.proof.live.replay.wordsConsidered,38128);assert(!r.editorial.teeReturns.some(t=>t.result.won));for(const b of r.plan.branches)if(b[1])assert(r.editorial.comparisons.some(x=>x.setup===b[0]&&x.second===b[1]));}
const bindings=certificationBindings(['scripts/verify-dec28-top400-thirty.mjs','static/example-routes.mjs']);
const oldPlacement=await import('data:text/javascript;base64,'+execFileSync('git',['show',base+':static/dogleg-placement-data.mjs']).toString('base64'));
assert.deepEqual(DOGLEG_PLACEMENT_DATA.holes.slice(0,1034),oldPlacement.DOGLEG_PLACEMENT_DATA.holes);
assert.equal(DOGLEG_PLACEMENT_DATA.holes.length,1064);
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
console.log('Verified3 withdrawals,27 top400 owner examples,1007 fixed-route finishes,30 bounded authoring proofs and1037-hole selection; all1034 prior placement rows preserved.');
