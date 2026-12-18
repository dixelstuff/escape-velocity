import fs from 'node:fs';
import assert from 'node:assert/strict';
import {prepareAuthoringPool} from '../../scripts/authoring-pool.mjs';
import {dailyManifest} from '../../static/daily-manifest.mjs';
import {dailyManifest as published} from '../../static/public-manifest.mjs';

const folder=new URL('./',import.meta.url);
const save=(name,data)=>fs.writeFileSync(new URL(name,folder),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const checks=JSON.parse(fs.readFileSync(new URL('authoring-preflight.json',folder)));
assert(checks.length===9&&checks.every(row=>row.exitCode===row.expectedCode));
assert.equal(dailyManifest.holes.length,1967);
assert.equal(published.holes.length,702);
const pool=prepareAuthoringPool(dailyManifest.holes);
assert(!pool.pool.includes('ramble')&&!pool.pool.includes('carve'));
assert.equal(pool.pool.length,1063);
save('pool.json',pool);
