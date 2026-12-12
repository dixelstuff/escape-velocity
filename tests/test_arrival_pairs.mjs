import {ACTIVE_CLEVERNESS_VERSION} from '../static/active-cleverness.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Game,restoreGame,createBrowserClient} from '../static/engine.mjs';
import {arrivalPair,newArrivalRule,arrivalSettings,arrivalEvidence,ARRIVAL_DATA_ID,LEGACY_ARRIVAL_VERSION,LEGACY_ARRIVAL_DATA_ID} from '../static/arrival-pairs.mjs';
import {loadResearchModel,researchSettings} from '../scripts/cleverness-research-utils.mjs';
import {semanticRouteKey} from '../static/semantic-analysis.mjs';
import {playtestHoleKey} from '../static/cleverness-playtest-data.mjs';
import {activeClevernessKey,scoreVersionFor} from '../static/active-cleverness.mjs';
import {waypointPosition,waypointAnchors} from '../static/waypoint-map.mjs';
import {evaluateHybridArrival} from '../static/hybrid-arrival-evaluator.mjs';
import {pairHybridSettings,validHybridCertificate} from '../static/hybrid-arrival-policy.mjs';
const rule=newArrivalRule(0),audit=JSON.parse(fs.readFileSync('reports/recognised-pair-arrival-release-2026-12-06/membership.json'));
assert.equal(audit.reviewed,217);assert.equal(audit.eligible,138);assert.equal(audit.id,LEGACY_ARRIVAL_DATA_ID);
for(const r of audit.decisions){assert.equal(arrivalPair(...r.pair.split('|'),LEGACY_ARRIVAL_VERSION),r.eligible?r.grade:null);assert.equal(arrivalPair(...r.pair.split('|').reverse(),LEGACY_ARRIVAL_VERSION),r.eligible?r.grade:null);}
for(const p of [['give','tip'],['tree','farmer'],['bank','building'],['glass','lead'],['gas','bag'],['big','sleep'],['unreviewed','pair']])assert.equal(arrivalPair(...p,LEGACY_ARRIVAL_VERSION),null);
assert.equal(arrivalPair('home','plate'),5);assert.equal(arrivalPair('power','socket'),4);assert.equal(arrivalPair('bottle','neck'),5,'Zero scoring weight is not exclusion');
assert.throws(()=>arrivalSettings({...rule,data:'new-data'}),/Unknown/);assert.throws(()=>arrivalSettings({...rule,allowance:.026}),/Unknown/);
for(const [a,b]of [['home','plate'],['power','socket']]){
 assert.ok(arrivalEvidence(rule,0,a,b,.265-.025,.265,'dogleg'));
 assert.equal(arrivalEvidence(rule,0,a,b,.265-.025-1e-9,.265,'dogleg'),null);
 assert.equal(arrivalEvidence(rule,0,a,b,.265,.265,'dogleg'),null);
 assert.equal(arrivalEvidence(newArrivalRule(1),0,a,b,.25,.265,'dogleg'),null);
}
// Controlled engine geometry tests use real reviewed word identities, never injected permission.
function model(overrides={}){
 const values={'home|plate':.24,'home|tee':.5,'plate|tee':.01,'flag|home':.05,'flag|plate':.01,'flag|tee':.01,...overrides};
 const words=[...new Set(['tee','plate','flag','home','setup','power','socket','low','water','tonic','coat','rain','jacket','badge',...Object.keys(values).flatMap(k=>k.split('|'))])];
 return {words,index:new Map(words.map((w,i)=>[w,i])),hub:()=>0,cosine(a,b){return a===b?1:values[[a,b].sort().join('|')]??.01;}};
}
const settings=(bend='plate',flag='flag')=>({...researchSettings('tee',bend,flag),pair_arrival:rule,challenge:undefined,plural_rescue:false,family_rescue:false,dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4,after:0}});
for(const raw of [.24,.24-1e-9,.24346633137633944,.265]){
 const e=model({'home|plate':raw}),s=settings(),g=new Game(e,'tee','flag',.27,s),h=g.submit('home');
 assert.equal(!!h.waypoint_reached,raw>=.24);assert.equal(h.destination,raw);assert.equal(!!h.pair_arrival,raw>=.24&&raw<.265);assert.equal(h.launch,.5);
 if(h.waypoint_reached){assert.equal(g.leg_start,'home');assert.equal(g.baseline,.05);assert.deepEqual(restoreGame(e,g.state()).state(),g.state());}
}
// Qualification is lie-independent, while contact and safety remain authoritative.
for(const contact of [.5,.02]){const e=model({'home|setup':contact,'plate|setup':.1,'setup|tee':.5}),g=new Game(e,'tee','flag',.27,settings());assert.ok(g.submit('setup').success);const h=g.submit('home');assert.equal(h.success,contact===.5);assert.equal(!!h.waypoint_reached,contact===.5);assert.equal(h.destination,.24);}
const unsafe=new Game(model({'home|plate':.24,'plate|setup':.26,'home|setup':.5,'setup|tee':.5}),'tee','flag',.27,settings());unsafe.submit('setup');const uh=unsafe.submit('home');assert.equal(uh.outcome,'water');assert.equal(uh.pair_arrival,undefined);
// Independent direct-completion protection, including passive predicates and restore.
const directModel=model({'home|plate':.3,'flag|home':.6}),direct=new Game(directModel,'tee','flag',.27,{...settings(),pair_arrival:null});const dh=direct.submit('home');assert.ok(dh.waypoint_reached);assert.equal(dh.won,false);assert.equal(direct.state().attempts,1);assert.equal(direct.finishesFrom('home'),false);assert.equal(direct.finishShortfall('home',.6),0);assert.equal(restoreGame(directModel,direct.state()).won,false);
// Lifetime misses cannot bypass the retained-route guard.
const missed=new Game(directModel,'tee','flag',.27,settings());missed.submit('low');assert.equal(missed.submit('home').won,false);
// Subsequent flag shortfall is measured against the ordinary span-adjusted calculation.
for(const gradePair of [['power','socket'],['water','tonic']])for(const gap of [.025,.025+1e-9,.007523]){
 const [word,flag]=gradePair,s=settings('plate',flag),e=model({'home|plate':.3,[['home',flag].sort().join('|')]:.151,[['home',word].sort().join('|')]:.5});
 const g=new Game(e,'tee',flag,.27,s);g.submit('home');let lo=0,hi=.27;for(let i=0;i<65;i++){const mid=(lo+hi)/2,delta=Math.min(g.threshold,g.finishRequirement(word,mid,false).required)-mid;if(delta>gap)lo=mid;else hi=mid;}
 const raw=(lo+hi)/2,base=e.cosine;e.cosine=(a,b)=>[a,b].sort().join('|')===[word,flag].sort().join('|')?raw:base(a,b);
 assert.equal(!!g.pairArrivalEvidence(word,'finish'),gap<=.025);
 assert.equal(g.finishesFrom(word,raw,false),gap<=.025);
 const event=g.submit(word);assert.ok(event.success);assert.equal(event.won,gap<=.025);assert.equal(event.destination,raw);
 if(event.won){assert.equal(event.pair_arrival.kind,'finish');assert.equal(g.automatic_shots.length,1);assert.equal(g.state().attempts,3);assert.deepEqual(restoreGame(e,g.state()).state(),g.state());}
}
// Eligible flag pairs cannot turn failed contact or unsafe landings into a finish.
for(const [baseline,contact,outcome]of [[.151,.02,'miss'],[.25,.5,'water']]){const e=model({'home|plate':.3,'home|socket':baseline,'home|power':contact,'power|socket':.18}),g=new Game(e,'tee','socket',.27,settings('plate','socket'));g.submit('home');const h=g.submit('power');assert.equal(h.outcome,outcome);assert.equal(h.success,false);assert.equal(h.won,false);assert.equal(h.pair_arrival,undefined);}
// Failed RAIN contact stays a miss even when the unchanged destination is inside BADGE.
for(const word of ['coat','jacket']){const e=model({'plate|rain':.3,'rain|tee':.5,[['badge',word].sort().join('|')]:.3,[['rain',word].sort().join('|')]:.02}),g=new Game(e,'tee','badge',.27,settings('plate','badge'));g.submit('rain');const h=g.submit(word);assert.equal(h.inside,true);assert.equal(h.connected,false);assert.equal(h.success,false);assert.equal(h.won,false);assert.equal(h.pair_arrival,undefined);}
// No arrival permission leaks through an inferred plural or family member.
assert.equal(arrivalPair('homes','plate'),null);assert.equal(arrivalPair('powers','socket'),null);
const {e}=loadResearchModel(),s={...researchSettings('perform','plate','charge'),dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4264733504148899,after:0},pair_arrival:rule,spelling_equivalence:'uk-us-v1'};
const home=new Game(e,s.start,s.target,s.threshold,s);home.submit('show');const h=home.submit('home');assert.ok(h.waypoint_reached);assert.ok(h.pair_arrival);assert.equal(home.baseline,e.cosine('home','charge'));assert.equal(h.destination,.24346633137633944);home.submit('run');assert.ok(home.won);assert.equal(home.state().attempts,4);
const current=home.state();assert.deepEqual(restoreGame(e,current).state(),current);for(const key of [semanticRouteKey,playtestHoleKey,activeClevernessKey])assert.notEqual(key(current),key({...current,pair_arrival:null}));assert.equal(scoreVersionFor(current),ACTIVE_CLEVERNESS_VERSION);
// Display placement is derived from saved evidence, without modifying semantic state.
const d={width:900,left:60,right:800,teeY:280,holeY:270,bendX:430,bendY:130,artScale:.8,style:{phase:0}},before=JSON.stringify(current),p=waypointPosition(current,'home',d,h),bend=waypointAnchors(d).bend;assert.ok(Math.hypot((p.x-bend.x)/(d.width*.065),(p.y-bend.y)/40)<1);assert.equal(JSON.stringify(current),before);
// Live adoption/retries use only in-memory states and local file fetches.
const prior={...s,pair_arrival:null,no_direct_completion:false},old=new Game(e,s.start,s.target,s.threshold,prior);old.submit('show');const saved=old.state(),fetchBefore=globalThis.fetch,cacheBefore=globalThis.caches;globalThis.caches=undefined;globalThis.fetch=async url=>new Response(fs.readFileSync(new URL(url)));
try{const client=await createBrowserClient({progressive:false});assert.deepEqual((await client.request('restore',{state:saved})).state,saved);await assert.rejects(client.request('submit',{word:'unavailableword'}),/supported/);assert.equal(client.restoreRetry(saved).state.pair_arrival,undefined);const continued=await client.request('submit',{word:'home'});assert.equal(continued.state.pair_arrival.after,1);assert.ok(continued.event.waypoint_reached);assert.deepEqual(continued.state.history[0],saved.history[0]);const retry=client.retryNow(continued.state,0,2).state;assert.equal(retry.pair_arrival,undefined,'Selection does not adopt');const shot=await client.request('submit',{word:'show'});assert.equal(shot.state.pair_arrival.after,0);assert.deepEqual(restoreGame(e,shot.state).state(),shot.state);const fresh=await client.request('new',s);assert.deepEqual(fresh.state.pair_arrival,rule);}finally{globalThis.fetch=fetchBefore;globalThis.caches=cacheBefore;}
const certificate=evaluateHybridArrival(model(),settings());assert.equal(certificate.arrival_data,ARRIVAL_DATA_ID);assert.ok(validHybridCertificate(certificate,pairHybridSettings(settings())));assert.equal(validHybridCertificate({...certificate,arrival_data:'wrong'},pairHybridSettings(settings())),false);
console.log('Pair arrival passed: 217 audited memberships, boundaries, contact/safety, fixed destination, actual anchoring, span finish, direct guard, replay/adoption/retries, cache keys, display and certification.');
