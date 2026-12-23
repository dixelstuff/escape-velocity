import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dailyManifest as current} from '../../static/public-manifest.mjs';
const R='reports/dec23-top400-thirty',read=p=>JSON.parse(fs.readFileSync(p)),write=(p,x)=>fs.writeFileSync(p,JSON.stringify(x,null,2)+'\n');
const before=fs.existsSync(R+'/before.json')?read(R+'/before.json'):current;
const catalogue=read('reports/hole-enjoyment/current-catalogue.json'),ratings=new Map(catalogue.holes.map(h=>[h.id,h.enjoyment]));
const played=read(R+'/owner-played-routes.json');
const withdrawn=before.holes.filter(h=>ratings.get(h.id)>=1&&ratings.get(h.id)<=3);
assert.equal(withdrawn.length,13);assert.equal(played.length,33);
const selected=new Map(played.map(h=>[h.id,h]));
const withdrawnIds=new Set(withdrawn.map(h=>h.id)),byId=new Map(before.holes.map(h=>[h.id,h]));
const order=before.holes.filter(h=>!withdrawnIds.has(h.id)&&!selected.has(h.id));
assert.equal(order.length,812);
const fixed=before.holes[4];assert(selected.has(fixed.id));order.splice(4,0,fixed);
const groups=[played.filter(p=>p.id!==fixed.id&&p.best.strokes===3),played.filter(p=>p.id!==fixed.id&&p.best.strokes!==3)];
let seed=2026122304;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
for(const group of groups)for(let i=group.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[group[i],group[j]]=[group[j],group[i]];}
const mixed=[];while(groups.some(g=>g.length))for(const group of groups)if(group.length)mixed.push(group.shift());
assert.equal(mixed.length,32);
const promotions=[{id:fixed.id,previousNumber:5,number:5,strokes:selected.get(fixed.id).best.strokes,fixedFirstTen:true}];
for(const [i,row]of mixed.entries()){
 const number=16+12*i;assert(number<=400);order.splice(number-1,0,byId.get(row.id));
 promotions.push({id:row.id,previousNumber:before.holes.findIndex(h=>h.id===row.id)+1,number,strokes:row.best.strokes});
}
assert.equal(order.length,845);assert.deepEqual(order.slice(0,10),before.holes.slice(0,10));
for(const p of promotions)assert.equal(order[p.number-1].id,p.id);
write(R+'/before.json',before);
write(R+'/curation.json',{base:'a18549bbfe530049b222912a25db411bfc2a86e2',beforeCount:858,retainedCount:845,
 withdrawals:withdrawn.map(h=>({id:h.id,previousNumber:before.holes.findIndex(p=>p.id===h.id)+1,enjoyment:ratings.get(h.id)})),
 promotions,retainedOrder:order.map(h=>h.id),seed:2026122304,firstTenUnchanged:true});
write(R+'/retained-public.json',{...before,view:'dec23-top400-thirty',selectionRevision:'dec23-top400-thirty',holes:order});
console.log('Prepared13 withdrawals and33 accepted top400 placements; first ten preserved.');
