import fs from 'node:fs';import assert from 'node:assert/strict';
const {chromium,devices}=await import('/Users/andrew/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs');
const base=process.env.WORD_GOLF_PREVIEW??'http://127.0.0.1:8927/',out=process.env.WORD_GOLF_WORD_BROWSER_OUT??'reports/watched28-nr02-release-2026-12-16/word-browser.json',fixtures=JSON.parse(fs.readFileSync('tests/watched28-nr02-browser-fixtures.json'));
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const context=await browser.newContext({...devices['iPhone 13'],reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(base);
 const reports=await page.evaluate(async fixtures=>{
  const {createBrowserClient}=await import(new URL('./engine.mjs?v=watched28-nr02-v11',location.href)),{WATCHED_WORDS}=await import(new URL('./combined-cleverness/generic-word-policy.mjs?v=watched28-nr02-v11',location.href)),client=await createBrowserClient({progressive:false}),rows=[];
  for(const f of fixtures){const r=await client.request('cleverness-vector',{state:f.state});rows.push({id:f.id,score:r.unrounded_score,version:r.primary_scorer,generic:r.combined.linguistic_treatment.generic});}
  return {words:WATCHED_WORDS,rows};
 },fixtures);
 assert.equal(reports.words.length,28);for(const w of ['empty','soft','cold'])assert(!reports.words.includes(w));
 for(const r of reports.rows){const f=fixtures.find(f=>f.id===r.id);assert.equal(r.version,'combined-swow-monotone-target-norm-v11');assert(Math.abs(r.score-f.expected_score)<1e-8);assert.equal(r.generic.occurrences.find(o=>o.word===f.word).protected,f.protected);if(!f.protected)assert(r.generic.score_delta<0);}
 assert.deepEqual(errors,[]);fs.writeFileSync(out,JSON.stringify({base,mobile_emulation:true,real_assessment_worker:true,...reports,errors},null,2)+'\n');await context.close();console.log('Browser worker passed: GREAT/FULL/HARD deductions, accepted grade2 HOT–PIPE protection, all28 words and excluded EMPTY/SOFT/COLD.');
}finally{await browser.close();}
