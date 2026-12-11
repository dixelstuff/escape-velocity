import fs from 'node:fs';import assert from 'node:assert/strict';
const {chromium,devices}=await import('/Users/andrew/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs');
const d='reports/synonym-opening-refresh-2026-12-11/',replacements=JSON.parse(fs.readFileSync(d+'replacements.json')),base=process.argv[2]??'http://127.0.0.1:8898/',label=process.argv[3]??'preview';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true}),rows=[];
try{
 for(const [mobile,admin]of [[false,false],[true,false],[false,true]]){
  const context=await browser.newContext(mobile?{...devices['iPhone 13'],reducedMotion:'reduce'}:{viewport:{width:1280,height:900},reducedMotion:'reduce'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.goto(base+(admin?'?admin=1':''));
  await page.waitForFunction(()=>document.querySelector('#personal-hole-picker')?.options.length===583&&!document.querySelector('#word').disabled,null,{timeout:120000});
  const options=await page.locator('#personal-hole-picker option').evaluateAll(nodes=>nodes.map(n=>({value:n.value,text:n.textContent})));
  assert.equal(options.length,583);assert.equal(options[553].value,'2031-06-10');
  for(const r of replacements){assert.equal(options[r.number-1].value,r.newId.replace('daily-',''));assert(r.newWords.every(w=>options[r.number-1].text.includes(w.toUpperCase())));assert(!options.some(o=>o.value===r.previousId.replace('daily-','')));}
  const checked=[];
  for(const r of replacements){
   await page.locator('#personal-testing > summary').click();await page.locator('#personal-hole-picker').selectOption(r.newId.replace('daily-',''));await page.locator('#personal-testing > summary').click();
   await page.waitForFunction(w=>document.querySelector('[data-current-word]')?.textContent.toLowerCase()===w&&!document.querySelector('#word').disabled,r.newWords[0]);
   assert.equal(await page.locator('#hole-number').textContent(),'#'+r.number);checked.push({number:r.number,words:r.newWords});
  }
  await page.reload();await page.waitForFunction(()=>document.querySelector('#hole-number')?.textContent==='#583'&&!document.querySelector('#word').disabled,null,{timeout:120000});
  assert.equal((await page.locator('[data-current-word]').textContent()).toLowerCase(),replacements.at(-1).newWords[0]);
  assert.deepEqual(errors,[]);if(!admin)await page.screenshot({path:d+label+'-'+(mobile?'mobile':'desktop')+'.png',fullPage:true});
  rows.push({mobileEmulation:mobile,admin,holes:583,replacements:checked,reloadRetainedSelection:true,pageErrors:errors});await context.close();console.log(label,mobile?'mobile':'desktop',admin?'admin':'public','passed');
 }
}finally{await browser.close();}
fs.writeFileSync(d+label+'-browser.json',JSON.stringify({base,isolatedContexts:true,realPlayerStorageUsed:false,rows},null,2)+'\n');
