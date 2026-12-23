/** Isolated normal-entry gameplay, saved-upgrade and worker-score checks. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {createBrowserClient:oldClient}=await import(pathToFileURL(resolve(process.env.WORD_GOLF_BASELINE_RUNTIME??'/tmp/wg-outgoing-review-20261223','static/engine.mjs')));
import {dailyManifest} from '../static/public-manifest.mjs';
import {publicCollection,adminCollection} from '../static/public-course.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {CombinedClevernessAnalyser,RELEASE} from '../static/combined-cleverness/index.mjs';
const {chromium,devices}=await import(process.env.PLAYWRIGHT_MODULE??'/Users/andrew/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs');
const base=process.env.WORD_GOLF_PREVIEW??'http://127.0.0.1:8798/escape-velocity/';
const out='reports/combined-outgoing-stats-pair-cleanup-2026-12-23/browser';fs.mkdirSync(out,{recursive:true});
const originalFetch=globalThis.fetch;
const fileFetch=async url=>new Response(fs.readFileSync(new URL(url)));
globalThis.fetch=fileFetch;
const old=await oldClient({progressive:false}),h=dailyManifest.holes[8];
let r=await old.request('new',{...h.settings,challenge:{version:'stroke-play-v1',id:h.id,par:5,attempt:1,unlimited:true}});
for(const word of ['look','designer'])r=await old.request('submit',{word});
const partial=structuredClone(r.state);
r=await old.request('submit',{word:'home'});assert(r.state.won);const complete=r.state;
const {e,config}=loadResearchModel(),analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:fileFetch});
const oldReport=await analyser.analyse(complete);
globalThis.fetch=originalFetch;
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-proxy-server']});
const results=[];
async function records(page){return page.evaluate(async()=>{
  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('word-golf-play-archive',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
  try{
    const all=await new Promise((resolve,reject)=>{const tx=db.transaction('records'),q=tx.objectStore('records').openCursor(),rows=[];q.onsuccess=()=>{const c=q.result;if(c){rows.push([c.key,c.value]);c.continue();}};tx.oncomplete=()=>resolve(rows);tx.onerror=()=>reject(tx.error);});
    const batch=localStorage.getItem('word-golf.personal-play.batch.v1'),prefix=batch&&batch!=='legacy'?'word-golf.play.'+batch+':':'';
    return Object.fromEntries(all.filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k.slice(prefix.length),v]));
  }finally{db.close();}
});}
async function until(fn,label){const limit=Date.now()+180000;while(Date.now()<limit){const value=await fn();if(value)return value;await new Promise(resolve=>setTimeout(resolve,250));}throw Error('Timed out: '+label);}
async function journey(page,predicate){return until(async()=>{const values=await records(page),log=JSON.parse(values['escape-velocity.flight-log.v1']??'{"journeys":[]}');return log.journeys.findLast(predicate);},'persisted journey');}
async function ready(page){const count=new URL(page.url()).searchParams.get('admin')==='1'?adminCollection.holes.length:publicCollection.holes.length;await page.waitForFunction(n=>document.querySelector('#personal-hole-picker')?.options.length===n&&!document.querySelector('#personal-hole-picker').disabled,count,{timeout:120000});}
async function lie(page,word){await page.waitForFunction(w=>document.querySelector('[data-current-word]')?.textContent.toLowerCase()===w&&!document.querySelector('#word').disabled,word,{timeout:120000});}
async function choose(page,number){const hole=dailyManifest.holes[number-1];await page.locator('#personal-testing > summary').click();await page.locator('#personal-hole-picker').selectOption(hole.date);await page.locator('#personal-testing > summary').click();await lie(page,hole.settings.start);}
async function submit(page,word){await page.locator('#word').fill(word);await page.locator('#launch').click();}
async function finished(page){await page.waitForFunction(()=>!document.querySelector('#arrival-banner').hidden&&/\d+\/100/.test(document.querySelector('#arrival-attempt')?.textContent),null,{timeout:180000});}
function fixture(state){
  const record={id:h.id,date:h.date,tee:state.start,flag:state.final_target,...state.won?{bestStrokes:{state,strokes:state.attempts,route:state.route,cleverness:oldReport.band_free.unrounded_score,scoreVersion:RELEASE.score_version}}:{journeyId:'synthetic-old-save'}};
  const daily={version:1,hybridMigration:'hybrid-arrival-policy-v1',selected:h.date,lastOpenedDay:new Date().toISOString().slice(0,10),holes:{[h.id]:record}};
  const log={version:1,hybridMigration:'hybrid-arrival-policy-v1',activeId:state.won?null:'synthetic-old-save',journeys:[{id:'synthetic-old-save',model_sha:config.vector_sha256,state,entries:[],updatedAt:new Date().toISOString(),startedAt:new Date().toISOString(),...state.won?{cleverness_playtest:oldReport}:{}}]};
  return {'word-golf.personal-daily.v1':JSON.stringify(daily),'escape-velocity.flight-log.v1':JSON.stringify(log),'word-golf.personal-daily.reset-backup.v1':'synthetic-daily-backup-unchanged','escape-velocity.flight-log.reset-backup.v1':'synthetic-flight-backup-unchanged'};
}
try{
  for(const [mobile,admin] of [[false,false],[false,true],[true,false],[true,true]]){
    const options={...mobile?devices['iPhone 13']:{viewport:{width:1280,height:900}},reducedMotion:'reduce'};
    let context=await browser.newContext(options),page=await context.newPage(),errors=[],urls=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>urls.push(r.url()));
    await page.goto(base+(admin?'?admin=1':''));await ready(page);
    if(admin){await choose(page,836);await submit(page,'friend');await lie(page,'friend');await submit(page,'boat');}
    else{await choose(page,9);await submit(page,'look');await lie(page,'look');await submit(page,'designer');await lie(page,'designer');await submit(page,'home');}
    const miss=await journey(page,j=>j.state.start===(admin?'warm':'dig')&&j.state.history.some(s=>s.word===(admin?'boat':'home')&&!s.assumed));
    assert.equal(miss.state.history.at(-1).success,false);assert.equal(miss.state.contact_adjustment.version,'frequency-phrases-v17');
    await choose(page,1);await submit(page,'judge');await lie(page,'judge');await submit(page,'evidence');await finished(page);
    const won=await journey(page,j=>j.state.start==='character'&&j.state.won&&j.cleverness_playtest?.band_free?.version===RELEASE.score_version);
    assert.deepEqual(won.state.route,['character','judge','evidence','frame']);assert.equal(won.state.contact_adjustment.version,'frequency-phrases-v17');
    await page.reload();await ready(page);await finished(page);
    assert(urls.filter(url=>/\/engine\.mjs\?/.test(url)).every(url=>url.endsWith('combined-dec23-v1')));
    assert.deepEqual(errors,[]);await page.screenshot({path:out+'/'+(mobile?'mobile':'desktop')+'-'+(admin?'admin':'public')+'-finish.png',fullPage:true});
    results.push({mobile,admin,scenario:'fresh',miss:admin?'friend|boat':'designer|home',positiveFinish:won.state.route,strokes:won.state.attempts,score:won.cleverness_playtest.band_free.unrounded_score,scoreVersion:RELEASE.score_version,rule:'frequency-phrases-v17',reload:true,errors});await context.close();
    for(const [name,state] of [['completed',complete],['partial',partial]]){
      context=await browser.newContext(options);page=await context.newPage();errors=[];page.on('pageerror',e=>errors.push(e.message));
      const values=fixture(state);
      await context.addInitScript(values=>{if(localStorage.getItem('smooth-fixture-seeded'))return;localStorage.setItem('smooth-fixture-seeded','1');for(const [k,v]of Object.entries(values))localStorage.setItem(k,v);},values);
      await page.goto(base+(admin?'?admin=1':''));await ready(page);
      if(state.won)await finished(page);else await lie(page,'designer');
      const saved=await journey(page,j=>j.id==='synthetic-old-save');assert.deepEqual(saved.state,state);
      if(state.won)assert.equal(saved.cleverness_playtest.key,oldReport.key);
      let stored=await records(page);
      for(const k of ['word-golf.personal-daily.reset-backup.v1','escape-velocity.flight-log.reset-backup.v1'])assert.equal(stored[k],values[k]);
      if(!state.won){
        await submit(page,'home');const adopted=await journey(page,j=>j.state.history.some(s=>s.word==='home'&&!s.assumed));
        assert.equal(adopted.state.history.at(-1).success,false);assert.equal(adopted.state.contact_adjustment.version,'frequency-phrases-v17');
        assert.equal(adopted.state.contact_adjustment.after,state.history.length);assert.deepEqual(adopted.state.history.slice(0,state.history.length),state.history);
      }
      await page.reload();await ready(page);if(state.won)await finished(page);
      assert.deepEqual(errors,[]);results.push({mobile,admin,scenario:'old-'+name,oldRule:state.contact_adjustment.version,historyPreserved:true,backupBytesPreserved:true,scoreKeyPreserved:state.won,commitOnlyAdoption:!state.won,errors});await context.close();console.log(mobile?'mobile':'desktop',admin?'admin':'public',name,'passed');
    }
  }
  fs.writeFileSync(out+'/results.json',JSON.stringify({base,results},null,2)+'\n');console.log('Public/admin desktop and mobile-emulated fresh, old-finish and partial-save checks passed.');
}finally{await browser.close();}
