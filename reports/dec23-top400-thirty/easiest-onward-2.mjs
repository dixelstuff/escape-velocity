import fs from 'node:fs';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {contextSettings,probeBranches} from './context.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL(f,import.meta.url)));
const plans=read('easiest-onward-plan-2.json');
const rows=fs.readdirSync(new URL('.',import.meta.url)).filter(f=>/^review-\d+-\d+-\d+\.json$/.test(f)).flatMap(read);
const frozen=fs.readdirSync(new URL('.',import.meta.url)).filter(f=>/^frozen-\d+\.json$/.test(f)).flatMap(f=>read(f).plans);
const {e}=loadResearchModel(),results=[];
for(const [id,pairs] of Object.entries(plans)){
 const r=rows.find(r=>r.number===+id),p=frozen.find(p=>p.number===+id).plan;
 const s={...contextSettings(p.words),dogleg_finish_rule:r.certificate.rule};
 for(const [word,next] of pairs){results.push({number:+id,...probeBranches(e,s,[[word,'',next]])[0]});}
}
fs.writeFileSync(new URL('easiest-onward-results-2.json',import.meta.url),JSON.stringify(results)+'\n',{flag:'wx'});
console.log(results.map(r=>[r.number,r.setup,r.onward,r.reached,r.shots.map(s=>s.won?'WON':s.forward?s.progress:s.outcome)]));
