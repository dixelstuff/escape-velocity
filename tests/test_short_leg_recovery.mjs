import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Game,restoreGame,createBrowserClient} from '../static/engine.mjs';
import {newShortLegRecovery,shortLegRecoveryAllowance,shortLegRecoverySettings,shortLegRecoveryEvidence} from '../static/short-leg-recovery.mjs';
import {loadResearchModel,researchSettings} from '../scripts/cleverness-research-utils.mjs';
import {semanticRouteKey} from '../static/semantic-analysis.mjs';
import {playtestHoleKey} from '../static/cleverness-playtest-data.mjs';
import {activeClevernessKey,matchesClevernessReport,scoreVersionFor} from '../static/active-cleverness.mjs';
import {CombinedClevernessAnalyser} from '../static/combined-cleverness/index.mjs';
const rule=newShortLegRecovery(0);
const model=(baseline=.27,destination=.22,contact=.6)=>({index:new Map(['tee','dogleg','landing','finish','flag'].map((w,i)=>[w,i])),hub:()=>.8,cosine(a,b){if(a===b)return 1;return ({'dogleg|landing':.3,'landing|tee':.95,'flag|landing':baseline,'finish|landing':contact,'finish|flag':destination})[[a,b].sort().join('|')]??.05;}});
const make=(e=model(),extra={})=>new Game(e,'tee','flag',.27,{...researchSettings('tee','dogleg','flag'),dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4,after:0},plural_rescue:false,family_rescue:false,short_leg_recovery:rule,...extra});
assert.equal(shortLegRecoveryAllowance(.05),.01);assert.equal(shortLegRecoveryAllowance(0),.075);assert.equal(shortLegRecoveryAllowance(-.2),.075);assert.ok(Math.abs(shortLegRecoveryAllowance(.025)-.0425)<1e-12);
for(let i=0;i<100;i++)assert.ok(shortLegRecoveryAllowance(i/1000)>=shortLegRecoveryAllowance((i+1)/1000));
assert.throws(()=>shortLegRecoverySettings({version:rule.version,after:-1}));assert.throws(()=>shortLegRecoverySettings({version:'unknown',after:0}));
const e=model(),legacy=make(e,{short_leg_recovery:null});legacy.submit('landing');assert.equal(legacy.submit('finish').outcome,'water');assert.equal(legacy.state().short_leg_recovery,undefined);
const g=make(e);const entry=g.submit('landing');assert.equal(entry.won,false,'Arrival threshold remains authoritative');const hit=g.submit('finish');assert.equal(hit.success,true);assert.equal(hit.won,true);assert.equal(hit.forward,false);assert.equal(hit.short_leg_finish_recovery.allowance,.075);assert.equal(hit.destination,.22);assert.equal(g.automatic_shots.length,1);assert.equal(g.state().attempts,3);assert.deepEqual(restoreGame(e,g.state()).state(),g.state());
const oldHit=legacy.history.at(-1);for(const k of ['launch','required','destination','trip_fraction','hub_surcharge'])assert.equal(hit[k],oldHit[k],k+' must remain unchanged');
for(const [baseline,destination,expected]of [[.245,.2025,true],[.245,.20249,false],[.22,.20,false],[.27,.195,true],[.27,.19499,false]]){const h=make(model(baseline,destination));h.submit('landing');assert.equal(h.submit('finish').won,expected,`${baseline} → ${destination}`);}
const weak=make(model(.27,.22,.001));weak.submit('landing');assert.equal(weak.submit('finish').success,false,'No contact exemption');
const unfinished=make(model(.27,.22,.95),{launch_max:.8});unfinished.submit('landing');assert.equal(unfinished.submit('finish').success,false,'No nonfinishing backward exploration');
const nondeferred=make(model(.236,.2236));const nd=nondeferred.submit('landing');assert.equal(nd.dogleg_finish_deferred,undefined);assert.equal(nondeferred.submit('finish').won,true,'Actual shortness, independent of deferred marker');
const firstOnly=make();firstOnly.submit('landing');firstOnly.history.push({stage:1,success:true});assert.equal(shortLegRecoveryEvidence(firstOnly,'finish',.22,true),null,'Successful second-leg exploration ends this exception');
const inactive=make(e,{short_leg_recovery:newShortLegRecovery(2)});inactive.submit('landing');assert.equal(inactive.submit('finish').won,false);assert.deepEqual(restoreGame(e,inactive.state()).state(),inactive.state());
for(const extra of [{mode:'fixed',rules:'golf-fixed-v3'},{challenge:{version:'stroke-play-v1',par:3,attempt:1}}])assert.throws(()=>make(e,extra),/standard Par 5/);
const state=g.state(),without={...state};delete without.short_leg_recovery;assert.notEqual(semanticRouteKey(state),semanticRouteKey(without));assert.notEqual(playtestHoleKey(state),playtestHoleKey(without));assert.notEqual(activeClevernessKey(state,'test'),activeClevernessKey(without,'test'));
// Real observations, replayed under their original contact/arrival/input mechanics.
const evidence=JSON.parse(fs.readFileSync('tests/short-leg-recovery-fixtures.json')),models=[loadResearchModel(),loadResearchModel({reference:true})];let admitted=0;
for(const row of evidence.rows){if(row.state.route.includes('off')||row.event.word==='off')continue;const {e}=models.find(m=>m.config.vector_sha256===row.source_model)??models[0],s=row.state,old=new Game(e,s.start,s.final_target,s.final_threshold,s),trial=new Game(e,s.start,s.final_target,s.final_threshold,{...s,short_leg_recovery:newShortLegRecovery(row.history_index)});for(const h of s.history.slice(0,row.history_index)){assert.equal(old.submit(h.word).success,trial.submit(h.word).success);}const a=old.submit(row.event.word),b=trial.submit(row.event.word);assert.equal(a.outcome,'water');for(const k of ['launch','required','destination','connected'])assert.equal(b[k],a[k]);const expected=row.needed_recovery_allowance<=shortLegRecoveryAllowance(row.green_threshold-row.baseline)+1e-7;assert.equal(b.won,expected);if(b.won){admitted++;assert.equal(trial.automatic_shots.length,1);}assert.equal(restoreGame(e,trial.state()).won,trial.won);}
assert.equal(admitted,evidence.rows.filter(r=>!r.state.route.includes('off')&&r.event.word!=='off'&&r.needed_recovery_allowance<=shortLegRecoveryAllowance(r.green_threshold-r.baseline)+1e-7).length);
// Browser-only adoption: selection, restoration and rejected inputs cannot adopt.
globalThis.caches=undefined;globalThis.fetch=async url=>new Response(fs.readFileSync(new URL(url)));
const client=await createBrowserClient({progressive:false}),sample=evidence.rows.find(r=>r.hole[0]==='stain'&&r.event.word==='growth'),s=sample.state,{e:liveModel}=models[0],prefix=new Game(liveModel,s.start,s.final_target,s.final_threshold,s);
for(const h of s.history.slice(0,sample.history_index))prefix.submit(h.word);
const saved=prefix.state();assert.equal((await client.request('restore',{state:saved})).state.short_leg_recovery,undefined);await assert.rejects(()=>client.request('submit',{word:'not_a_word_123'}));assert.equal(client.restoreRetry(saved).state.short_leg_recovery,undefined);
const selected=client.retryNow(saved,saved.history.length,saved.challenge.attempt+1).state;assert.equal(selected.short_leg_recovery,undefined);
const adopted=await client.request('submit',{word:'growth'});assert.equal(adopted.event.won,true);assert.equal(adopted.state.short_leg_recovery.after,saved.history.length);assert.ok(adopted.event.short_leg_finish_recovery);
const selectedOld=client.retryNow(adopted.state,0,adopted.state.challenge.attempt+1).state;assert.equal(selectedOld.short_leg_recovery.after,saved.history.length);await assert.rejects(()=>client.request('submit',{word:s.start}));assert.equal(client.restoreRetry(selectedOld).state.short_leg_recovery.after,saved.history.length);
const fresh=await client.request('new',researchSettings('stain','local','track'));assert.deepEqual(fresh.state.short_leg_recovery,rule);
console.log('Short-leg recovery C passed: ramp/contact/finish boundaries, initial-lie scope, 33/45 observed rejections, exact historical/active restores, suffix adoption, free retry selection, unchanged evidence and distinct cache keys.');

const {e:scoreModel,config}=models[0],scorer=new CombinedClevernessAnalyser(scoreModel,{modelSha:config.vector_sha256,fetcher:async url=>new Response(fs.readFileSync(new URL(url)))});const report=await scorer.analyse(adopted.state);assert.ok(matchesClevernessReport(adopted.state,report));assert.ok(Number.isFinite(report.primary_score));assert.equal(report.band_free.version,scoreVersionFor(saved));assert.deepEqual(report.reproducibility.input.state.short_leg_recovery,adopted.state.short_leg_recovery);console.log('Combined Cleverness rebuilt the newly legal route with its saved recovery boundary and unchanged scorer identity.');
