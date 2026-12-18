import {spellingIdentity} from '../spelling-equivalence.mjs?v=cc12-watched28-nr02-v11';
import {targetMoment} from './target-moment.mjs?v=cc12-watched28-nr02-v11';
let mode='baseline',roles=new Map(),expressions={},roleContext={};const clip=x=>Math.max(0,Math.min(1,x)),selectionAudit=[];
const assert={ok(value,message){if(!value)throw Error(message??'Candidate invariant');}};
function stageBundle(stages,c,p,ranked,peak,support,weights,original){
 if(mode==='expressions')for(const plan of roleContext.targetPlans??[]){
  const stage=stages[plan.stage],word=stage?.word_evidence.find(w=>w.position===plan.occurrence.position);
  assert.ok(word,'Target context must belong to its actual native occurrence');
  const pair=roleContext.pairCredibility;
  const incoming=pair({from:plan.ball,to:plan.played,cosine:plan.incomingCosine,from_position:plan.occurrence.position-1,to_position:plan.occurrence.position},c);
  const target=pair({from:plan.played,to:plan.target,cosine:plan.targetCosine},c);
  const moment=targetMoment({word,occurrence:plan.occurrence,incomingCredibility:incoming.value,targetVectorCredibility:target.value,ballTargetCosine:plan.ballTargetCosine,targetContrast:plan.targetContrast,config:c,variant:'existing_expression_weight'});
  if(moment&&!stage.candidates.some(m=>m.id===moment.id))stage.candidates.push(moment);
 }
 const saved=mode;mode='baseline';let best;try{best=original();}finally{mode=saved;}
 const overlaps=(a,b)=>a.from_edge<=b.to_edge&&b.from_edge<=a.to_edge;
 const greedy=best.raw_ingenuity;let bestChoice=null,visited=0;
 const options=ranked.map(stage=>{
  const candidates=[...stage.candidates].sort((a,b)=>b.ingenuity-a.ingenuity||(a.to_edge-a.from_edge)-(b.to_edge-b.from_edge)||a.from_edge-b.from_edge),bundles=[];
  function visit(selected,start){
   if(selected.length){let raw=selected[0].ingenuity;const contributions=[{id:selected[0].id,contribution:raw}];for(let i=1;i<selected.length;i++){const gain=i===1?c.moments.second_gain:c.moments.third_gain,amount=gain*selected[i].ingenuity*(1-raw);raw+=amount;contributions.push({id:selected[i].id,contribution:amount});}bundles.push({stage,raw,moments:[...selected],contributions});}
   if(selected.length===3)return;
   for(let i=start;i<candidates.length;i++){const m=candidates[i];if(selected.length&&m.ingenuity<c.moments.additional_minimum)continue;if(selected.some(n=>overlaps(m,n)||m.sequence.join('\0')===n.sequence.join('\0')))continue;visit([...selected,m],i+1);}
  }
  visit([],0);
  if(stage.selected_moments.length)assert.ok(bundles.some(b=>b.moments.map(m=>m.id).join('|')===stage.selected_moments.map(m=>m.id).join('|')&&Math.abs(b.raw-stage.raw_ingenuity)<1e-12),'Native stage bundle retained');
  return [null,...bundles];
 });
 function upper(chosen,index){
 const values=[...chosen.map(b=>b.raw),...options.slice(index).map(o=>o.reduce((v,b)=>Math.max(v,b?.raw??0),0))].sort((a,b)=>b-a);
 let value=values[0]??0;for(let i=1;i<values.length;i++)value+=p.extra_gains[i-1]*values[i]*(1-value);return value;
 }
 function choose(index,chosen){
  if(upper(chosen,index)<=best.raw_ingenuity+1e-14)return;
  if(index<options.length){for(const option of options[index]){if(option&&chosen.some(b=>b.moments.some(m=>option.moments.some(n=>overlaps(m,n)||m.sequence.join('\0')===n.sequence.join('\0')))))continue;choose(index+1,option?[...chosen,option]:chosen);}return;}
  if(!chosen.length)return;visited++;const selected=[...chosen].sort((a,b)=>b.raw-a.raw||['landing','approach','departure'].indexOf(a.stage.name)-['landing','approach','departure'].indexOf(b.stage.name));let raw=selected[0].raw;const contributions=[{stage:selected[0].stage.name,contribution:raw,kind:'Maximum compatible bundle leader'}];
  for(let i=1;i<selected.length;i++){const b=selected[i],prior=selected.slice(0,i).flatMap(b=>b.moments);if(b.raw<c.moments.additional_minimum||b.moments.some(m=>prior.some(n=>overlaps(m,n)||m.sequence.join('\0')===n.sequence.join('\0'))))return;const amount=p.extra_gains[i-1]*b.raw*(1-raw);raw+=amount;contributions.push({stage:b.stage.name,contribution:amount,kind:'Independent stage, unchanged diminishing remainder'});}
  if(raw<=best.raw_ingenuity+1e-14)return;
  bestChoice=selected;best={...best,raw_ingenuity:raw,dominant_stage_ingenuity:clip(raw),strongest_stage:selected[0].stage.name,selected_stages:selected.map(b=>b.stage.name),dominant_contributions:contributions,contributions,rejected:ranked.filter(s=>!selected.some(b=>b.stage===s)).map(s=>({stage:s.name,reason:'Outside maximum-strength compatible bundle'})),interpretation:'Complete compatible moments/stages with unchanged strengths, threshold and gains.'};
 }
 choose(0,[]);
 if(bestChoice)for(const b of bestChoice)Object.assign(b.stage,{raw_ingenuity:b.raw,selected_moments:b.moments,strongest:b.moments[0],moment_contributions:b.contributions});
 assert.ok(best.raw_ingenuity>=greedy-1e-12);if(selectionAudit.length>=24)selectionAudit.shift();selectionAudit.push({mode: saved,greedy,optimal:best.raw_ingenuity,combinations:visited});
 return best;
}
export const research={gap:g=>mode==='baseline'?g:Math.sqrt(g),get optimal(){return mode!=='baseline';},stageBundle,
 confidence(pair,c){
 if(mode!=='expressions')return c;let position=null,q=0;
 if(Number.isInteger(pair?.to_position)&&pair.from_position===pair.to_position-1){
  position=pair.to_position;q=roles.get(position)?.q??0;
  if(!q&&position===roleContext.manualLength+1&&pair.from_position===roleContext.manualLength&&roleContext.finishingRole){position=roleContext.manualLength;q=roles.get(position)?.q??0;}
 }else if(pair?.from===roleContext.landingWord&&pair?.to===roleContext.waypoint){position=roleContext.landingPosition;q=roles.get(position)?.q??0;}
 const key=[pair.from,pair.to].map(spellingIdentity).sort().join('|');return c+.5*(1-c)*q*(expressions[key]?.weight??0);
 },
 setRoleContext(context){roleContext=context;},
 set(next,nextRoles,nextExpressions){mode=next;roles=nextRoles;expressions=nextExpressions;},get audit(){return selectionAudit;}};
