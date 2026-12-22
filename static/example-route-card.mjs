import {currentBestCleverness} from './current-cleverness.mjs?v=wg20-recognition-combined-v16';

export function shortestRouteResult(record){
 const strokes=record?.bestStrokes?.strokes;
 if(!Number.isInteger(strokes))return {};
 const atSameStrokes=best=>best?.strokes===strokes?best:undefined;
 const cleverness=currentBestCleverness({
  bestStrokes:record.bestStrokes,
  bestCleverness:atSameStrokes(record.bestCleverness),
  pendingCleverness:atSameStrokes(record.pendingCleverness),
 });
 return {strokes,score:cleverness?.score};
}

const beatExample='You beat the example!';
const exampleDidBetter='Our example did better';
export function exampleRouteOutcome(player,example){
 if(!Number.isFinite(player.strokes))return '';
 if(player.strokes!==example.strokes)return player.strokes<example.strokes?beatExample:exampleDidBetter;
 if(!Number.isFinite(player.score))return 'Calculating Cleverness…';
 if(player.score===example.score)return 'You matched our example';
 return player.score>example.score?beatExample:exampleDidBetter;
}

export function mountExampleRouteCard(node,{scoreVersion,load=()=>import('./example-routes.mjs?v=wg20-player-scorecard-v1')}){
 const status=node.querySelector('[data-example-outcome]');
 const score=node.querySelector('[data-example-score]');
 const route=node.querySelector('[data-example-words]');
 const details=node.querySelector('details');
 let current=null,displayedId=null,examples,loading;
 function clear(){
  node.hidden=true;
  details.open=false;
  status.textContent='';
  displayedId=null;
 }
 function render(){
  const id=current?.id;
  const example=id&&examples&&Object.hasOwn(examples,id)?examples[id]:null;
  if(!example){clear();return;}
  const outcome=exampleRouteOutcome(current,example);
  if(status.textContent!==outcome)status.textContent=outcome;
  if(displayedId!==id){
   score.textContent=`${example.strokes} ${example.strokes===1?'stroke':'strokes'} · ${example.score}/100 Cleverness`;
   route.textContent=example.route.map(word=>word.toUpperCase()).join(' → ');
   displayedId=id;
  }
  status.hidden=!outcome;
  node.hidden=false;
 }
 return {show(next){
  if(current?.id!==next?.id&&!node.hidden)clear();
  current=next;
  if(!current?.id)return;
  if(examples){render();return;}
  loading??=load().then(module=>{
   examples=module.scoreVersion===scoreVersion?module.exampleRoutes:{};
   render();
  }).catch(()=>{loading=null;});
 }};
}
