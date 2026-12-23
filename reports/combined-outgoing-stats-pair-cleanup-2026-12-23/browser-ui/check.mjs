import fs from 'node:fs';import assert from 'node:assert/strict';
import {chromium,devices} from '/private/tmp/wg-singleton-tools/node_modules/playwright-core/index.mjs';
import {publicCollection} from '/tmp/wg-combined-outgoing-stats-pairs-20261223/static/public-course.mjs';
import {exampleRoutes} from '/tmp/wg-combined-outgoing-stats-pairs-20261223/static/example-routes.mjs';
const words=exampleRoutes[publicCollection.entryHoleId].route.slice(1),rows=[];
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-proxy-server']});
async function cards(page){return page.evaluate(()=>['personal-stats','personal-scorecard'].map(id=>{const n=document.getElementById(id);return {id,hidden:n.hidden,display:getComputedStyle(n).display,height:n.getBoundingClientRect().height};}));}
try{for(const mobile of [false,true]){
 const context=await browser.newContext({...mobile?devices['iPhone 13']:{viewport:{width:1400,height:900}},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(180000);
 let release;const gate=new Promise(resolve=>release=resolve);await page.route(/\/app\.js\?/,async r=>{await gate;await r.continue();});
 await page.goto('http://127.0.0.1:8798/escape-velocity/',{waitUntil:'commit'});
 await page.waitForSelector('#map[data-opening-scene]');const opening=await cards(page);
 for(const c of opening){assert(c.hidden);assert.equal(c.display,'none');assert.equal(c.height,0);}
 release();await page.waitForFunction(()=>!document.querySelector('#word').disabled);
 const fresh=await cards(page);assert(fresh.every(c=>c.hidden&&c.display==='none'));
 let shot=0;
 for(const word of words){
  if(await page.locator('#arrival-banner').isVisible())break;
  await page.locator('#word').fill(word);await page.locator('#word').press('Enter');
  await page.waitForFunction(()=>!document.querySelector('#arrival-banner').hidden||(!document.querySelector('#word').disabled&&!document.querySelector('#word').value));
  shot++;
  if(shot===1&&!await page.locator('#arrival-banner').isVisible())assert((await cards(page)).every(c=>c.hidden),'partial first hole keeps cards hidden');
 }
 await page.waitForFunction(()=>!document.querySelector('#personal-stats').hidden&&!document.querySelector('#personal-scorecard').hidden);
 const completed=await cards(page);assert(completed.every(c=>!c.hidden&&c.height>0));
 assert.equal(await page.locator('#personal-stats h2').textContent(),'Your stats');
 assert.equal(await page.locator('#personal-finishes-list tbody tr').count(),1);
 assert.equal(await page.locator('#personal-finishes-scope').count(),0);
 await page.locator('#personal-stats').scrollIntoViewIfNeeded();await page.screenshot({path:`/tmp/wg-combined-route-play-stats-agent-20261223/ui-checks/${mobile?'mobile':'desktop'}.png`});
 assert.deepEqual(errors,[]);rows.push({mobile,opening,fresh,completed,firstHoleFinished:true});fs.writeFileSync('/tmp/wg-combined-route-play-stats-agent-20261223/ui-checks/results.json',JSON.stringify(rows,null,2));console.log('PASS',mobile?'mobile emulation':'desktop','hidden during first/partial play, shown after actual first finish');await context.close();
}}finally{await browser.close();}
