import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BLOCKED_PLAY_WORDS,FROZEN_PROOF_BLOCKED_WORDS,isBlockedProofWord,checkLiveVocabulary,isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {createBrowserClient,Game,restoreGame} from '../static/engine.mjs';
import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
const cleanup=JSON.parse(fs.readFileSync(new URL('./vocabulary-cleanup-20261225.json',import.meta.url)));
assert.deepEqual(BLOCKED_PLAY_WORDS,[...cleanup.totalBlockedWords,'off']);
assert.deepEqual(FROZEN_PROOF_BLOCKED_WORDS,cleanup.legacyBlockedWords);
for(const word of cleanup.newBlockedWords)assert.equal(isBlockedProofWord(word),false);
for(const word of BLOCKED_PLAY_WORDS.flatMap(w=>[w,` ${w.toUpperCase()} `])){
 assert.equal(isBlockedPlayWord(word),true);
 assert.throws(()=>checkLiveVocabulary('submit',{word}),{message:'Word not allowed. Try another.'});
 for(const role of ['start','target','final_target'])assert.throws(()=>checkLiveVocabulary('new',{[role]:word}),{message:'Word not allowed. Try another.'});
 assert.throws(()=>checkLiveVocabulary('waypoint-access',{waypoint:{word}}),{message:'Word not allowed. Try another.'});
 for(const path of ['restore','retry-prefix','display','cleverness-vector']){const call=()=>checkLiveVocabulary(path,{state:{history:[{word}]}});if(word.trim().toLowerCase()==='off')assert.throws(call,/removed word/);else assert.doesNotThrow(call);}
}
for(const word of [...cleanup.retainedControls,'yesterday','butter','butterfly','okay','nothing','can','does','useful','useless','reuse','reused','user','users','amusing','abuse','stuff','stuffed','stuffing','liked','likes','liking','alike','likewise','something'])assert.equal(isBlockedPlayWord(word),false);
const {e}=loadResearchModel();for(const word of BLOCKED_PLAY_WORDS.filter(w=>w!=='off'))assert.ok(e.index.has(word),'Retain vector rows for saved evidence');
const settings={start:'coffee',target:'science',threshold:.27,mode:'distance',finish_mode:'range'},expected=new Game(e,settings.start,settings.target,settings.threshold,settings);
const fetchBefore=globalThis.fetch,cachesBefore=globalThis.caches;
globalThis.caches=undefined;
globalThis.fetch=async url=>new Response(fs.readFileSync(decodeURIComponent(new URL(url).pathname)));
try{
 const client=await createBrowserClient({progressive:false});
 await client.request('new',settings);
 for(const word of BLOCKED_PLAY_WORDS.map(w=>` ${w.toUpperCase()} `))await assert.rejects(client.request('submit',{word}),{message:'Word not allowed. Try another.'});
 const expectedEvent=expected.submit('food'),actual=await client.request('submit',{word:'food'});
 assert.deepEqual(actual.event,expectedEvent);assert.deepEqual(actual.state,expected.state(),'Blocked inputs do not change route, strokes or attempts');
 for(const role of ['start','target'])await assert.rejects(client.request('new',{...settings,[role]:'yes'}),{message:'Word not allowed. Try another.'});
 await assert.rejects(client.request('new',{...settings,waypoint:{word:'but',threshold:.265}}),{message:'Word not allowed. Try another.'});
 // Historical engine replay is distinct from accepting a fresh live input.
 const old=new Game(e,'answer','agreement',.27,{mode:'distance',finish_mode:'range'});old.submit('yes');const saved=old.state();
 assert.deepEqual(restoreGame(e,saved).state(),saved);
 assert.deepEqual((await client.request('restore',{state:saved})).state,saved);
 const beforeUse=new Game(e,'tool','help',.27,{mode:'distance',finish_mode:'range'});beforeUse.submit('use');const historicUse=beforeUse.state();assert.deepEqual(restoreGame(e,historicUse).state(),historicUse);assert.deepEqual((await client.request('restore',{state:historicUse})).state,historicUse,'old USE routes retain exact replay');
 for(const word of ['like','same','thing','things']){const archived=new Game(e,'answer','agreement',.27,{mode:'distance',finish_mode:'range'});archived.submit(word);const record=archived.state();assert.equal(record.history[0].word,word);assert.deepEqual(restoreGame(e,record).state(),record);assert.deepEqual((await client.request('restore',{state:record})).state,record,'Preserve archived '+word+' shot');}
 for(const word of cleanup.newBlockedWords){
  const historicalSettings={start:'people',target:'idea',threshold:.27,mode:'distance',rules:'golf-distance-v3',finish_mode:'range'};
  const historical=new Game(e,historicalSettings.start,historicalSettings.target,historicalSettings.threshold,historicalSettings);historical.submit(word);const record=historical.state();
  assert.deepEqual(restoreGame(e,record).state(),record);
  assert.deepEqual((await client.request('restore',{state:record})).state,record);
  assert.equal((await client.request('hybrid-replay',{state:record,settings:historicalSettings})).valid,true,'New exclusion must not discard historical '+word);
 }
 // A newly blocked name remains in the frozen direct-access proof vocabulary.
 const proofSettings={start:'king',target:'family',threshold:.27,mode:'distance',rules:'golf-distance-v3',finish_mode:'range',waypoint:{word:'nephew',threshold:.265},launch_min:.095,launch_max:.215,plural_rescue:true,family_rescue:true,plural_tolerance:.025,waypoint_auto_finish:true,dogleg_finish_rule:{version:'strong-arrival-v1',after:0}};
 const proof=new Game(e,proofSettings.start,proofSettings.target,proofSettings.threshold,proofSettings);assert.equal(proof.submit('henry').waypoint_reached,true);
 assert.equal(proof.directArrivalIdentities(proof.entryDirectOptions()).has('henry'),true,'Keep certified direct-access identities frozen');
 await assert.rejects(client.request('submit',{word:'yeah'}),{message:'Word not allowed. Try another.'});
}finally{globalThis.fetch=fetchBefore;globalThis.caches=cachesBefore;}
console.log('Playable vocabulary passed: expanded exact-word block, normalized inputs and endpoints, no shot/state changes, real browser client, unchanged vectors, frozen direct-access proof and historical replay for every new exclusion.');
