import fs from 'node:fs';import assert from 'node:assert/strict';
import {dailyManifest as current} from '../../static/public-manifest.mjs';
const R='reports/dec30-top400-thirty',read=p=>JSON.parse(fs.readFileSync(p)),write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');
const before=current,decisions=read('reports/dec30-play-assessment/curation-candidates.json'),played=read(R+'/owner-played-routes.json');
assert.equal(before.holes.length,1036);assert.equal(played.length,24);assert.equal(decisions.withdrawals.length,6);
const withdrawn=new Set(decisions.withdrawals.map(h=>h.id)),keepers=new Set(played.map(h=>h.id)),byId=new Map(before.holes.map(h=>[h.id,h]));
const order=before.holes.filter(h=>!withdrawn.has(h.id)&&!keepers.has(h.id));assert.equal(order.length,1006);
const groups=[played.filter(p=>p.attemptsBeforeFinish!==null&&p.attemptsBeforeFinish<=3),played.filter(p=>p.attemptsBeforeFinish>3&&p.attemptsBeforeFinish<=10),played.filter(p=>p.attemptsBeforeFinish>10),played.filter(p=>p.attemptsBeforeFinish===null)];
let seed=2026123002;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
for(const group of groups)for(let i=group.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[group[i],group[j]]=[group[j],group[i]];}
const mixed=[];while(groups.some(g=>g.length))for(const group of groups)if(group.length)mixed.push(group.shift());
const promotions=mixed.map((h,i)=>{const number=18+16*i;order.splice(number-1,0,byId.get(h.id));return{id:h.id,previousNumber:before.holes.findIndex(p=>p.id===h.id)+1,number,strokes:h.strokes,enjoyment:4,attemptsBeforeFinish:h.attemptsBeforeFinish,ownerRoute:h.route};});
assert.equal(order.length,1030);assert.deepEqual(order.slice(0,10),before.holes.slice(0,10));assert(promotions.every(p=>p.number<=400&&order[p.number-1].id===p.id));
write(R+'/before.json',before);write(R+'/curation.json',{base:'455365dcff992bc3fa499beb36ab66083fe50c63',beforeCount:1036,retainedCount:1030,withdrawals:decisions.withdrawals.map(h=>({id:h.id,previousNumber:h.number,enjoyment:1})),promotions,retainedOrder:order.map(h=>h.id),seed:2026123002,firstTenUnchanged:true});
write(R+'/retained-public.json',{...before,view:'dec30-top400-thirty',selectionRevision:'dec30-top400-thirty',holes:order});
console.log('Prepared six withdrawals and24 accepted top400 placements,18–386; first ten exact.');
