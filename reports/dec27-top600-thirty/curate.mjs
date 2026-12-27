import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dailyManifest as current} from '../../static/public-manifest.mjs';
const R='reports/dec27-top600-thirty',read=p=>JSON.parse(fs.readFileSync(p)),write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n');
const before=fs.existsSync(R+'/before.json')?read(R+'/before.json'):current;
const assessment=read('reports/dec27-play-assessment/assessment.json'), played=read(R+'/owner-played-routes.json');
const decisions=new Map(assessment.holes.map(h=>[h.id,h.enjoyment]));
const withdrawn=before.holes.filter(h=>decisions.has(h.id)&&decisions.get(h.id)<4);
assert.equal(before.holes.length,966);assert.equal(withdrawn.length,12);assert.equal(played.length,18);
const selected=new Map(played.map(h=>[h.id,h])), withdrawnIds=new Set(withdrawn.map(h=>h.id)),byId=new Map(before.holes.map(h=>[h.id,h]));
const order=before.holes.filter(h=>!withdrawnIds.has(h.id)&&!selected.has(h.id));assert.equal(order.length,936);
const groups=[played.filter(p=>p.attemptsBeforeFinish<=3),played.filter(p=>p.attemptsBeforeFinish>3&&p.attemptsBeforeFinish<=12),played.filter(p=>p.attemptsBeforeFinish>12)];
let seed=2026122702;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
for(const group of groups)for(let i=group.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[group[i],group[j]]=[group[j],group[i]];}
const mixed=[];while(groups.some(g=>g.length))for(const group of groups)if(group.length)mixed.push(group.shift());
const promotions=[];for(const [i,row]of mixed.entries()){
 const number=18+34*i;assert(number<=600);order.splice(number-1,0,byId.get(row.id));
 promotions.push({id:row.id,previousNumber:before.holes.findIndex(h=>h.id===row.id)+1,number,strokes:row.best.strokes,enjoyment:row.enjoyment,attemptsBeforeFinish:row.attemptsBeforeFinish});
}
assert.equal(order.length,954);assert.deepEqual(order.slice(0,10),before.holes.slice(0,10));
for(const p of promotions)assert.equal(order[p.number-1].id,p.id);
write(R+'/before.json',before);
write(R+'/curation.json',{base:'9b4e49e3ff2fed1e9b54924298e93b58615dd6e5',beforeCount:966,retainedCount:954,
 withdrawals:withdrawn.map(h=>({id:h.id,previousNumber:before.holes.findIndex(p=>p.id===h.id)+1,enjoyment:decisions.get(h.id)})),promotions,retainedOrder:order.map(h=>h.id),seed:2026122702,firstTenUnchanged:true});
write(R+'/retained-public.json',{...before,view:'dec27-top600-thirty',selectionRevision:'dec27-top600-thirty',holes:order});
console.log('Prepared 12 withdrawals and 18 accepted top600 placements; first ten preserved.');
