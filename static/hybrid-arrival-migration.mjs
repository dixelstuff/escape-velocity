/** Approved selective clean migration. Never run against real storage in tests. */
import {HYBRID_POLICY_VERSION,hybridSettings} from './hybrid-arrival-policy.mjs?v=wg20-faster-startup-v1';
const DAILY='word-golf.personal-daily.v1',LOG='escape-velocity.flight-log.v1',DAILY_BACKUP='word-golf.personal-daily.reset-backup.v1',LOG_BACKUP='escape-velocity.flight-log.reset-backup.v1';
const ordinary=s=>!!s?.waypoint&&!s.semantic_bunker&&!s.bunker_experiment&&!s.headwind&&!s.word_model;
export async function cleanHybridRecords(dailyData,logData,definitions,replay,{certifyCustom}={}){
 const daily=structuredClone(dailyData),log=structuredClone(logData),defs=new Map(definitions.map(h=>[h.id,h])),cache=new Map();let removed=0,retained=0;
 if(daily.customHoles&&certifyCustom){const customs=[];for(const h of daily.customHoles){if(!ordinary(h.settings)){customs.push(h);defs.set(h.id,h);continue;}const certified=await certifyCustom(h);if(certified){customs.push(certified);defs.set(h.id,certified);}}daily.customHoles=customs;}
 const validate=async(s,id)=>{
  if(!ordinary(s))return {valid:true,state:s,untouched:true};
  const def=defs.get(id);if(!def)return {valid:false};
  const key=JSON.stringify([id,s.won,s.attempts,s.route,s.history?.map(h=>[h.word,!!h.success])]);
  if(!cache.has(key))cache.set(key,Promise.resolve(replay(s,def)));
  return cache.get(key);
 };
 const journeys=[];
 for(const j of log.journeys??[]){const result=await validate(j.state,j.state?.challenge?.id);if(!result.valid){removed++;continue;}if(!result.untouched){j.state=result.state;delete j.cleverness_playtest;delete j.skill;j.entries=(j.entries??[]).map(entry=>{if(!entry.event)return entry;const events=entry.event.automatic?result.state.automatic_shots:result.state.history,event=events.find(h=>h.attempt===entry.event.attempt&&h.word===entry.event.word);return event?{...entry,event:structuredClone(event)}:entry;});retained++;}journeys.push(j);}
 log.journeys=journeys;if(!journeys.some(j=>j.id===log.activeId))log.activeId=null;
 for(const [id,h]of Object.entries(daily.holes??{})){
  if(!defs.has(id)&&!id.startsWith('custom-bunker-')){delete daily.holes[id];continue;}
  const candidates=[];
  for(const field of ['bestStrokes','bestCleverness','pendingCleverness']){
   const b=h[field];if(!b)continue;
   const saved=b.state??{start:h.tee,waypoint:{word:h.waypoint},final_target:h.flag,won:true,attempts:b.strokes,route:b.route,challenge:{id,version:'stroke-play-v1',par:5,unlimited:true,attempt:b.attempt??1}};
   const result=await validate(saved,id);
   if(!result.valid){delete h[field];removed++;continue;}
   if(!result.untouched){b.state=result.state;b.clevernessNeedsRefresh=true;retained++;}candidates.push(b);
  }
  if(candidates.length){
   h.bestStrokes=[...candidates].sort((a,b)=>a.strokes-b.strokes||(b.cleverness??b.unrounded??-1)-(a.cleverness??a.unrounded??-1))[0];
   const highest=[...candidates].filter(b=>Number.isFinite(b.unrounded??b.cleverness)).sort((a,b)=>(b.unrounded??b.cleverness)-(a.unrounded??a.cleverness))[0];
   if(highest){const n=highest.unrounded??highest.cleverness;h.bestCleverness={...highest,unrounded:n,score:Math.round(n),version:highest.version??highest.scoreVersion};}
   delete h.pendingCleverness;
  }else{delete h.completedAt;delete h.bestStrokes;delete h.bestCleverness;delete h.pendingCleverness;}
  if(!journeys.some(j=>j.id===h.journeyId))delete h.journeyId;
 }
 daily.hybridMigration=HYBRID_POLICY_VERSION;log.hybridMigration=HYBRID_POLICY_VERSION;
 return {daily,log,removed,retained};
}
function hasSavedHoles(daily,log){
  return Object.keys(daily?.holes??{}).length>0||
    (daily?.customHoles?.length??0)>0||(log?.journeys?.length??0)>0;
}

