/** Isolated visual regression: the first painted course must match the ready game.
 * Run against a local static preview. No personal browser profile is opened.
 * WORD_GOLF_PREVIEW=http://127.0.0.1:8793/escape-velocity/ node scripts/test-opening-labels-browser.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createBrowserClient} from '../static/engine.mjs';
import {publicCollection} from '../static/public-course.mjs';
import {exampleRoutes,scoreVersion} from '../static/example-routes.mjs';
import {SPELLING_EQUIVALENCE} from '../static/spelling-equivalence.mjs';
const {chromium,devices}=await import(process.env.PLAYWRIGHT_MODULE??'/Users/andrew/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs');
const base=process.env.WORD_GOLF_PREVIEW??'http://127.0.0.1:8793/escape-velocity/';
const output=process.env.WORD_GOLF_BROWSER_REPORT??'/private/tmp/word-golf-opening-labels';
fs.mkdirSync(output,{recursive:true});
// Build synthetic saves with the authoritative client and bundled example, not a player's data.
const networkFetch=globalThis.fetch;
globalThis.fetch=async url=>new Response(await fs.promises.readFile(new URL(url)));
const client=await createBrowserClient({progressive:false});
const definition=publicCollection.holes.find(h=>h.id==='daily-2032-05-27');
assert(definition);
let {state}=await client.request('new',{...definition.settings,spelling_equivalence:SPELLING_EQUIVALENCE,finish_mode:'range',challenge:{id:definition.id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true}});
let partial;
for(const word of exampleRoutes[definition.id].route.slice(1)){
 if(state.won)break;
 ({state}=await client.request('submit',{word}));
 partial??=structuredClone(state);
}
assert(state.won);assert(!partial.won);const complete=state;
globalThis.fetch=networkFetch;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-proxy-server']});
const results=[];
async function inspect(page){
 return page.evaluate(()=>{
  const svg=document.querySelector('#map'),frame=svg.getBoundingClientRect();
  return {viewBox:svg.getAttribute('viewBox'),labels:[...svg.querySelectorAll('.word-label')].map(g=>{
   const rect=g.querySelector('rect'),text=g.querySelector('text'),box=text.getBoundingClientRect();
   const type=getComputedStyle(text);
   return {word:text.textContent,fontFamily:type.fontFamily,fontWeight:type.fontWeight,fontSize:type.fontSize,fill:getComputedStyle(rect).fill,textFill:type.fill,
    geometry:['x','y','width','height'].map(k=>Number(rect.getAttribute(k))),
    screen:[box.x-frame.x,box.y-frame.y,box.width,box.height]};
  })};
 });
}
function sameScene(a,b,name){
 assert.equal(b.viewBox,a.viewBox,name+' camera');
 assert.deepEqual(b.labels.map(l=>[l.word,l.fontFamily,l.fontWeight,l.fontSize,l.fill,l.textFill,l.geometry]),a.labels.map(l=>[l.word,l.fontFamily,l.fontWeight,l.fontSize,l.fill,l.textFill,l.geometry]),name+' label colours and geometry');
 for(let i=0;i<a.labels.length;i++)for(let j=0;j<4;j++)assert(Math.abs(a.labels[i].screen[j]-b.labels[i].screen[j])<.08,name+' label screen movement');
}
try{
 for(const mobile of [false,true])for(const [name,saved] of [['fresh',null],['partial',partial],['complete',complete]]){
  const context=await browser.newContext({...mobile?devices['iPhone 13']:{viewport:{width:1400,height:900}},reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(60000);
  await page.route(/https:\/\/(fonts\.googleapis|fonts\.gstatic)\.com\//,r=>r.abort());
  if(saved){
   const id=definition.id,date=definition.date;
   const record={id,date,tee:saved.start,flag:saved.final_target,...saved.won?{bestStrokes:{state:saved,strokes:saved.attempts,route:saved.route,cleverness:exampleRoutes[id].score,scoreVersion}}:{journeyId:'fixture'}};
   const daily={version:1,hybridMigration:'hybrid-arrival-policy-v1',selected:date,lastOpenedDay:new Date().toISOString().slice(0,10),holes:{[id]:record}};
   const log={version:1,hybridMigration:'hybrid-arrival-policy-v1',activeId:saved.won?null:'fixture',journeys:saved.won?[]:[{id:'fixture',model_sha:client.config.vector_sha256,state:saved,entries:[],updatedAt:new Date().toISOString(),startedAt:new Date().toISOString()}]};
   await page.addInitScript(({daily,log})=>{localStorage.setItem('word-golf.personal-daily.v1',JSON.stringify(daily));localStorage.setItem('escape-velocity.flight-log.v1',JSON.stringify(log));},{daily,log});
  }
  let release;const gate=new Promise(resolve=>release=resolve);
  await page.route(/\/app\.js\?/,async r=>{await gate;await r.continue();});
  await page.goto(base,{waitUntil:'commit'});
  await page.waitForSelector('#map[data-opening-scene]');
  const opening=await inspect(page);
  for(const label of opening.labels){
   assert.match(label.fontFamily,/Word Golf Labels/,'original DM Sans face used from the first frame');
   assert.equal(label.fontWeight,'600','original label weight');
   assert.equal(label.fontSize,mobile?'18px':'12px','original label size');
  }
  if(!saved&&process.env.WORD_GOLF_REFERENCE_FONT){
   const matches=await page.evaluate(async data=>{
    const original=new FontFace('Original Label Reference',`url(data:font/woff2;base64,${data})`,{weight:'600'});
    document.fonts.add(original);await original.load();
    const text=document.querySelector('.word-label text'),style=getComputedStyle(text);
    const render=font=>{
     const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=80;
     const ctx=canvas.getContext('2d');ctx.font=font;ctx.fillText('CHARACTER COURT FRAME IDEA SHARE',2,35);
     return [...ctx.getImageData(0,0,1000,80).data];
    };
    const actual=render(style.font),expected=render(`600 ${style.fontSize} "Original Label Reference"`);
    return actual.every((value,i)=>value===expected[i]);
   },fs.readFileSync(process.env.WORD_GOLF_REFERENCE_FONT).toString('base64'));
   assert(matches,'visible label lettering exactly matches the original DM Sans 600 font');
  }
  // Optional deterministic delayed-font probe. This font is test-only, never added to the app.
  if(!saved&&process.env.WORD_GOLF_TEST_FONT){
   await page.evaluate(async data=>{const face=new FontFace('DM Sans',`url(data:font/ttf;base64,${data})`,{weight:'600'});document.fonts.add(face);await face.load();},fs.readFileSync(process.env.WORD_GOLF_TEST_FONT).toString('base64'));
   sameScene(opening,await inspect(page),'late font');
  }
  release();
  await page.waitForFunction(()=>!document.querySelector('#map').dataset.openingScene&&document.querySelector('#map').dataset.teeWord);
  const ready=await inspect(page);
  sameScene(opening,ready,`${mobile?'mobile emulation':'desktop'} ${name}`);
  assert.deepEqual(errors,[]);
  await page.locator('.map-card').screenshot({path:`${output}/${mobile?'mobile':'desktop'}-${name}.png`});
  if(!saved){
   await page.waitForFunction(()=>!document.querySelector('#word').disabled);
   const first=publicCollection.holes.find(h=>h.id===publicCollection.entryHoleId);
   const shot=exampleRoutes[first.id].route[1];
   await page.locator('#word').fill(shot);await page.locator('#word').press('Enter');
   await page.waitForFunction(word=>document.querySelector('[data-current-word]').textContent.toLowerCase()===word,shot);
  }
  results.push({device:mobile?'iPhone 13 Chrome emulation':'Chrome desktop',name,opening,ready,firstShotAccepted:!saved});
  fs.writeFileSync(`${output}/results.json`,JSON.stringify(results,null,2));
  console.log('PASS',mobile?'mobile emulation':'desktop',name);
  await context.close();
 }
}finally{await browser.close();}
