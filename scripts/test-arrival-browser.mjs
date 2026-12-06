import fs from 'node:fs';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
const {chromium,devices}=await import(process.env.WORD_GOLF_PLAYWRIGHT??'playwright-core');
const root=fileURLToPath(new URL('../',import.meta.url)).replace(/\/$/,''),out=root+'/reports/recognised-pair-arrival-release-2026-12-06/browser';fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.WORD_GOLF_CHROME??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}),results=[];
for(const mobile of [false,true]){
 const f=JSON.parse(fs.readFileSync(root+'/reports/recognised-pair-arrival-release-2026-12-06/HOME-fixture.json'));
 const flag=JSON.parse(fs.readFileSync(root+'/reports/recognised-pair-arrival-release-2026-12-06/ARR03-fixture.json'));
 const context=await browser.newContext({...mobile?devices['iPhone 13']:{viewport:{width:1280,height:900}},reducedMotion:'reduce'}),page=await context.newPage(),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
 // A synthetic custom definition in an isolated, fresh browser context only.
 await context.addInitScript(({settings,flagSettings})=>{if(localStorage.getItem('arrival-fixture-seeded'))return;localStorage.setItem('arrival-fixture-seeded','1');localStorage.setItem('word-golf.personal-daily.v1',JSON.stringify({version:1,hybridMigration:'hybrid-arrival-policy-v1',selected:'custom-arrival-fixture',holes:{},customHoles:[{id:'custom-arrival-fixture',date:'custom-arrival-fixture',custom:true,settings},{id:'custom-flag-fixture',date:'custom-flag-fixture',custom:true,settings:flagSettings}]}));localStorage.setItem('escape-velocity.flight-log.v1',JSON.stringify({version:1,hybridMigration:'hybrid-arrival-policy-v1',journeys:[]}));},{settings:f.settings,flagSettings:flag.settings});
 await page.goto((process.env.WORD_GOLF_PREVIEW??'http://127.0.0.1:8796/')+'?admin=1');await page.waitForFunction(()=>document.querySelector('#personal-hole-picker')?.options.length>0&&!document.querySelector('#word').disabled,null,{timeout:120000});
 await page.locator('#personal-testing > summary').click();await page.locator('#personal-hole-picker').selectOption('custom-arrival-fixture');await page.locator('#personal-testing > summary').click();
 await page.waitForFunction(()=>document.querySelector('[data-current-word]')?.textContent.toLowerCase()==='perform');
 assert.equal(requests.filter(u=>u.includes('/combined-cleverness/data/')).length,0);
 const initialLabels=await page.locator('[data-label-word]').count();await page.locator('#word').focus();await page.locator('#word').blur();assert.equal(await page.locator('[data-label-word]').count(),initialLabels);
 for(const word of ['show','home']){await page.locator('#word').fill(word);await page.locator('#launch').click();await page.waitForFunction(w=>[...document.querySelectorAll('[data-current-word]')].some(n=>n.textContent.toLowerCase()===w)&&!document.querySelector('#word').disabled,word);}
 assert.ok(await page.locator('[data-label-word="home"]').count());const labels=await page.locator('[data-label-word]').count();await page.locator('#word').focus();await page.locator('#word').blur();assert.equal(await page.locator('[data-label-word]').count(),labels);
 await page.screenshot({path:out+'/'+(mobile?'mobile':'desktop')+'-dogleg.png',fullPage:true});
 await page.locator('#word').fill('run');await page.locator('#launch').click();await page.waitForFunction(()=>!document.querySelector('#arrival-banner').hidden&&document.querySelector('#arrival-detail').textContent.match(/Cleverness \d+\/100/),null,{timeout:180000});
 console.log('Completed route',mobile);const result=await page.locator('#arrival-detail').textContent();await page.screenshot({path:out+'/'+(mobile?'mobile':'desktop')+'-result.png',fullPage:true});
 await page.reload();await page.waitForFunction(()=>!document.querySelector('#arrival-banner').hidden&&document.querySelector('#arrival-attempt').textContent.match(/\d+\/100/),null,{timeout:120000});assert.equal(await page.locator('#arrival-attempt').textContent(),result.match(/\d+\/100/)[0]);
 await page.locator('#replay-hole').click();await page.waitForFunction(()=>!document.querySelector('#word').disabled);await page.locator('#word').focus();await page.locator('#word').blur();await page.locator('#show-best-route').click();await page.waitForFunction(()=>!document.querySelector('#arrival-banner').hidden);
 await page.locator('#replay-hole').click();await page.waitForFunction(()=>!document.querySelector('#word').disabled);
 await page.locator('#personal-testing > summary').click();await page.locator('#personal-hole-picker').selectOption('custom-flag-fixture');await page.locator('#personal-testing > summary').click();
 await page.waitForFunction(()=>document.querySelector('[data-current-word]')?.textContent.toLowerCase()==='discovery');
 await page.locator('#word').fill('method');await page.locator('#launch').click();await page.waitForFunction(()=>document.querySelector('[data-current-word]')?.textContent.toLowerCase()==='method'&&!document.querySelector('#word').disabled);
 await page.locator('#word').fill('water');await page.locator('#launch').click();await page.waitForFunction(()=>!document.querySelector('#arrival-banner').hidden&&document.querySelector('#arrival-detail').textContent.match(/Cleverness \d+\/100/),null,{timeout:180000});
 await page.screenshot({path:out+'/'+(mobile?'mobile':'desktop')+'-assisted-flag.png',fullPage:true});
 assert.deepEqual(errors,[]);results.push({mobile_emulation:mobile,result,empty_focus_preserved_labels:true,reload_result:true,trophy_reopened:true,errors});await context.close();console.log(results.at(-1));
}
await browser.close();fs.writeFileSync(out+'/results.json',JSON.stringify(results,null,2)+'\n');
