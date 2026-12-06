import assert from 'node:assert/strict';
import {upgradeClevernessStorage} from '../static/cleverness-storage-upgrade.mjs';
import {PersonalPlayStorage,PERSONAL_BATCH_KEY} from '../static/personal-play-storage.mjs';
import {PlayArchiveStorage} from '../static/play-archive.mjs';
import {ACTIVE_CLEVERNESS_VERSION} from '../static/active-cleverness.mjs';
const marker='word-golf.cleverness-storage-version',keys=['escape-velocity.flight-log.v1','escape-velocity.flight-log.reset-backup.v1','word-golf.personal-daily.v1','word-golf.personal-daily.reset-backup.v1'];
function fixture(){
 const local=new Map([[PERSONAL_BATCH_KEY,'old'],['unrelated','keep']]),disk=new Map(keys.map((k,i)=>['word-golf.play.old:'+k,JSON.stringify({version:1,journeys:[],holes:{},test:i,batchStartedAt:'original-date'})])),before=[...disk],root={get length(){return local.size;},key:i=>[...local.keys()][i],getItem:k=>local.get(k)??null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)},backend={read:async()=>[...disk],write:async changes=>{for(const [k,v]of changes)v===null?disk.delete(k):disk.set(k,v);return changes;}};
 return {local,disk,before,root,backend,make:()=>new PersonalPlayStorage(new PlayArchiveStorage(root,backend,[...disk]),()=> 'new')};
}
const f=fixture(),old=f.make(),fresh=f.make();assert.equal(await upgradeClevernessStorage(fresh),true);assert.equal(fresh.batch,'new');assert.equal(f.root.getItem(marker),ACTIVE_CLEVERNESS_VERSION);assert.equal(f.root.getItem('unrelated'),'keep');for(let i=0;i<keys.length;i++){assert.equal(fresh.getItem(keys[i]),f.before[i][1]);assert.equal(f.disk.has(f.before[i][0]),false);}assert.throws(()=>old.setItem(keys[0],'stale'),e=>e.code==='STALE_PLAY_BATCH');
// A previously queued old tab can recreate only its obsolete namespace.
await f.backend.write(new Map([[f.before[0][0],'queued-old-write']]));assert.equal(fresh.getItem(keys[0]),f.before[0][1]);assert.equal(await upgradeClevernessStorage(fresh),false);const late=f.make();late.batch='old';assert.equal(await upgradeClevernessStorage(late),false);assert.equal(late.batch,'new');assert.equal(late.getItem(keys[0]),f.before[0][1]);const reloaded=f.make();assert.equal(reloaded.batch,'new');assert.equal(await upgradeClevernessStorage(reloaded),false);
// An aborted database transaction restores all four exact values and metadata.
const bad=fixture(),s=bad.make(),snapshot=JSON.stringify([...bad.disk]);s.root.backend={...bad.backend,write:async()=>{throw Error('isolated transaction failure');}};await assert.rejects(()=>upgradeClevernessStorage(s),/isolated transaction failure/);assert.equal(s.batch,'old');assert.equal(JSON.stringify([...bad.disk]),snapshot);assert.equal(bad.root.getItem(PERSONAL_BATCH_KEY),'old');assert.equal(bad.root.getItem(marker),null);for(let i=0;i<keys.length;i++)assert.equal(s.getItem(keys[i]),bad.before[i][1]);
console.log('Cleverness storage upgrade passed: all current/history/backup bytes preserved, original batch date unchanged, older cached tabs and queued writes isolated, idempotent reload and full transaction rollback.');
