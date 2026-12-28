/** A planned setup can fail while its frozen second-word tee comparison arrives. */
import assert from 'node:assert/strict';import fs from 'node:fs';import {Game} from '../static/engine.mjs';import {loadResearchModel} from '../scripts/cleverness-research-utils.mjs';import {flagWitnessPrefixes} from '../scripts/flag-finish-witnesses.mjs';
const receipt=JSON.parse(fs.readFileSync('reports/dec28-top600-thirty/publication-receipts/daily-2033-04-19.json')),{e}=loadResearchModel(),s=receipt.proof.live.settings;
const arrive=prefix=>{const g=new Game(e,s.start,s.target,s.threshold,s);try{for(const word of prefix){if(g.stage===1||g.won)break;const ev=g.submit(word);if(!ev.success)return false;}return g.stage===1;}catch{return false;}};
const old=receipt.plan.branches.map(b=>b.slice(0,2).filter(Boolean));assert(!old.some(arrive),'Control must retain the formerly missed witness case');const prefixes=flagWitnessPrefixes(null,receipt);assert(prefixes.some(arrive),'Recorded direct comparison supplies a legal real-engine dogleg witness');
for(const p of prefixes)assert(old.some(q=>JSON.stringify(q)===JSON.stringify(p))||receipt.editorial.directBranches.some(b=>p.length===1&&p[0]===b.setup),'No unprobed words or synthetic route');
assert.deepEqual(flagWitnessPrefixes({route:['tee','first','second','flag']},null),[['first','second']]);
console.log('Flag witness regression passed: frozen direct comparison included, unsuccessful planned prefixes retained, published examples unchanged and no new route search.');
