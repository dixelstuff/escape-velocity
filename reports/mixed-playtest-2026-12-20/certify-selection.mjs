import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dailyManifest} from '../../static/daily-manifest.mjs';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {tripleKey,holeWords,read} from './screen.mjs';
import {exactCheck} from './exact.mjs';
import {probeBranches,standing} from './context.mjs';
const root=new URL('./',import.meta.url);
const raw=f=>fs.readFileSync(new URL(f,root));
const {e}=loadResearchModel(), old=dailyManifest.holes.map(h=>tripleKey(holeWords(h)));
const pool=read('pool.json'), refs=read('revisions.json');
const assocs={fresh:pool.associations,revision:{...pool.associations,...refs.associations}};
const plans=new Map([1,2].flatMap(i=>read('context-results-'+i+'.json').rows).map(row=>[row.number,row]));
const rows=[
 ...raw('editorial-shortlist.txt').toString().trim().split('\n').map(line=>{
  const [i,judgment]=line.split('|'), r=plans.get(+i);assert(r,+i);
  return {...r,judgment,kind:'fresh'};
 }),...refs.rows.map(row=>({...row,kind:'revision'})),
];
const output=[];
for(const row of rows){
 const {words,branches,kind}=row, association=assocs[kind], check=exactCheck(e,researchSettings(...words),association,old);
 const evidence=check.allowed?probeBranches(e,check.live.settings,branches):[];
 const geometry=check.allowed?standing(e,words[1],association[words[1]].ideas):[];
 const varied=new Set(evidence.filter(q=>q.onwardAdvanced).map(q=>q.actualLanding)).size>=2;
 const reasons=[...check.reasons,...(check.allowed&&!varied?['Fixed context does not yield two distinct landings with useful onward play']:[])];
 if(row.standaloneBaseline)assert.deepEqual(geometry.map(q=>q.placement),row.standaloneBaseline);
 if(kind==='revision')assert(!reasons.length,words.join(' ')+' '+reasons.join('; '));
 output.push({number:row.number,words,branches,kind,judgment:row.judgment,allowed:!reasons.length,reasons,evidence,geometry,
  binding:check.receipt.bindingHash,threshold:check.receipt.result.certificate?.threshold,liveReplay:check.live?.replay});
 console.log(row.number,words.join(' '),reasons.length?reasons.join('; '):'pass');
}
fs.writeFileSync(new URL('exact-review.json',root),JSON.stringify({oldCount:old.length,rows:output},null,2)+'\n');
