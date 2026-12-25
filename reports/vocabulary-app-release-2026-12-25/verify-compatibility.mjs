import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {pathToFileURL,fileURLToPath} from 'node:url';
const R=path.dirname(fileURLToPath(import.meta.url)),read=p=>JSON.parse(fs.readFileSync(path.join(R,p),'utf8'));
const {baseline:B,workingCopy:W}=read('checkout.json'),fixture=read('expected-input-policy.json'),block=read('blocklist.json');
const imp=(root,p)=>import(pathToFileURL(path.join(root,p)));
const old=await imp(B,'static/engine.mjs'),fresh=await imp(W,'static/engine.mjs');
const policy=await imp(W,'static/playable-vocabulary.mjs');
const {loadResearchModel}=await imp(B,'scripts/cleverness-research-utils.mjs');
const {publicCollection,adminCollection}=await imp(B,'static/public-course.mjs');
const {dailyManifest}=await imp(B,'static/daily-manifest.mjs');
const {exampleRoutes}=await imp(B,'static/example-routes.mjs');
const {e}=loadResearchModel();
assert.deepEqual(policy.FROZEN_PROOF_BLOCKED_WORDS,fixture.legacyBlockedWords);
assert.deepEqual(policy.NEWLY_BLOCKED_PLAY_WORDS,fixture.newBlockedWords);
for(const word of fixture.newBlockedWords){assert(policy.isBlockedPlayWord(word));assert(!policy.isBlockedProofWord(word));assert(e.index.has(word));}
for(const word of fixture.retainedControls)assert(!policy.isBlockedPlayWord(word),word);
const set=new Set(fixture.newBlockedWords);
const endpointCollisions=holes=>holes.flatMap(h=>['start','target','waypoint'].flatMap(slot=>{const word=slot==='waypoint'?h.settings.waypoint?.word:h.settings[slot];return set.has(word)?[{holeId:h.id,slot,word}]:[];}));
const publicCollisions=endpointCollisions(publicCollection.holes),adminCollisions=endpointCollisions(adminCollection.holes),archiveCollisions=endpointCollisions(dailyManifest.holes);
assert.equal(publicCollisions.length,0,'Do not break current public endpoints');assert.equal(adminCollisions.length,0,'Do not break active playtests');
const activePool=JSON.parse(fs.readFileSync(path.join(B,'authoring/word-pool.json'),'utf8')).pool;
const poolCollisions=activePool.filter(w=>set.has(w));assert.deepEqual(poolCollisions,[]);
const exampleCollisions=[];
for(const [id,x]of Object.entries(exampleRoutes))for(const word of x.route)if(typeof word==='string'&&set.has(word))exampleCollisions.push({holeId:id,word});
assert.deepEqual(exampleCollisions,[],'Existing published examples must remain playable');
// Source comparison limits the engine change to policy import and frozen proof calls.
const tag='vocabulary-cleanup-dec25-v1',source=fs.readFileSync(path.join(B,'static/engine.mjs'),'utf8');
const expected=source.replace("{checkLiveVocabulary,isBlockedPlayWord} from './playable-vocabulary.mjs?v=wg19-combined-v13'","{checkLiveVocabulary,isBlockedPlayWord,isBlockedProofWord} from './playable-vocabulary.mjs?v="+tag+"'")
 .replace('if(isBlockedPlayWord(word)||base.sameWord(word,base.start))continue;','if(isBlockedProofWord(word)||base.sameWord(word,base.start))continue;')
 .replace('if(isBlockedPlayWord(word)||candidate.won)return {valid:false};','if(isBlockedProofWord(word)||candidate.won)return {valid:false};');
