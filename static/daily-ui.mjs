import {hasCurrentCleverness,currentBestCleverness} from './current-cleverness.mjs?v=wg20-recognition-combined-v16';
import {isRetiredHole} from './hole-retirement.mjs?v=wg19-combined-v13';
import {golfResult} from './daily-game.mjs?v=wg20-admin-review-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const dateLabel=day=>day?.startsWith('custom-')?'Your hole':new Intl.DateTimeFormat('en',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(day+'T00:00:00Z'));
export function holeNumber(game,hole){const i=game.available().findIndex(h=>h.id===hole?.id);return i<0?'#—':'#'+(i+1);}
const RECENT_FINISH_LIMIT=9;
export function completedHoles(game){const active=game.manifest?.selectionPolicy?new Set(game.available().map(h=>h.id)):null;return (game.visibleRecords?.()??Object.values(game.data.holes)).filter(h=>hasCurrentCleverness(h)&&!isRetiredHole(h)&&(!active||active.has(h.id))).map(h=>({...h,bestCleverness:currentBestCleverness(h)})).sort((a,b)=>String(b.completedAt??b.bestStrokes.completedAt??b.updatedAt).localeCompare(String(a.completedAt??a.bestStrokes.completedAt??a.updatedAt)));}
export function mountDailyUI(game,{onNavigate,onToday,storageWarning=()=>({})}){
 const root=document.getElementById('personal-scorecard'),statsRoot=document.getElementById('personal-stats');
 const finishTitle=document.getElementById('personal-finishes-title');
 const finishScope=document.getElementById('personal-finishes-scope');
 const finishList=document.getElementById('personal-finishes-list');
 let showAll=false,pickerOptions=null;
 const pending=new Set(game.manifest?.reviewHoleIds);
 root.addEventListener('click',event=>{
  const hole=event.target.closest('[data-daily-date]');
  if(hole)onNavigate(hole.dataset.dailyDate);
 });
 finishScope.onclick=()=>{showAll=!showAll;render();};
 document.getElementById('header-today').onclick=onToday;
 const picker=document.getElementById('personal-hole-picker');if(picker)picker.onchange=()=>onNavigate(picker.value);
 // Number against one snapshot: calling holeNumber for every option filters the archive N times.
 // Compare option markup so shot/save refreshes keep the existing select nodes.
 function render(){const available=game.available(),numbers=new Map(available.map((h,i)=>[h.id,'#'+(i+1)])),number=h=>numbers.get(h?.id)??'#—';const def=game.selected(),completed=completedHoles(game),stats=game.stats({parPlus:true,includeAverageStrokes:true});if(!def)return;
  document.getElementById('hole-number').textContent=number(def);document.getElementById('hole-title').title='Hole '+number(def);document.getElementById('hole-title').setAttribute('aria-level','1');document.getElementById('hole-par').textContent='';
  const index=available.findIndex(h=>h.id===def.id);document.getElementById('header-prev-hole').disabled=index<=0;document.getElementById('header-next-hole').disabled=index>=available.length-1;document.getElementById('header-today').hidden=def.id===game.latest()?.id;
  if(picker){
   const option=h=>`<option value="${esc(h.date)}">${number(h)} · ${esc(h.settings.start.toUpperCase())} → ${esc(h.settings.waypoint.word.toUpperCase())} → ${esc(h.settings.target.toUpperCase())}</option>`;
   const group=(label,holes)=>holes.length?`<optgroup label="${label}">${holes.map(option).join('')}</optgroup>`:'';
   const options=pending.size?group('Awaiting review',available.filter(h=>pending.has(h.id)))+group('Approved holes',available.filter(h=>!pending.has(h.id))):available.map(option).join('');
   if(options!==pickerOptions){picker.innerHTML=options;pickerOptions=options;}picker.value=def.date;
  }
  finishScope.hidden=completed.length<=RECENT_FINISH_LIMIT;
  if(finishScope.hidden)showAll=false;
  finishTitle.textContent=showAll?'All completed holes':'Recent finishes';
  finishScope.textContent=showAll?'Recent finishes':'All completed holes';
  const finishes=showAll?completed:completed.slice(0,RECENT_FINISH_LIMIT);
  finishList.innerHTML=finishes.length?`<table><thead><tr><th>Hole</th><th>Tee → flag</th><th>Strokes</th><th>Cleverness</th></tr></thead><tbody>${finishes.map(h=>`<tr class="${h.id===def.id?'current-hole':''}"><th><button type="button" data-daily-date="${esc(h.date)}">${esc(number(h))}</button></th><td><button type="button" data-daily-date="${esc(h.date)}">${esc(h.tee.toUpperCase())} <span>→</span> ${esc(h.flag.toUpperCase())}</button></td><td><strong>${h.bestStrokes.strokes}</strong><small>${esc(golfResult(h.bestStrokes.strokes))}</small></td><td>${h.bestCleverness?`<strong>${h.bestCleverness.score}<small class="out-of">/100</small></strong>`:'—'}</td></tr>`).join('')}</tbody></table>`:'<p class="personal-empty">Your completed holes will appear here.</p>';
  statsRoot.innerHTML=`<div class="personal-card-heading"><h2>Your game</h2><span>${stats.completed} ${stats.completed===1?'hole':'holes'} completed</span></div><dl class="personal-averages"><div><dt>Average strokes</dt><dd>${stats.averageStrokes?.toFixed(1)??'—'}</dd></div><div><dt>Average Cleverness</dt><dd>${stats.averageBestCleverness===null?'—':`${stats.averageBestCleverness}<small class="out-of">/100</small>`}</dd></div></dl><dl class="personal-distribution">${Object.entries(stats.counts).map(([name,count])=>`<div><dt>${esc(name)}</dt><dd><i aria-hidden="true" style="--share:${stats.completed?100*count/stats.completed:0}%"></i><strong>${count}</strong><small class="result-cleverness">${stats.clevernessByResult?.[name]??'—'}<span>Cleverness</span></small></dd></div>`).join('')}</dl>`;
  const extra=storageWarning();document.getElementById('personal-storage-warning').textContent=game.warning||extra.message||'';document.getElementById('personal-storage-warning').title=game.saveError||extra.detail||'';
 }return {render};
}
