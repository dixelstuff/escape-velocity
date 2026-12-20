import fs from 'node:fs';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {standing,compact} from './context.mjs';
import {read} from './screen.mjs';
const {e}=loadResearchModel();
const {associations}=read('pool.json');
const results=[...read('context-results-1.json').rows,...read('context-results-2.json').rows];
const exact=fs.readFileSync(new URL('exact-screen.jsonl',import.meta.url),'utf8').trim().split('\n').map(x=>JSON.parse(x));
const nominations=read('nominations.json').nominations;
for(const r of exact){
  if(!r.allowed){console.log(r.number,r.words.join(' '),'REJECT',r.reasons.join(', '));continue;}
  const context=results.find(x=>x.number===r.number);
  const geometry=standing(e,r.words[1],associations[r.words[1]].ideas);
  const placed=geometry.filter(g=>g.placement!=='outside'&&g.placement!=='unsupported').map(g=>g.word+':'+g.placement);
  console.log(r.number,r.words.join(' '),'|',placed.join(' '),'|',compact(context.evidence.filter(x=>x.reached)));
}
