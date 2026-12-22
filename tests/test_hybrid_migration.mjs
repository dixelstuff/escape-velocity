import assert from 'node:assert/strict';import fs from 'node:fs';
import {Game,createBrowserClient} from '../static/engine.mjs';
import {hybridSettings} from '../static/hybrid-arrival-policy.mjs';
import {loadResearchModel,researchSettings} from '../scripts/cleverness-research-utils.mjs';
import {cleanHybridRecords,migrateHybridPlay} from '../static/hybrid-arrival-migration.mjs';
import {DailyGame,DAILY_KEY} from '../static/daily-game.mjs';
import {FlightLog,LOG_KEY} from '../static/flight-log.mjs';
import {PersonalPlayStorage} from '../static/personal-play-storage.mjs';
import {PlayArchiveStorage} from '../static/play-archive.mjs';
import {ACTIVE_CLEVERNESS_VERSION as BAND_FREE_VERSION} from '../static/active-cleverness.mjs';
import {mergeDailyRecords} from '../static/play-record-merge.mjs';
const {e}=loadResearchModel(),id='ring-test',s={...hybridSettings(researchSettings('ring','select','game')),challenge:{id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true}};
const play=words=>{const g=new Game(e,s.start,s.target,s.threshold,s);for(const word of words)g.submit(word);assert.equal(g.won,true);return g.state();};
const invalid=play(['call','choice']),valid=play(['phone','option','deal']),def={id,date:'2026-12-01',settings:{...s,dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.440915423734632,after:0}}};
const best=(state,score)=>({state,route:state.route,strokes:state.attempts,journeyId:state===valid?'valid':'invalid',cleverness:score,scoreVersion:BAND_FREE_VERSION,version:BAND_FREE_VERSION,score,unrounded:score});
const dailyData={version:1,selected:def.date,holes:{[id]:{id,date:def.date,tee:s.start,waypoint:s.waypoint.word,flag:s.target,bestStrokes:best(invalid,92),bestCleverness:best(valid,84),completedAt:'2026-12-01',journeyId:'invalid'}}};
const logData={version:1,activeId:'invalid',batchStartedAt:'keep-batch-date',holeFeedback:[{hole_id:id,enjoyment:'4'}],journeys:[{id:'invalid',state:invalid,entries:[]},{id:'valid',state:valid,entries:[{submittedAt:'keep-time',word:'phone',event:valid.history[0]}]}]};
const originalFetch=globalThis.fetch;globalThis.fetch=async url=>new Response(fs.readFileSync(new URL(url)));
try{
 const client=await createBrowserClient({progressive:false}),api=(path,body)=>client.request(path,body),replay=(state,h)=>api('hybrid-replay',{state,settings:h.settings});
 const cleaned=await cleanHybridRecords(dailyData,logData,[def],replay);
 assert.equal(cleaned.log.journeys.length,1);assert.equal(cleaned.log.activeId,null);assert.equal(cleaned.log.batchStartedAt,'keep-batch-date');assert.deepEqual(cleaned.log.holeFeedback,logData.holeFeedback);assert.equal(cleaned.log.journeys[0].entries[0].submittedAt,'keep-time');
 const b=cleaned.daily.holes[id].bestStrokes;assert.equal(b.strokes,4);assert.equal(b.cleverness,84);assert.equal(b.clevernessNeedsRefresh,true);assert.equal(b.state.dogleg_finish_rule.version,'hybrid-arrival-v2');assert.equal(dailyData.holes[id].bestStrokes.strokes,3,'Input fixtures were not mutated');
 const values=new Map([[DAILY_KEY,JSON.stringify(dailyData)],[LOG_KEY,JSON.stringify(logData)]]),root={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 values.set('word-golf.personal-daily.reset-backup.v1','{invalid backup');
 const store=new PersonalPlayStorage(root,()=> 'hybrid-clean'),stale=new PersonalPlayStorage(root),daily=new DailyGame(store,{holes:[def]}),log=new FlightLog(store);
 let archiveLoads=0;
 const loadDefinitions=async()=>{archiveLoads++;return [def];};
 await migrateHybridPlay(daily,log,api,loadDefinitions);assert.equal(archiveLoads,1);
 assert.equal(daily.data.holes[id].bestStrokes.strokes,4);assert.throws(()=>stale.setItem(LOG_KEY,JSON.stringify(logData)),/another tab/);
 assert.equal(await migrateHybridPlay(daily,log,api,[def]),null,'Migration is idempotent');
 const old=structuredClone(daily.data),state=daily.data.holes[id].bestStrokes.state;
 assert.equal(daily.recordRetainedReport(state,{route:state.route,band_free:{version:BAND_FREE_VERSION,score:63,unrounded_score:63}}),true);assert.equal(daily.data.holes[id].bestStrokes.cleverness,63);assert.equal(daily.data.holes[id].bestCleverness.unrounded,63);assert.equal(daily.data.holes[id].bestStrokes.clevernessNeedsRefresh,undefined);
 for(const [a,b]of [[old,daily.data],[daily.data,old]])assert.equal(mergeDailyRecords(structuredClone(a),structuredClone(b)).holes[id].bestStrokes.cleverness,63,'Stale higher numeric score cannot replace a freshly recalculated score');
 // A failed atomic commit retains both original data and original batch.
 const disk=new Map([[DAILY_KEY,JSON.stringify(dailyData)],[LOG_KEY,JSON.stringify(logData)]]),local=new Map(),meta={getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},backend={read:async()=>[...disk],write:async()=>{throw Error('disk failure');}};
 const archive=new PlayArchiveStorage(meta,backend,[...disk]),failedStore=new PersonalPlayStorage(archive,()=> 'must-rollback'),failedDaily=new DailyGame(failedStore,{holes:[def]}),failedLog=new FlightLog(failedStore);const before=JSON.stringify(failedDaily.data);
 await assert.rejects(migrateHybridPlay(failedDaily,failedLog,api,[def]),/disk failure/);assert.equal(failedStore.batch,'legacy');assert.equal(JSON.stringify(failedDaily.data),before);assert.equal(local.size,0);

 // A fresh store needs the migration marker, but has no routes to look up.
 const emptyValues=new Map(),emptyRoot={getItem:k=>emptyValues.get(k)??null,setItem:(k,v)=>emptyValues.set(k,v),removeItem:k=>emptyValues.delete(k)};
 const emptyStore=new PersonalPlayStorage(emptyRoot,()=> 'empty-hybrid');
 const emptyDaily=new DailyGame(emptyStore,{holes:[def]}),emptyLog=new FlightLog(emptyStore);
 await migrateHybridPlay(emptyDaily,emptyLog,api,()=>assert.fail('Fresh visit requested the archive'));
 assert.equal(emptyStore.batch,'empty-hybrid');
 assert.deepEqual(emptyDaily.data.holes,{});
 assert.deepEqual(emptyLog.data.journeys,[]);
 assert.equal(await migrateHybridPlay(emptyDaily,emptyLog,api,()=>assert.fail('Repeated migration')),null);

 // An otherwise empty store can still have a backup with routes to migrate.
 const dailyBackup='word-golf.personal-daily.reset-backup.v1',logBackup='escape-velocity.flight-log.reset-backup.v1';
 const backupValues=new Map([[dailyBackup,JSON.stringify(dailyData)],[logBackup,JSON.stringify(logData)]]);
 const backupRoot={getItem:k=>backupValues.get(k)??null,setItem:(k,v)=>backupValues.set(k,v),removeItem:k=>backupValues.delete(k)};
 const backupStore=new PersonalPlayStorage(backupRoot,()=> 'backup-hybrid');
 const backupDaily=new DailyGame(backupStore,{holes:[def]}),backupLog=new FlightLog(backupStore);
 const changedBackup=JSON.stringify({...logData,batchStartedAt:'changed in another tab'});
 await assert.rejects(migrateHybridPlay(backupDaily,backupLog,api,async()=>{
  backupValues.set(logBackup,changedBackup);
  return [def];
 }),/Saved play changed/);
 assert.equal(backupStore.batch,'legacy');
 assert.equal(backupValues.get(logBackup),changedBackup);
 await migrateHybridPlay(backupDaily,backupLog,api,loadDefinitions);
 assert.equal(archiveLoads,2);
 assert.deepEqual(backupLog.data.journeys,[]);
 assert.deepEqual(JSON.parse(backupStore.getItem(logBackup)).journeys.map(j=>j.id),['valid']);
 assert.equal(JSON.parse(backupStore.getItem(dailyBackup)).holes[id].bestStrokes.strokes,4);
}finally{globalThis.fetch=originalFetch;}
console.log('Hybrid migration passed with isolated stores: selective pruning/promotion, valid score retention, visit-time lower-score replacement, stale tabs, idempotence and failed-transaction rollback.');
