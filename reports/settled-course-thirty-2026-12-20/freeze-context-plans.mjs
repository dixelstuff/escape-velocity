import fs from 'node:fs';
import {SharedEvidenceStore} from '../../static/combined-cleverness/catalogue.mjs';
import {RELEASE} from '../../static/combined-cleverness/release.mjs';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';

const folder=new URL('./',import.meta.url);
const read=name=>JSON.parse(fs.readFileSync(new URL(name,folder)));
const {associations}=read('pool.json');
const {nominations}=read('nominations.json');
const evidence=new SharedEvidenceStore(new URL('../../static/combined-cleverness/'+RELEASE.catalogue.file,folder),{
  maxChunks:512,manifestSha:RELEASE.catalogue.sha256,fetcher:async url=>new Response(fs.readFileSync(url)),
});
await evidence.init();
const edgeCache=new Map();
function pair(a,b){
  const x=spellingIdentity(a),y=spellingIdentity(b);
  if(x===y)return Promise.resolve(3);
  const key=[x,y].sort().join('|');
  if(!edgeCache.has(key))edgeCache.set(key,evidence.pairEvidence(x,y).then(row=>{
    const grade=row?.promotion?.grade??0,n=row?.swow?.r123??0;
    return Math.log1p(n+(grade>=3?grade*grade*.6:0)+(row?.baseContactFlags?4:0));
  }));
  return edgeCache.get(key);
}

function unique(words) {
  return [...new Map(words.map(word=>[spellingIdentity(word),word])).values()];
}

// The frozen standalone guesses are the only word source here. Pair evidence
// helps choose three language hypotheses before any branch is submitted.
async function branches(words){
  const [tee,dogleg,flag]=words, occupied=new Set(words.map(spellingIdentity));
  const eligible=word=>!occupied.has(spellingIdentity(word));
  const setups=unique(associations[tee].ideas).filter(eligible);
  const landings=unique(associations[dogleg].ideas.filter(eligible).concat(dogleg));
  const onward=unique(associations[flag].ideas).filter(eligible);
  if(!setups.length||!onward.length)return [];
  const last=new Map();
  for(const land of unique([...setups,...landings])){
    const choices=await Promise.all(onward.filter(w=>spellingIdentity(w)!==spellingIdentity(land)).map(async word=>
      ({word,weight:1.7*await pair(land,word)+await pair(word,flag)})));
    last.set(land,choices.sort((a,b)=>b.weight-a.weight)[0]);
  }
  const ranked=[];
  for(const setup of setups){
    const contact=await pair(tee,setup), toward=await pair(setup,dogleg), follow=last.get(setup);
    if(follow)ranked.push({setup,landing:'',onward:follow.word,score:contact+toward*2+follow.weight*.53-1.5});
    for(const landing of landings){
      if(spellingIdentity(setup)===spellingIdentity(landing))continue;
      const next=last.get(landing);
      if(!next)continue;
      const link=await pair(setup,landing), destination=await pair(landing,dogleg);
      ranked.push({setup,landing,onward:next.word,score:contact+toward*.38+link*1.27+destination*.85+next.weight*.53});
    }
  }
  const used=new Set();
  const sort=(a,b)=>b.score-a.score;
  ranked.sort(sort);
  const chosen=[];
  while(chosen.length<3){
    const row=ranked.find(r=>!used.has(r.setup)&&!chosen.some(p=>(p.landing||p.setup)===(r.landing||r.setup)));
    if(!row)break;
    chosen.push(row);
    used.add(row.setup);
  }
  return chosen.map(r=>[r.setup,r.landing,r.onward]);
}

const skip=new Set(fs.readFileSync(new URL('context-plans-1.txt',folder),'utf8').trim().split('\n').map(l=>Number(l.split('|')[0])));
const planned=[];
for(let i=0;i<nominations.length;i+=60){
  const batch=nominations.slice(i,i+60).filter(([n])=>!skip.has(n));
  const plans=await Promise.all(batch.map(async ([n,words])=>[n,await branches(words)]));
  planned.push(...plans.filter(([,b])=>b.length>0));
}
fs.writeFileSync(new URL('frozen-language-branches.json',folder),JSON.stringify({catalogue:RELEASE.catalogue,plans:planned})+'\n',{flag:'wx'});
const eligible=new Set(fs.readFileSync(new URL('screen-1.jsonl',folder),'utf8').trim().split('\n').map(l=>JSON.parse(l)).filter(r=>r.allowed).map(r=>r.number));
fs.writeFileSync(new URL('context-plans-2.txt',folder),planned.filter(([n])=>eligible.has(n)).map(([n,b])=>n+'|'+b.map(x=>x.join('/')).join(';')).join('\n')+'\n',{flag:'wx'});
console.log('Frozen context hypotheses:',planned.length,'bounded preflight survivors:',planned.filter(([n])=>eligible.has(n)).length);