assert.equal(fs.readFileSync(path.join(W,'static/engine.mjs'),'utf8'),expected);
const settings={start:'people',target:'idea',threshold:.27,mode:'distance',rules:'golf-distance-v3',finish_mode:'range'};
const fetchBefore=globalThis.fetch,cachesBefore=globalThis.caches;globalThis.caches=undefined;
let fetches=0;globalThis.fetch=async url=>{fetches++;return new Response(fs.readFileSync(decodeURIComponent(new URL(url).pathname)));};
let historic=0,hybrid=0,blocked=0;
try{
 const client=await fresh.createBrowserClient({progressive:false});
 await client.request('new',settings);
 for(const word of fixture.newBlockedWords){
  const before=fetches;await assert.rejects(client.request('submit',{word:' '+word.toUpperCase()+' '}),{message:fixture.expectedMessage});assert.equal(fetches,before);blocked++;
  const previous=new old.Game(e,settings.start,settings.target,settings.threshold,settings);previous.submit(word);const saved=previous.state();
  assert.deepEqual(fresh.restoreGame(e,saved).state(),saved);
  assert.deepEqual((await client.request('restore',{state:saved})).state,saved);historic++;
  const result=await client.request('hybrid-replay',{state:saved,settings});assert.equal(result.valid,true,'Preserve existing migration/replay decision for '+word);hybrid++;
 }
 const yes=new old.Game(e,'answer','agreement',.27,{mode:'distance',finish_mode:'range'});yes.submit('yes');
 assert.equal((await client.request('hybrid-replay',{state:yes.state(),settings:{start:'answer',target:'agreement',threshold:.27,mode:'distance',finish_mode:'range'}})).valid,false,'Preserve original20 migration exclusions');
 const startName=new old.Game(e,'henry','circuit',.27,{mode:'distance',finish_mode:'range'});const nameState=startName.state();
 assert.deepEqual((await client.request('restore',{state:nameState})).state,nameState,'Old blocked endpoint remains restorable');
 const expected=startName.submit('electric'),actual=await client.request('submit',{word:'electric'});assert.deepEqual(actual.event,expected);assert.deepEqual(actual.state,startName.state(),'Continue from an old now-blocked lie without changing native physics');
}finally{globalThis.fetch=fetchBefore;globalThis.caches=cachesBefore;}
const proofs=[];
for(const n of [1,10,25,670]){
 const h=publicCollection.holes[n-1],a=new old.Game(e,h.settings.start,h.settings.target,h.settings.threshold,h.settings),b=new fresh.Game(e,h.settings.start,h.settings.target,h.settings.threshold,h.settings);
 const probe=['water','food','money','stone'].find(w=>!a.sameWord(w,a.start)&&!a.sameWord(w,a.target));a.submit(probe);b.submit(probe);
 const options=a.entryDirectOptions();assert.deepEqual(b.entryDirectOptions(),options);
 const prior=[...a.directArrivalIdentities(options)].sort(),now=[...b.directArrivalIdentities(options)].sort();assert.deepEqual(now,prior);
 proofs.push({holeId:h.id,number:n,identities:now.length,identical:true});console.log('Frozen direct proof matched',h.id,now.length);
}
const modelPath=path.join(B,'static/model'),config=JSON.parse(fs.readFileSync(path.join(modelPath,'config.json'),'utf8'));
const vectors=fs.readFileSync(path.join(modelPath,config.vector_fallback));assert.equal(crypto.createHash('sha256').update(vectors).digest('hex'),block.release==='94e255e341ee2252cb661593da063c6a36305b77'?'27e03f67822a60c167374ada30886b1d9e405c7f14cc5ce5c26fcaa0109a5eb1':'invalid');
const out={status:'passed-isolated-offline',release:'9bf849e8f93d6211e0c06c29f8348ef7331f87ed',newInputExclusions:fixture.newBlockedWords.length,totalInputExclusions:policy.BLOCKED_PLAY_WORDS.length,remainingFreshAllowed:e.words.length-policy.BLOCKED_PLAY_WORDS.length,wordRowsRetained:e.words.length,publicHoles:publicCollection.holes.length,adminHoles:adminCollection.holes.length,permanentDefinitions:dailyManifest.holes.length,publishedExamples:Object.keys(exampleRoutes).length,publicEndpointCollisions:publicCollisions,adminEndpointCollisions:adminCollisions,archiveEndpointCollisions:archiveCollisions,authoringPoolCollisions:poolCollisions,publishedExampleCollisions:exampleCollisions,freshNativeBrowserRejections:blocked,historicalNativeAndBrowserRestores:historic,historicalHybridReplayPreserved:hybrid,frozenDirectAccessProofs:proofs,engineSourceChangeScopeVerified:true,oldBlockedEndpointRestorableAndContinuable:true,modelHashUnchanged:true,published:false,personalStorageAccessed:false};
fs.writeFileSync(path.join(R,'compatibility.json'),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out,null,2));
