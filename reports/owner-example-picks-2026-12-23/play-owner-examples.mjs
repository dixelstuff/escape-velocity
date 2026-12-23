import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {chromium} from '/Users/andrew/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs';
const [runtimeArg,urlArg,planArg,outArg]=process.argv.slice(2);
assert(runtimeArg&&urlArg&&planArg&&outArg,'Usage: play-holes.mjs checkout preview-url plan.json output-directory');
const runtime=resolve(runtimeArg),out=resolve(outArg),load=p=>import(pathToFileURL(resolve(runtime,p)));
fs.mkdirSync(out,{recursive:true});
const {adminCollection,publicCollection}=await load('static/public-course.mjs');
const {dailyManifest}=await load('static/public-manifest.mjs');
const {exampleRoutes}=await load('static/example-routes.mjs');
const {RELEASE}=await load('static/combined-cleverness/release.mjs');
const {ACTIVE_OUTGOING_CONTACT_VERSION}=await load('static/contact-adjustments.mjs');
const publicIds=new Set(publicCollection.holes.map(h=>h.id)),numbers=new Map(dailyManifest.holes.map((h,i)=>[h.id,i+1]));
const plan=JSON.parse(fs.readFileSync(planArg));assert(Array.isArray(plan));
const expected={contact:ACTIVE_OUTGOING_CONTACT_VERSION,scorer:RELEASE.score_version};
const hashes=Object.fromEntries(['static/app.js','static/engine.mjs','static/contact-adjustments.mjs','static/combined-cleverness/release.mjs'].map(p=>[p,createHash('sha256').update(fs.readFileSync(resolve(runtime,p))).digest('hex')]));
const profile=resolve(out,'chrome-profile');assert(!fs.existsSync(profile),'Use a fresh output directory; existing browser profile would skip actual replay.');const context=await chromium.launchPersistentContext(profile,{executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,viewport:{width:1440,height:1000},args:['--no-first-run','--no-default-browser-check']});
const page=context.pages()[0]??await context.newPage();const errors=[];const network={requests:0,responses:0,failed:[],httpErrors:[]};page.on('request',()=>network.requests++);page.on('response',r=>{network.responses++;if(r.status()>=400){const e={url:r.url(),status:r.status()};network.httpErrors.push(e);console.error('HTTP ERROR',JSON.stringify(e));}});page.on('requestfailed',r=>{const e={url:r.url(),failure:r.failure()};network.failed.push(e);console.error('REQUEST FAILED',JSON.stringify(e));});page.on('worker',w=>console.log('WORKER',w.url()));page.on('pageerror',e=>(errors.push({type:'pageerror',message:e.message}),console.error('PAGE ERROR',e.message)));page.on('console',m=>{if(m.type()==='error'){errors.push({type:'console',message:m.text()});console.error('CONSOLE ERROR',m.text());}});
const archive=()=>page.evaluate(async()=>{
 const db=await new Promise((res,rej)=>{const r=indexedDB.open('word-golf-play-archive',1);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(String(r.error));});
 const entries=await new Promise((res,rej)=>{const tx=db.transaction('records'),a=[],r=tx.objectStore('records').openCursor();r.onsuccess=()=>{const c=r.result;if(c){a.push([c.key,c.value]);c.continue();}};tx.oncomplete=()=>res(a);tx.onerror=()=>rej(String(tx.error));});db.close();
 return entries.map(([key,value])=>({key,value:(()=>{try{return JSON.parse(value);}catch{return value;}})()}));
});
const journeys=async id=>(await archive()).flatMap(r=>r.value?.journeys??[]).filter(j=>j.state?.challenge?.id===id);
const latest=async id=>(await journeys(id)).sort((a,b)=>String(a.updatedAt).localeCompare(String(b.updatedAt))).at(-1);
async function waitFor(fn,label,timeout=120000){const start=Date.now();let logged=0;while(Date.now()-start<timeout){const v=await fn();if(v)return v;if(Date.now()-start>logged+15000){logged=Date.now()-start;console.log('WAIT',label,Math.round(logged/1000)+'s',JSON.stringify(network));fs.writeFileSync(resolve(out,'live-progress.json'),JSON.stringify({label,elapsed:logged,network,errors,results},null,2)+'\n');}await page.waitForTimeout(150);}throw Error('Timed out: '+label);}
const results=[],allJourneys=new Map();
try{
 const url=new URL(urlArg);url.searchParams.delete('admin');await page.goto(url.href,{waitUntil:'domcontentloaded'});
 await page.locator('#personal-hole-picker').waitFor({state:'attached',timeout:180000});
 await waitFor(()=>page.locator('#word').isEnabled(),'initial word data',180000);
 for(const item of plan){
  const h=adminCollection.holes.find(h=>h.id===item.id)??adminCollection.holes.find(h=>numbers.get(h.id)===item.number);assert(h,'Unknown hole '+JSON.stringify(item));
  const r={number:numbers.get(h.id),id:h.id,tee:h.settings.start,dogleg:h.settings.waypoint.word,flag:h.settings.target,public:publicIds.has(h.id),notes:item.notes,attempts:[]};results.push(r);
  const picker=page.locator('#personal-hole-picker');const details=page.locator('#personal-testing');if(await details.count()&&await details.getAttribute('open')===null)await page.locator('#personal-testing > summary').click();
  await picker.selectOption(h.date);await waitFor(async()=>{const j=await latest(h.id);return j&&j.state?.start===h.settings.start&&await page.locator('#word').isEnabled();},'navigate '+r.number);
  if(await details.count()&&await details.getAttribute('open')!==null)await page.locator('#personal-testing > summary').click();
  for(const [index,words] of (item.routes??[item.words]).entries()){
   if(index){const tee=page.locator('[data-resume-through="0"]').first();assert(await tee.count(),'No normal tee retry control');await tee.click();await waitFor(()=>page.locator('#word').isEnabled(),'tee retry');}
   const attempt={words,submissions:[]};r.attempts.push(attempt);
   for(const word of words){
    const before=await latest(h.id);if(before?.state.won)break;const prior=JSON.stringify((await journeys(h.id)).map(j=>[j.id,j.entries?.length]));
    await page.locator('#word').fill(word);await page.locator('#launch').click();
    const j=await waitFor(async()=>{const js=await journeys(h.id);return JSON.stringify(js.map(j=>[j.id,j.entries?.length]))!==prior?js.sort((a,b)=>String(a.updatedAt).localeCompare(String(b.updatedAt))).at(-1):null;},'persist shot '+r.number+' '+word);
    const submitted=[...j.entries].reverse().find(e=>e.word===word&&!e.event?.automatic);attempt.submissions.push({typed:word,entry:submitted,state:structuredClone(j.state),status:await page.locator('#status').textContent()});
    console.log(r.number,word,submitted?.event?.outcome,j.state.current,j.state.won?'WON':'');
    if(j.state.won)break;if(submitted?.error||submitted?.event?.success===false){attempt.failure=submitted;break;}
    await waitFor(()=>page.locator('#word').isEnabled(),'next word');
   }
   let final=await latest(h.id);attempt.won=!!final?.state.won;
   if(attempt.won){final=await waitFor(async()=>{const j=await latest(h.id);return j?.cleverness_playtest?.band_free?.version===expected.scorer?j:null;},'worker score '+r.number,240000);assert.equal(final.state.contact_adjustment.version,expected.contact);assert.equal(final.cleverness_playtest.band_free.version,expected.scorer);await page.locator('#arrival-banner').waitFor({state:'visible'});const ex=exampleRoutes[h.id];assert.deepEqual(final.state.route,ex.route);assert.equal(final.state.attempts,ex.strokes);assert.equal(final.cleverness_playtest.band_free.score,ex.score);await page.locator('#example-route-card').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('[data-example-outcome]')?.textContent==='You matched our example');attempt.displayedExample=await page.locator('#example-route-card').innerText();attempt.resultText=await page.locator('#arrival-attempt').textContent();}
   attempt.journey=final;attempt.actualDoglegLanding=final?.state.leg_start;attempt.waypointEvent=final?.entries.find(e=>e.event?.waypoint_reached);attempt.screenshot=resolve(out,`${r.number}-attempt-${index+1}.png`);await page.screenshot({path:attempt.screenshot,fullPage:true});
   for(const j of await journeys(h.id))allJourneys.set(j.id,j);
   fs.writeFileSync(resolve(out,'play-evidence.json'),JSON.stringify({runtime,url:url.href,expected,hashes,network,errors,results},null,2)+'\n');fs.writeFileSync(resolve(out,'agent-play-export.json'),JSON.stringify({play:{version:1,journeys:[...allJourneys.values()]}},null,2)+'\n');
   if(attempt.won)break;
  }
  console.log('HOLE',r.number,r.attempts.at(-1)?.won?'FINISHED':'UNFINISHED');
 }
 fs.writeFileSync(resolve(out,'archive-records.json'),JSON.stringify(await archive(),null,2)+'\n');
}catch(error){errors.push({type:'harness',message:error.stack??error.message});try{await page.screenshot({path:resolve(out,'interrupted.png'),fullPage:true});fs.writeFileSync(resolve(out,'interrupted-dom.txt'),await page.locator('body').innerText());const records=await archive();fs.writeFileSync(resolve(out,'interrupted-archive.json'),JSON.stringify(records,null,2)+'\n');for(const record of records)for(const j of record.value?.journeys??[])allJourneys.set(j.id,j);fs.writeFileSync(resolve(out,'agent-play-export.json'),JSON.stringify({play:{version:1,journeys:[...allJourneys.values()]}},null,2)+'\n');}catch{}fs.writeFileSync(resolve(out,'play-evidence.json'),JSON.stringify({runtime,url:urlArg,expected,hashes,network,errors,results},null,2)+'\n');throw error;}finally{await context.close();}
console.log(JSON.stringify({expected,finished:results.filter(r=>r.attempts.some(a=>a.won)).length,total:results.length,errors},null,2));
