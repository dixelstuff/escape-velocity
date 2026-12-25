/** Isolated entry-point checks; no personal profiles or player data. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
import {publicCollection,adminCollection} from '../static/public-course.mjs';
import {NEWLY_BLOCKED_PLAY_WORDS} from '../static/playable-vocabulary.mjs';
const {chromium,devices}=await import(process.env.PLAYWRIGHT_MODULE??'/private/tmp/wg-top400-browser-tools/node_modules/playwright-core/index.mjs');
const W=process.cwd(),B=process.env.WORD_GOLF_BASELINE_RUNTIME??'/private/tmp/wg-dec25-top600-thirty',R='reports/vocabulary-app-release-2026-12-25';
const {createBrowserClient:oldClient}=await import(pathToFileURL(B+'/static/engine.mjs'));
const beforeFetch=globalThis.fetch;globalThis.fetch=async u=>new Response(fs.readFileSync(new URL(u)));
const old=await oldClient({progressive:false});let savedHole,saved;
for(const h of publicCollection.holes){await old.request('new',h.settings);const r=await old.request('submit',{word:'henry'});if(r.event.success&&!r.state.won){savedHole=h;saved=r.state;break;}}
assert(savedHole,'Historical successful HENRY fixture exists');
const model=JSON.parse(fs.readFileSync('static/model/config.json'));
await old.request('new',publicCollection.holes[0].settings);
let complete;for(const word of ['judge','evidence'])complete=(await old.request('submit',{word})).state;assert(complete.won);
globalThis.fetch=beforeFetch;
let root=W+'/static',server;
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp'};
if(!process.env.WORD_GOLF_PREVIEW){server=createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost'),p=path.join(root,u.pathname==='/'?'index.html':u.pathname),s=fs.statSync(p);res.writeHead(200,{'Content-Type':mime[path.extname(p)]??'application/octet-stream','Content-Length':s.size});fs.createReadStream(p).pipe(res);}catch{res.writeHead(404).end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));}
const base=process.env.WORD_GOLF_PREVIEW??'http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--no-proxy-server']});
const rows=[];
async function records(page){return page.evaluate(async()=>{const db=await new Promise((ok,no)=>{const q=indexedDB.open('word-golf-play-archive',1);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});try{return await new Promise((ok,no)=>{const t=db.transaction('records'),q=t.objectStore('records').openCursor(),a=[];q.onsuccess=()=>{const c=q.result;if(c){a.push([c.key,c.value]);c.continue();}};t.oncomplete=()=>ok(Object.fromEntries(a));t.onerror=()=>no(t.error);});}finally{db.close();}});}
async function journey(page,predicate){const until=Date.now()+240000;while(Date.now()<until){const all=await records(page);const log=Object.entries(all).find(([k])=>k.endsWith('escape-velocity.flight-log.v1'));if(log){const j=JSON.parse(log[1]).journeys.findLast(predicate);if(j)return j;}await new Promise(r=>setTimeout(r,200));}throw Error('Journey not persisted');}
async function ready(page,n){await page.waitForFunction(n=>document.querySelector('#personal-hole-picker')?.options.length===n&&!document.querySelector('#word')?.disabled,n,{timeout:240000});}
async function choose(page,h){await page.locator('#personal-hole-picker').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}));},h.date);await page.waitForFunction(w=>document.querySelector('[data-current-word]')?.textContent.toLowerCase()===w&&!document.querySelector('#word').disabled,h.settings.start,{timeout:240000});}
async function submit(page,w){await page.locator('#word').fill(w);await page.locator('#launch-form').evaluate(f=>f.requestSubmit());}
function fixture(){const record={id:savedHole.id,date:savedHole.date,tee:saved.start,flag:saved.final_target,journeyId:'vocabulary-old-henry'};return {'word-golf.personal-daily.v1':JSON.stringify({version:1,hybridMigration:'hybrid-arrival-policy-v1',selected:savedHole.date,lastOpenedDay:new Date().toISOString().slice(0,10),holes:{[savedHole.id]:record}}),'escape-velocity.flight-log.v1':JSON.stringify({version:1,hybridMigration:'hybrid-arrival-policy-v1',activeId:'vocabulary-old-henry',journeys:[{id:'vocabulary-old-henry',model_sha:model.vector_sha256,state:saved,entries:[],updatedAt:new Date().toISOString(),startedAt:new Date().toISOString()}]}),'word-golf.personal-daily.reset-backup.v1':'synthetic-preserved-backup'};}
try{
 for(const [mobile,admin] of [[false,false],[true,true]]){
  const options={...(mobile?devices['iPhone 13']:{viewport:{width:1280,height:900}}),reducedMotion:'reduce'};
  let context=await browser.newContext(options),page=await context.newPage(),errors=[],engineUrls=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/engine.mjs?'))engineUrls.push(r.url());});
  console.log('Opening fresh',mobile,admin);await page.goto(base+(admin?'?admin=1':''));await ready(page,admin?914:884);await choose(page,publicCollection.holes[0]);console.log('Ready fresh',mobile,admin);
  const order=await page.locator('#personal-hole-picker option').evaluateAll(a=>a.map(x=>x.value)),collection=admin?adminCollection:publicCollection,pending=new Set(collection.reviewHoleIds??[]);assert.deepEqual(order,(admin?[...collection.holes.filter(h=>pending.has(h.id)),...collection.holes.filter(h=>!pending.has(h.id))]:collection.holes).map(h=>h.date));
  for(const [i,w]of NEWLY_BLOCKED_PLAY_WORDS.entries()){
   await submit(page,i%2?' '+w.toUpperCase()+' ':w);
   await page.waitForFunction(()=>document.querySelector('#shot-notice-text')?.textContent==='Word not allowed. Try another.'&&!document.querySelector('#word').disabled,null,{timeout:30000});
   assert.equal((await page.locator('[data-current-word]').textContent()).toLowerCase(),publicCollection.holes[0].settings.start);
  }
  console.log('Rejected all99',mobile,admin);const blocked=await records(page);for(const [k,v]of Object.entries(blocked))if(k.endsWith('escape-velocity.flight-log.v1'))assert(!JSON.parse(v).journeys.some(j=>j.state.history.some(s=>NEWLY_BLOCKED_PLAY_WORDS.includes(s.word))));
  for(const word of ['judge','evidence']){await submit(page,word);if(word==='judge')await page.waitForFunction(()=>document.querySelector('[data-current-word]')?.textContent.toLowerCase()==='judge'&&!document.querySelector('#word').disabled,null,{timeout:240000});}
  const won=await journey(page,j=>j.state.won&&j.state.start==='character'&&j.cleverness_playtest?.band_free?.version==='combined-swow-monotone-target-norm-v18');assert.deepEqual(won.state.route,complete.route);assert.equal(won.state.attempts,complete.attempts);
  console.log('Fresh finished',mobile,admin);const key=won.cleverness_playtest.key;await page.reload();await page.waitForFunction(()=>!document.querySelector('#arrival-banner').hidden,null,{timeout:240000});assert.equal((await journey(page,j=>j.id===won.id)).cleverness_playtest.key,key);
  assert(engineUrls.some(u=>u.endsWith('/engine.mjs?v=vocabulary-cleanup-dec25-v1')),'New browser-client engine fetched through versioned app import');assert.deepEqual(errors,[]);await page.screenshot({path:R+'/'+(mobile?'mobile-admin':'desktop-public')+'.png',fullPage:true});
  rows.push({mobile,admin,scenario:'fresh',selector:order.length,blocked:99,zeroBlockedHistory:true,route:won.state.route,strokes:won.state.attempts,scoreVersion:won.cleverness_playtest.band_free.version,reloadScoreKeyPreserved:true,errors});await context.close();
  console.log('Opening historical',mobile,admin);context=await browser.newContext(options);const values=fixture();await context.addInitScript(v=>{if(localStorage.getItem('vocabulary-fixture-seeded'))return;localStorage.setItem('vocabulary-fixture-seeded','1');for(const [k,x]of Object.entries(v))localStorage.setItem(k,x);},values);page=await context.newPage();errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+(admin?'?admin=1':''));await ready(page,admin?914:884);await page.waitForFunction(()=>document.querySelector('[data-current-word]')?.textContent.toLowerCase()==='henry',null,{timeout:240000});
  assert.deepEqual((await journey(page,j=>j.id==='vocabulary-old-henry')).state,saved);
  await submit(page,' HENRY ');await page.waitForFunction(()=>document.querySelector('#shot-notice-text')?.textContent==='Word not allowed. Try another.',null,{timeout:30000});assert.deepEqual((await journey(page,j=>j.id==='vocabulary-old-henry')).state,saved);
  await page.reload();await ready(page,admin?914:884);assert.deepEqual((await journey(page,j=>j.id==='vocabulary-old-henry')).state,saved);
  let rollback=false;
  if(server){root=B+'/static';await page.reload();await ready(page,admin?914:884);assert.deepEqual((await journey(page,j=>j.id==='vocabulary-old-henry')).state,saved);root=W+'/static';await page.reload();await ready(page,admin?914:884);assert.deepEqual((await journey(page,j=>j.id==='vocabulary-old-henry')).state,saved);rollback=true;}
  assert.deepEqual(errors,[]);rows.push({mobile,admin,scenario:'historical-HENRY',savedStatePreserved:true,newSubmissionBlocked:true,reload:true,renderedRollback:rollback,errors});await context.close();console.log('Passed',mobile?'mobile admin':'desktop public');
 }
 fs.writeFileSync(R+'/'+(process.env.WORD_GOLF_PREVIEW?'live-browser':'local-browser')+'.json',JSON.stringify({base,isolatedContexts:true,personalStorageAccessed:false,rows},null,2)+'\n');
}finally{await browser.close();server?.close();}
