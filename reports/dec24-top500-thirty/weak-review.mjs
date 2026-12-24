import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {standing} from './context.mjs';
const R='reports/dec24-top500-thirty',read=f=>JSON.parse(fs.readFileSync(R+'/'+f)),{e}=loadResearchModel();
const initial=read('word-breadth-refresh.json'),weak=initial.filter(r=>r.geometry.filter(g=>['inside','near'].includes(g.placement)).length<=2);
const fresh=fs.readFileSync(R+'/weak-words-fresh.txt','utf8').trim().split('\n').map(line=>{const [word,guesses]=line.split('|');return {word,guesses:guesses.split(','),geometry:standing(e,word,guesses.split(','))};});
assert.deepEqual(fresh.map(r=>r.word).sort(),weak.map(r=>r.word).sort());
fs.writeFileSync(R+'/weak-words-fresh-evidence.json',JSON.stringify(fresh)+'\n');
for(const r of fresh){const old=initial.find(o=>o.word===r.word);console.log(r.word,old.geometry.filter(g=>g.placement==='inside'||g.placement==='near').map(g=>g.word+':'+g.placement[0]).join(','),'|',r.geometry.map(g=>g.word+':'+g.placement[0]).join(','));}
