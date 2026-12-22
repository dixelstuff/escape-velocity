import assert from 'node:assert/strict';
import {read} from './screen.mjs';

export function curate(holes){
  const {ratings}=read('ratings.json');
  for(const row of ratings) assert.equal(holes[row.number-1].id,row.id);
  const removed=ratings.filter(r=>r.enjoyment<4);
  const keeps=ratings.filter(r=>r.enjoyment>=4);
  const withdrawn=new Set(removed.map(r=>r.id));
  const positions=new Map([
    [1,2],[2,4],[3,6],[4,5],[5,813],[6,7],[7,8],[8,1],[9,9],[10,10],[21,3],
    [24,823],[43,814],[64,818],[82,817],[102,822],[121,821],[143,815],[166,819],[191,820],
  ]);
  const keeperNumbers=new Set(keeps.map(r=>r.number));
  assert.deepEqual([...positions.values()].filter(n=>n>=813).sort((a,b)=>a-b),[...keeperNumbers].sort((a,b)=>a-b));
  const fixed=new Set([...positions.values()].map(n=>holes[n-1].id));
  const rest=holes.filter(h=>!withdrawn.has(h.id)&&!fixed.has(h.id));
  let cursor=0;
  const order=Array.from({length:holes.length-removed.length},(_,i)=>{
    const number=positions.get(i+1);
    return number ? holes[number-1] : rest[cursor++];
  });
  assert.equal(cursor,rest.length);
  assert.equal(new Set(order.map(h=>h.id)).size,order.length);
  assert.deepEqual(order.slice(-16),holes.slice(826));
  const finalNumber=new Map(order.map((h,i)=>[h.id,i+1]));
  return {order,record:{opening:order.slice(0,10).map((h,i)=>({id:h.id,previousNumber:positions.get(i+1),number:i+1})),
    previousThree:{id:holes[2].id,number:finalNumber.get(holes[2].id)},
    promotions:keeps.map(r=>({...r,newNumber:finalNumber.get(r.id)})),withdrawals:removed,
    unplayedRetained:order.slice(-16).map(h=>h.id),retainedOrder:order.map(h=>h.id)}};
}
