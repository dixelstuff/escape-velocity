import fs from 'node:fs';
import assert from 'node:assert/strict';

const { chromium, devices } = await import(process.env.WORD_GOLF_PLAYWRIGHT_MODULE ??
  '/Users/andrew/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core/index.mjs');
const browser = await chromium.launch({ executablePath: process.env.WORD_GOLF_CHROME ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
const base = process.argv[2], observations = [], mode = process.argv[3] ?? 'all';
assert(['all','fresh','saved'].includes(mode));
const archived=JSON.parse(fs.readFileSync('reports/combined-swow-outgoing-release-2026-12-19/v12-white-fixture.json'));
const scoreFixture=JSON.parse(fs.readFileSync('tests/combined-cleverness-fixtures.json'))[0];
const current = word => [word, '#word'];
async function lie(page, word) {
  await page.waitForFunction(([word, input]) => document.querySelector('[data-current-word]')?.textContent.toLowerCase() === word &&
    !document.querySelector(input)?.disabled, current(word), { timeout: 60000 });
}
async function choose(page, date, word) {
  await page.locator('#personal-testing > summary').click();
  await page.locator('#personal-hole-picker').selectOption(date);
  await page.locator('#personal-testing > summary').click();
  await lie(page, word);
}
async function submit(page, word) {
  await page.locator('#word').fill(word);
  await page.locator('#launch').click();
}
async function savedEvent(page, tee, word, scorer=null) {
  const read = () => page.evaluate(async ([tee, word, scorer]) => {
    const open = indexedDB.open('word-golf-play-archive', 1);
    const db = await new Promise((resolve, reject) => { open.onsuccess=()=>resolve(open.result); open.onerror=()=>reject(open.error); });
    try {
      if (!db.objectStoreNames.contains('records')) return null;
      const batch = localStorage.getItem('word-golf.personal-play.batch.v1');
      const prefix = batch && batch !== 'legacy' ? 'word-golf.play.' + batch + ':' : '';
      const get = db.transaction('records').objectStore('records').get(prefix + 'escape-velocity.flight-log.v1');
      const stored = await new Promise((resolve, reject) => { get.onsuccess=()=>resolve(get.result); get.onerror=()=>reject(get.error); });
      const log = stored ? JSON.parse(stored) : null;
      for (const journey of (log?.journeys ?? []).slice().reverse()) {
        if (journey.state.start !== tee) continue;
        const event = journey.state.history.find(x => x.word === word && !x.assumed);
        if (event&&(!scorer||journey.cleverness_playtest?.band_free?.version===scorer)) return { event, state: journey.state, report:journey.cleverness_playtest??null };
      }
      return null;
    } finally {
      db.close();
    }
  }, [tee, word, scorer]);
  const until = Date.now() + 180000;
  do {
    const result = await read();
    if (result) return result;
    await new Promise(resolve => setTimeout(resolve, 300));
  } while (Date.now() < until);
  const last = scorer ? await savedEvent(page, tee, word) : null;
  throw Error('No matching archived shot: ' + JSON.stringify({tee, word, scorer, archivedScorer:last?.report?.band_free?.version}));
}
try {
  if (mode !== 'saved') for (const mobile of [false, true]) {
    const context = await browser.newContext({ ...(mobile ? devices['iPhone 13'] : { viewport: { width: 1280, height: 900 } }),
      reducedMotion: 'reduce' });
    const page = await context.newPage(), errors = [], requests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => requests.push(request.url()));
    await page.goto(base + (mobile ? '?admin=1' : ''));
    await page.waitForFunction(() => document.querySelector('#personal-hole-picker')?.options.length === 727 &&
      !document.querySelector('#personal-hole-picker')?.disabled, null, { timeout: 120000 });
    await choose(page, '2031-05-15', 'noise');
    await submit(page, 'time');
    const time=await savedEvent(page,'noise','time');
    assert.equal(time.state.contact_adjustment.version,'frequency-phrases-v12');
    assert.equal(time.event.origin,'noise');
    assert.equal(time.event.leg_target,'meal');
    assert.equal(time.event.success,false);
    await choose(page, '2032-03-16', 'author');
    await submit(page, 'writing');
    await lie(page, 'writing');
    await submit(page, 'white');
    const miss = await savedEvent(page, 'author', 'white');
    assert.equal(miss.event.success, false);
    assert.equal(miss.event.origin, 'writing');
    assert.equal(miss.event.leg_target, 'feather');
    assert.equal(miss.state.contact_adjustment.version, 'frequency-phrases-v12');
    await lie(page, 'writing');
    await submit(page, 'paper');
    await page.waitForFunction(() => !document.querySelector('#arrival-banner')?.hidden &&
      /\d+\/100/.test(document.querySelector('#arrival-attempt')?.textContent), null, { timeout: 180000 });
    const paper = await savedEvent(page, 'author', 'paper','combined-swow-monotone-target-norm-v13');
    assert.deepEqual(paper.state.route, ['author', 'writing', 'paper', 'feather']);
    assert.equal(paper.state.attempts, 3);
    await page.reload();
    await page.waitForFunction(() => !document.querySelector('#arrival-banner')?.hidden &&
      /\d+\/100/.test(document.querySelector('#arrival-attempt')?.textContent), null, { timeout: 120000 });
    assert.ok(requests.some(url => url.includes('/assessment-worker.mjs?v=wg19-combined-v13')));
    assert.ok(requests.filter(url => /\/engine\.mjs\?/.test(url)).every(url => url.endsWith('wg19-combined-v13')));
    const score=await page.evaluate(async state=>{
      const {createBrowserClient}=await import(new URL('./engine.mjs?v=wg19-combined-v13',location.href));
      const client=await createBrowserClient({progressive:false});
      return client.request('cleverness-vector',{state});
    },scoreFixture.state);
    assert.equal(score.primary_scorer,'combined-swow-monotone-target-norm-v13');
    assert(Math.abs(score.unrounded_score-scoreFixture.expected_score)<1e-8);
    assert.deepEqual(errors, []);
    observations.push({ mobile, admin: mobile, miss: miss.event.word, required: miss.event.required,
      finishedRoute: paper.state.route, strokes: paper.state.attempts, reopenedAfterReload: true, noiseTimeMiss:!time.event.success, singletonScore:score.unrounded_score, errors });
    await context.close();
    console.error('Live entry checks passed',mobile?'mobile/admin':'desktop/public');
  }
  if (mode !== 'fresh') {
  const savedContext=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
  await savedContext.addInitScript(values=>{
    if(localStorage.getItem('white-fixture-seeded'))return;
    localStorage.setItem('white-fixture-seeded','1');
    for(const [k,v] of Object.entries(values))localStorage.setItem(k,v);
  },archived.values);
  const savedPage=await savedContext.newPage(),errors=[];
  savedPage.on('pageerror',error=>errors.push(error.message));
  await savedPage.goto(base);
  await savedPage.waitForFunction(()=>document.querySelector('#personal-hole-picker')?.options.length===727,null,{timeout:120000});
  await savedPage.locator('#personal-testing > summary').click();
  await savedPage.locator('#personal-hole-picker').selectOption(archived.date);
  await savedPage.locator('#personal-testing > summary').click();
  const white=await savedEvent(savedPage,'author','white','combined-swow-monotone-target-norm-v13');
  assert.deepEqual(white.state,archived.state);
  const backups=await savedPage.evaluate(async keys=>{
    const request=indexedDB.open('word-golf-play-archive',1);
    const db=await new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
    try {
      const prefix='word-golf.play.'+localStorage.getItem('word-golf.personal-play.batch.v1')+':';
      const store=db.transaction('records').objectStore('records');
      return await Promise.all(keys.map(key=>new Promise((resolve,reject)=>{
        const read=store.get(prefix+key);read.onsuccess=()=>resolve(read.result);read.onerror=()=>reject(read.error);
      })));
    } finally {db.close();}
  },Object.keys(archived.values).filter(key=>key.includes('reset-backup')));
  assert.deepEqual(backups,Object.entries(archived.values).filter(([key])=>key.includes('reset-backup')).map(([,value])=>value));
  await savedPage.waitForFunction(()=>!document.querySelector('#arrival-banner')?.hidden,null,{timeout:120000});
  assert.equal(white.state.attempts,3);
  assert.deepEqual(errors,[]);
  observations.push({savedWhiteEagle:true,backupsPreserved:true,contactVersion:white.state.contact_adjustment.version,
    scoreVersion:white.report.band_free.version,route:white.state.route,strokes:white.state.attempts,errors});
  await savedContext.close();
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify(observations, null, 2));
