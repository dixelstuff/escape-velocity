import fs from 'node:fs';import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';import {dailyManifest} from '../../static/daily-manifest.mjs';import {exactCheck} from './exact.mjs';import {holeWords,tripleKey,read} from './screen.mjs';
const {e}=loadResearchModel(),pool=read('pool.json'),plans=fs.readdirSync(new URL('.',import.meta.url)).filter(f=>/^frozen-\d+\.json$/.test(f)).flatMap(f=>read(f).plans),old=dailyManifest.holes.map(h=>tripleKey(holeWords(h))),rows=[];
for(const id of Object.keys(read('interest-decisions.json')).map(Number)){
 const plan=plans.find(p=>p.number===id).plan,proof=exactCheck(e,researchSettings(...plan.words),pool.associations,old);rows.push({id,allowed:proof.allowed,reasons:proof.reasons});console.log(rows.at(-1));
}
fs.writeFileSync(new URL('candidate-exact.json',import.meta.url),JSON.stringify(rows)+'\n');
