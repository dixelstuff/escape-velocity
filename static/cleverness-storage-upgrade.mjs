import {ACTIVE_CLEVERNESS_VERSION} from './active-cleverness.mjs?v=cc12-authored-breadth-v1';
import {PERSONAL_BATCH_KEY} from './personal-play-storage.mjs?v=cc12-watched28-nr02-v11';
const MARKER='word-golf.cleverness-storage-version';
const KEYS=['escape-velocity.flight-log.v1','escape-velocity.flight-log.reset-backup.v1','word-golf.personal-daily.v1','word-golf.personal-daily.reset-backup.v1'];
/** Preserve every byte of play/history/backups while fencing off older cached scoring tabs.
 * Only the internal storage namespace changes; this is not a play-history reset.
 */
export async function upgradeClevernessStorage(storage){
 if(!storage?.newBatch)return false;
 const root=storage.root;
 const upgrade=async()=>{
  await root.refresh?.();
  // No app models have been constructed yet; adopt a namespace another new tab
  // may have committed while this tab was waiting for the exclusive lock.
  storage.batch=root.getItem(PERSONAL_BATCH_KEY)||'legacy';storage.assertCurrent();
  if(root.getItem(MARKER)===ACTIVE_CLEVERNESS_VERSION)return false;
  const previous=storage.batch,oldMarker=root.getItem(MARKER),values=KEYS.map(key=>[key,storage.getItem(key)]);
  const write=()=>storage.newBatch(()=>{for(const [key,value]of values)if(value!==null)storage.setItem(key,value);root.setItem(MARKER,ACTIVE_CLEVERNESS_VERSION);});
  try{if(root.transaction)await root.transaction(write);else write();}
  catch(error){storage.batch=previous;if(!root.transaction){oldMarker===null?root.removeItem(MARKER):root.setItem(MARKER,oldMarker);root.setItem(PERSONAL_BATCH_KEY,previous==='legacy'?'legacy':previous);}throw error;}
  return true;
 };
 const locks=globalThis.navigator?.locks;
 return locks?.request?locks.request('word-golf-cleverness-storage-upgrade',upgrade):upgrade();
}
