import {newFlagHold} from '../../static/flag-finish-hold.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {spellingIdentity} from '../../static/spelling-equivalence.mjs';import {arrivalPair} from '../../static/arrival-pairs.mjs';import {addDay} from '../../static/daily-game.mjs';import {dailyManifest} from '../../static/daily-manifest.mjs';import {newDoglegPlacement} from '../../static/dogleg-placement.mjs';import {newFollowup} from '../../static/dogleg-followup.mjs';import {read} from './screen.mjs';
const records={...read('placement-reused-records.json'),...read('placement-effective-assessments.json')},native=read('placement-native.json'),selected=read('selected.json').sort((a,b)=>a-b),owner=read('placement-owner-decisions.json').decisions,held=[],items=[];
for(const [i,n] of selected.entries()){
 const t=native.targets.find(t=>t.nomination===n),all=Object.values(records).filter(r=>r.target===t.target),groups=new Map();for(const r of all){const k=spellingIdentity(r.word);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
 const candidates=[...groups].filter(([w,rs])=>rs.some(r=>r.rating==='very poor')).map(([w,rs])=>{
  const allow=Object.values(owner).some(d=>d.target===t.target&&spellingIdentity(d.word)===w&&d.arrival==='allow_normal');
  const conflict=rs.some(r=>r.status!=='assessed'||r.holdReason||r.rating!=='very poor')||allow||arrivalPair(w,t.target)>=4;
  if(conflict){held.push({nomination:n,word:w,target:t.target,reason:'Canonical non-VP/held reading, owner allowance or published recognised-pair conflict; keep normal.',records:rs,ownerAllowed:allow});return null;}return w;
 }).filter(w=>w&&t.eligibleWords.some(e=>spellingIdentity(e)===w)).sort();
 const id='daily-'+addDay(read('before.json').holes.at(-1).date,i+1),[start,dogleg,flag]=t.words,threshold=.265;
 const dogleg_placement=newDoglegPlacement({hole_id:id,start,dogleg,flag,threshold,words:candidates},0);
 items.push({nomination:n,id,start,dogleg,flag,threshold,words:candidates,nativeEligibleSha256:t.eligibleSha256,completedPoolReused:t.matched,rules:{hole_id:id,...(candidates.length?{dogleg_placement,dogleg_followup:newFollowup(dogleg_placement,{minimum:.10,after:0})}:{}),flag_finish_hold:newFlagHold({hole_id:id,start,dogleg,flag,threshold:.27,words:read('flag-bank.json').targets[flag]??[]},0)}});
}
const value={schema:'authored-hole-specific-placement-extension-v1',sourceBaseline:'455365dcff992bc3fa499beb36ab66083fe50c63',model:native.model,screen:read('placement-screen.json'),holds:held,items};fs.writeFileSync(new URL('placement-package-final.json',import.meta.url),JSON.stringify(value,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({holes:items.length,nonempty:items.filter(i=>i.words.length).length,entries:items.reduce((n,i)=>n+i.words.length,0),holds:held.length}));
