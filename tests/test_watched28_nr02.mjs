import fs from 'node:fs';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
import {WATCHED_WORDS,watchedOccurrences} from '../static/combined-cleverness/generic-word-policy.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
import {loadResearchModel,researchSettings} from '../scripts/cleverness-research-utils.mjs';
import {bindContactModel,newContactRule,ACTIVE_OUTGOING_CONTACT_VERSION} from '../static/contact-adjustments.mjs';
import {unifiedPair,V6_UNIFIED_PAIR_ID} from '../static/unified-pairs.mjs';
import {newArrivalRule} from '../static/arrival-pairs.mjs';import {newDoglegEntry,V5_DOGLEG_ENTRY_DATA_ID} from '../static/dogleg-entry.mjs';
import {Game,restoreGame,createBrowserClient} from '../static/engine.mjs';
import {CombinedClevernessAnalyser} from '../static/combined-cleverness/index.mjs';
const {e,config}=loadResearchModel(),index=bindContactModel(e),lookup=(a,b)=>unifiedPair(a,b,index);
assert.deepEqual(WATCHED_WORDS,'big large small long short high low red blue green yellow black white brown gray good bad happy sad great basic kind more simple nice full hard hot'.split(' '));
for(const w of ['empty','soft','cold','new','old','different','little'])assert(!WATCHED_WORDS.includes(w));
// Supplying an endpoint does not grant the rejected cosine/synonym exemption.
const state={route:['large','big','landing','full','pipe'],waypoint:{word:'landing'},final_target:'pipe',history:[{word:'big'},{word:'landing',waypoint_reached:true},{word:'full'}],automatic_shots:[{word:'pipe'}]};
const p=watchedOccurrences(state,{identity:spellingIdentity,pairLookup:()=>null});assert.deepEqual(p.unprotected_positions,[1,3]);
const protectedPlan=watchedOccurrences({...state,route:['large','big','landing','hot','pipe']},{identity:spellingIdentity,pairLookup:lookup});assert.equal(protectedPlan.occurrences.find(o=>o.word==='hot').protected,true,'Accepted grade2 HOT–PIPE gets usual protection');
// Native saved v10 pair rules remain exact until a valid committed suffix adopts the release.
const oldContact={version:'frequency-phrases-v9',data:V6_UNIFIED_PAIR_ID,after:0},oldArrival={version:'graded-recognised-arrival-v7',data:V6_UNIFIED_PAIR_ID,allowance:.025,after:0},oldEntry={version:'setup-earned-entry-v5',data:V5_DOGLEG_ENTRY_DATA_ID,after:0};
const s={...researchSettings('perform','plate','charge'),dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4,after:0},contact_adjustment:oldContact,pair_arrival:oldArrival,dogleg_entry:oldEntry},g=new Game(e,s.start,s.target,s.threshold,s);g.submit('show');const saved=g.state(),snapshot=JSON.stringify(saved);assert.deepEqual(restoreGame(e,saved).state(),saved);
const fetchBefore=globalThis.fetch,cachesBefore=globalThis.caches;globalThis.caches=undefined;globalThis.fetch=async u=>new Response(fs.readFileSync(new URL(u)));
try{const client=await createBrowserClient({progressive:false});assert.deepEqual((await client.request('restore',{state:saved})).state,saved);await assert.rejects(client.request('submit',{word:'unsupportedwordhere'}));assert.deepEqual(client.restoreRetry(saved).state,saved);assert.notEqual(client.retryNow(saved,0,2).state.contact_adjustment?.version,ACTIVE_OUTGOING_CONTACT_VERSION);await client.request('restore',{state:saved});const continued=(await client.request('submit',{word:'home'})).state;assert.deepEqual(continued.history[0],saved.history[0]);assert.deepEqual(continued.contact_adjustment,newContactRule(1,oldContact,ACTIVE_OUTGOING_CONTACT_VERSION));assert.deepEqual(continued.pair_arrival,newArrivalRule(1,oldArrival));assert.deepEqual(continued.dogleg_entry,newDoglegEntry(1,oldEntry));assert.deepEqual(restoreGame(e,continued).state(),continued);assert.equal(JSON.stringify(saved),snapshot);}finally{globalThis.fetch=fetchBefore;globalThis.caches=cachesBefore;}
const a=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:async u=>new Response(fs.readFileSync(fileURLToPath(u)))}),{store}=await a.resources(),publishedExpressions=await store.promotions();
assert.equal(publishedExpressions['drink|soft'].grade,5);assert(Math.abs(publishedExpressions['drink|soft'].weight-6/7)<1e-15);assert.deepEqual(publishedExpressions['plastic|soft'],{grade:3,weight:0});assert.deepEqual(publishedExpressions['plastics|soft'],{grade:4,weight:0});
console.log('Watched28/NR02 passed: approved/excluded word scope, no forced-endpoint exception, grade2 pair protection, exact singular/plural evidence, and saved-v10 commit-boundary adoption.');