export async function migrateHybridPlay(daily,log,api,definitionsOrLoad,{certifyCustom}={}){
 if(daily.data.hybridMigration===HYBRID_POLICY_VERSION&&log.data.hybridMigration===HYBRID_POLICY_VERSION)return null;
 const storage=daily.storage;if(!storage||daily.unreadable||log.unreadableRaw)throw Error('Saved routes could not be checked. Reload to retry.');
 await storage.root?.refresh?.();daily.refreshSaved();log.refreshSaved();
 const beforeDaily=JSON.stringify(daily.data),beforeLog=JSON.stringify(log.data),beforeBatch=storage.batch;
 const db=storage.getItem(DAILY_BACKUP),lb=storage.getItem(LOG_BACKUP);
 const parse=value=>{try{return JSON.parse(value||'null');}catch{return null;}},oldDailyBackup=parse(db),oldLogBackup=parse(lb);
 const migrateBackup=oldDailyBackup?.version===1||oldLogBackup?.version===1;
 // Keep the same atomic migration for empty stores, but only load the archive
 // if a save or backup can actually reference a hole in it.
 let definitions=definitionsOrLoad;
 if(typeof definitionsOrLoad==='function'){
  const needsArchive=hasSavedHoles(daily.data,log.data)||
    (migrateBackup&&hasSavedHoles(oldDailyBackup,oldLogBackup));
  definitions=needsArchive?await definitionsOrLoad():[];
 }
 const replay=(state,def)=>api('hybrid-replay',{state,settings:def.settings});
 const cleaned=await cleanHybridRecords(daily.data,log.data,definitions,replay,{certifyCustom});
 const backups={};
 if(migrateBackup){const backup=await cleanHybridRecords(oldDailyBackup??{version:1,holes:{}},oldLogBackup??{version:1,journeys:[]},[...definitions,...(cleaned.daily.customHoles??[])],replay,{certifyCustom});if(oldDailyBackup)backups[DAILY_BACKUP]=JSON.stringify(backup.daily);if(oldLogBackup)backups[LOG_BACKUP]=JSON.stringify(backup.log);}
 // Re-read after async analysis; never overwrite another tab's intervening play.
 await storage.root?.refresh?.();daily.refreshSaved();log.refreshSaved();
 if(storage.batch!==beforeBatch||JSON.stringify(daily.data)!==beforeDaily||JSON.stringify(log.data)!==beforeLog||
    storage.getItem(DAILY_BACKUP)!==db||storage.getItem(LOG_BACKUP)!==lb)
  throw Error('Saved play changed during the rule update. Reload to retry safely.');
 const write=()=>storage.newBatch(()=>{storage.setItem(DAILY,JSON.stringify(cleaned.daily));storage.setItem(LOG,JSON.stringify(cleaned.log));for(const[k,v]of Object.entries(backups))storage.setItem(k,v);});
 try{if(storage.root?.transaction)await storage.root.transaction(write);else write();}
 catch(error){storage.batch=beforeBatch;throw error;}
 daily.data=cleaned.daily;log.data=cleaned.log;daily.savedRaw=JSON.stringify(cleaned.daily);log.savedRaw=JSON.stringify(cleaned.log);log.backup=backups[LOG_BACKUP]?JSON.parse(backups[LOG_BACKUP]):null;
 return {removed:cleaned.removed,retained:cleaned.retained};
}
