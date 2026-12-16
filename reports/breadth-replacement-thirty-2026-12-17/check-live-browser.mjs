import fs from 'node:fs';import assert from 'node:assert/strict';
import {dailyManifest as manifest} from '../../static/public-manifest.mjs';
const {chromium,devices}=await import('/Users/andrew/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs');
const D='reports/breadth-replacement-thirty-2026-12-17/',c=JSON.parse(fs.readFileSync(D+'curation.json')),base=process.argv[2]??'http://127.0.0.1:8899/',label=process.argv[3]??'preview';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}),rows=[];
try{
 await Promise.all([[false,false],[true,false],[false,true]].map(async ([mobile,admin],index)=>{
  const context=await browser.newContext(mobile?{...devices['iPhone 13'],reducedMotion:'reduce'}:{viewport:{width:1280,height:900},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.goto(base+(admin?'?admin=1':''));
  await page.waitForFunction(()=>document.querySelector('#personal-hole-picker')?.options.length===677&&!document.querySelector('#word').disabled,null,{timeout:120000});
  const options=await page.locator('#personal-hole-picker option').evaluateAll(ns=>ns.map(n=>({value:n.value,text:n.textContent})));
  assert.equal(options.length,677);
  for(const[i,h]of manifest.holes.entries()){assert.equal(options[i].value,h.date);for(const w of [h.settings.start,h.settings.waypoint.word,h.settings.target])assert(options[i].text.includes(w.toUpperCase()));}
  for(const id of c.withdrawnIds)assert(!options.some(o=>o.value===id.replace('daily-','')));
  for(const[i,id]of c.promotedIds.entries())assert.equal(options[c.promotionPositions[i]-1].value,id.replace('daily-',''));

  const checked=[];
  for(const n of [648,662,677]){
   const h=manifest.holes[n-1];await page.locator('#personal-testing > summary').click();await page.locator('#personal-hole-picker').selectOption(h.date);await page.locator('#personal-testing > summary').click();
   await page.waitForFunction(w=>document.querySelector('[data-current-word]')?.textContent.toLowerCase()===w&&!document.querySelector('#word').disabled,h.settings.start);assert.equal(await page.locator('#hole-number').textContent(),'#'+n);checked.push({number:n,id:h.id,tee:h.settings.start});
  }
  await page.reload();await page.waitForFunction(()=>document.querySelector('#hole-number')?.textContent==='#677'&&!document.querySelector('#word').disabled,null,{timeout:120000});
  assert.deepEqual(errors,[]);if(!admin)await page.screenshot({path:D+label+'-'+(mobile?'mobile':'desktop')+'.png',fullPage:true});
  rows[index]={mobileEmulation:mobile,admin,selectorDefinitionsMatched:677,promotionsMatched:c.promotedIds.length,withdrawalsAbsent:c.withdrawnIds.length,allRetainedDefinitionsMatched:true,newBatchChecked:checked,reloadRetainedSelection:true,pageErrors:errors};await context.close();console.log(label,mobile?'mobile':'desktop',admin?'admin':'public','passed');
 }));
}finally{await browser.close();}
fs.writeFileSync(D+label+'-browser.json',JSON.stringify({base,isolatedContexts:true,realPlayerStorageUsed:false,rows},null,2)+'\n');
