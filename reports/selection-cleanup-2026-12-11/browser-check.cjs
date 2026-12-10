/** Run from repository root with Playwright installed; exclusively fresh temporary contexts. */
const {chromium}=require(process.env.WORD_GOLF_PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 const base=process.env.WORD_GOLF_TEST_URL||'http://127.0.0.1:8779/';const results=[];
 try{
  for(const query of ['','?admin=1','?admin=1&lab=1']){
   const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   await ctx.addInitScript(()=>{
    if(localStorage.getItem('__selectionFixtureSeeded'))return;localStorage.setItem('__selectionFixtureSeeded','1');
    localStorage.setItem('word-golf.personal-daily.v1',JSON.stringify({version:1,hybridMigration:'hybrid-arrival-policy-v1',selected:'custom-golf~panic~barbecue',customHoles:[{id:'custom-golf~panic~barbecue',date:'custom-golf~panic~barbecue',custom:true,settings:{start:'golf',waypoint:{word:'panic'},target:'barbecue'}}],holes:{}}));
    localStorage.setItem('escape-velocity.flight-log.v1',JSON.stringify({version:1,hybridMigration:'hybrid-arrival-policy-v1',activeId:null,journeys:[]}));
   });
   const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+query);await page.waitForFunction(()=>document.querySelector('#personal-hole-picker')?.options.length===583,{timeout:60000});
   await page.waitForFunction(()=>document.querySelector('#hole-number')?.textContent==='#554');
   const info=await page.evaluate(()=>({count:document.querySelector('#personal-hole-picker').options.length,number:document.querySelector('#hole-number').textContent,selected:document.querySelector('#personal-hole-picker').selectedOptions[0].textContent,customVisible:!document.querySelector('#personal-create-hole').hidden,customInOptions:[...document.querySelector('#personal-hole-picker').options].some(o=>o.value.startsWith('custom-')||o.textContent.includes('GOLF → PANIC → BARBECUE')),standard:document.body.classList.contains('personal-daily')}));
   if(info.count!==583||info.number!=='#554'||info.customVisible||info.customInOptions||!info.standard||errors.length)throw Error(JSON.stringify({query,info,errors}));
   await page.waitForFunction(()=>!document.querySelector('#personal-hole-picker').disabled&&!document.querySelector('#word').disabled);
   await page.locator('#personal-testing > summary').click();
   await page.selectOption('#personal-hole-picker',{index:582});await page.waitForFunction(()=>document.querySelector('#hole-number')?.textContent==='#583');
   await page.waitForTimeout(500);await page.reload();await page.waitForFunction(()=>document.querySelector('#personal-hole-picker')?.options.length===583);
   const after=await page.locator('#hole-number').textContent();if(after!=='#583')throw Error('Reload lost last new hole: '+after);
   results.push({query,...info,lastHoleReload:after,errors});console.log('PASS browser '+(query||'public')+' count '+info.count+' reload '+after);
   if(query==='?admin=1')await page.screenshot({path:'reports/selection-cleanup-2026-12-11/mobile-preview.png',fullPage:true});
   await ctx.close();
  }
  fs.writeFileSync('reports/selection-cleanup-2026-12-11/browser-checks.json',JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
