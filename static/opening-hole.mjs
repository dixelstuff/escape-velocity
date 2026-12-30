import {hasRemovedWord} from './off-removal.mjs?v=off-removed-dec29-v1';
import {publicCollection,adminCollection,openPublicPlayArchive} from './public-course.mjs?v=dec30-top400-thirty-v1';
import {PersonalPlayStorage} from './personal-play-storage.mjs?v=wg19-combined-v13';
import {courseDimensions,courseScene,courseBall,COURSE_HEIGHT} from './course-scene.mjs?v=compound-v3-dec28-v1';
import {waypointZone,waypointPosition} from './waypoint-map.mjs?v=compound-v3-dec28-v1';
import {courseRouteLabelNodes,addCourseTargetLabels,packCourseLabels,courseLabelMarkup,courseLabelKeys,rememberOpeningLabelLayout,courseMapBounds} from './course-labels.mjs?v=compound-v3-dec28-v1';
import {waypointRetryDisplay,previousAttempts,previousWordLabels,showPreviousLabels} from './attempt-ghosts.mjs?v=compound-v3-dec28-v1';
import {visibleAttempts} from './map.mjs?v=wg23-refresh-labels-v1';
import {usefulForwardMiss} from './play-feedback.mjs?v=wg19-combined-v13';
import {automaticFinishMotion} from './shot-motion.mjs?v=wg19-combined-v13';
import {completedMapView} from './result-presentation.mjs?v=wg19-combined-v13';
import {SPELLING_EQUIVALENCE} from './spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {isRetiredHole} from './hole-retirement.mjs?v=compound-v3-dec28-v1';

async function savedSelection(){
 let local;
 try{local=window.localStorage;}catch{return null;}
 const archive=await openPublicPlayArchive(local);
 if(!archive)return null;
 try{
  const storage=new PersonalPlayStorage(archive);
  const saved=JSON.parse(storage.getItem('word-golf.personal-daily.v1'));
  if(saved?.version!==1||!saved.holes||typeof saved.holes!=='object'||Array.isArray(saved.holes))return null;
  return {daily:saved,storage};
 }catch{return null;}
}

function openingState(settings,id,record,journeys){
 const journey=journeys.find(j=>j.id===record?.journeyId)?.state;
 const best=record?.bestStrokes;
 const useBest=best&&(!journey||journey.won||journey.challenge_failed||!journey.history?.length);
 const saved=useBest?(best.state??journeys.find(j=>j.id===best.journeyId)?.state):journey;
 if(!hasRemovedWord(saved)&&saved?.start===settings.start&&saved.waypoint?.word===settings.waypoint.word&&
    saved.final_target===settings.target&&Array.isArray(saved.route)&&Array.isArray(saved.history)){
  return saved;
 }
 return {
  ...settings,spelling_equivalence:SPELLING_EQUIVALENCE,start:settings.start,current:settings.start,target:settings.waypoint.word,
  final_target:settings.target,stage:0,won:false,route:[settings.start],history:[],automatic_shots:[],
  challenge:{id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true},
 };
}

async function showOpeningHole(){
 const params=new URLSearchParams(location.search);
 const collection=params.get('admin')==='1'?adminCollection:publicCollection;
 // Embedded face: decoding can run beside archive opening, with no extra request.
 const labelsReady=document.fonts?.load('600 12px "Word Golf Labels"','ABCDEFGHIJKLMNOPQRSTUVWXYZ');
 const stored=await savedSelection(),saved=stored?.daily;
 await labelsReady;
 const holes=collection.holes.filter(hole=>!isRetiredHole(hole));
 const today=new Date().toISOString().slice(0,10);
 const selected=saved?.lastOpenedDay===today?holes.find(hole=>hole.date===saved.selected):null;
 const hole=selected??holes.find(hole=>hole.id===collection.entryHoleId);
 if(!hole?.settings.waypoint)return;
 const settings=hole.settings;
 const map=document.getElementById('map');
 if(!map||map.childElementCount)return;
 const record=saved?.holes[hole.id];
 // A fresh hole or durable completed route needs no export-history parsing.
 let journeys=[];
 if(record?.journeyId||record?.bestStrokes?.journeyId&&!record.bestStrokes.state){
  try{const log=JSON.parse(stored.storage.getItem('escape-velocity.flight-log.v1')??'null');journeys=Array.isArray(log?.journeys)?log.journeys.filter(j=>!hasRemovedWord(j.state)):[];}catch{}
 }
 const state=openingState(settings,hole.id,record,journeys);
 const card=document.querySelector('.map-card');
 card.classList.toggle('arrived',!!state.won);
 if(state.won)card.style.setProperty('--completed-map-height',`${matchMedia('(max-width:650px)').matches?200:320}px`);
 const compact=matchMedia('(max-width:650px)').matches;
 const d=courseDimensions(state,hole.id,compact,true);
 const {landscape,green,worldTransform,teeMarkers,lake,teeOffset}=courseScene(state,d);
 const scale=d.artScale??1;
 const position=(word,event=null)=>waypointPosition(state,word,d,event);
 const ballPosition=word=>{
  const point=position(word),landed=state.history.findLast(h=>h.success&&h.word===word);
  return {...point,y:point.y-(word===state.start&&landed?.stage!==1?16*scale:0)};
 };
 const active=journeys.find(j=>j.id===record?.journeyId);
 const previous=previousAttempts(journeys,state,active?.id);
 const retry=!state.won&&!state.challenge_failed&&!state.history.some(h=>!h.assumed)&&
  (!active?.previous_labels_dismissed||active?.auto_retry)?previous[0]:null;
 const previousEntry=retry?.state.history.find(h=>h.waypoint_reached);
 const display=waypointRetryDisplay(state,previousEntry,false,false);
 const nodes=courseRouteLabelNodes(state,d,position);
 addCourseTargetLabels(nodes,state,d,position,display,previousEntry);
 if(!active?.previous_labels_dismissed&&showPreviousLabels(state))for(const attempt of previous){
  for(const label of previousWordLabels(attempt.state,d)){
   if(!nodes.has(label.key))nodes.set(label.key,{...label,previous:true,failed:true});
   else if(retry&&label.resumeThrough!==undefined)nodes.get(label.key).resumeThrough=label.resumeThrough;
  }
 }
 const planets=[...nodes.values()],keys=courseLabelKeys(state);
 const waypointArt=waypointZone(state,d,display.occupied);
 let route='';
 for(const shot of [...visibleAttempts(state).filter(h=>h.success||usefulForwardMiss(h,state)),...(state.automatic_shots??[])]){
  const origin=state.history.findLast(h=>h.success&&h.word===shot.origin&&h.attempt<shot.attempt);
  const a=position(shot.origin,origin),b=position(shot.word,shot);
  const path=shot.automatic&&automaticFinishMotion(a,d)==='putt'
   ?`M ${a.x},${a.y} L ${b.x},${b.y}`
   :`M ${a.x},${a.y} Q ${(a.x+b.x)/2},${Math.min(a.y,b.y)-65} ${b.x},${b.y}`;
  route+=`<path data-shot-path="${shot.attempt}" d="${path}" fill="none" stroke="${shot.success?'#7d9f73':'#b7bfb1'}" stroke-width="1.4" ${shot.success?'':'stroke-dasharray="3 5"'} opacity=".6"/>`;
 }
 const markers=planets.filter(p=>!p.waypointReference).map(p=>{
  const active=p.key===keys.currentKey;
  const marker=p.key===keys.finalKey
   ?`<g transform="translate(${p.pos.x},${p.pos.y}) scale(${scale})"><ellipse rx="10" ry="5" fill="#294d35"/><path d="M0 0 v-48" stroke="#f9fff2" stroke-width="3"/><path d="M2 -48 l25 9 -25 9Z" fill="#d66a4c"/></g>`
   :`<circle cx="${p.pos.x}" cy="${p.pos.y}" r="${6*scale}" fill="#d5e3c5" stroke="${active?'#25715a':'#63845a'}" stroke-width="2"/>`;
  return `<g ${active&&p.key===keys.teeKey?'visibility="hidden"':''} opacity="${p.failed?.4:1}">${marker}</g>`;
 }).join('');
 const ball=courseBall(ballPosition(state.current),scale,state.won&&state.current===state.target);
 const layout=packCourseLabels(map,planets,state,d,{lake,teeOffset,waypointArt,ballPosition});
 map.setAttribute('viewBox',`0 0 ${d.width} ${COURSE_HEIGHT}`);
 map.innerHTML=`<rect class="course-scenery" x="${-d.width}" y="${-COURSE_HEIGHT*2}" width="${d.width*3}" height="${COURSE_HEIGHT*5}" fill="#c4d3a7"/><g id="course-world" transform="${worldTransform}">${landscape}${route}${green}${waypointArt}${teeMarkers}${markers}${ball}</g>`;
 map.querySelector('#course-world').insertAdjacentHTML('beforeend',courseLabelMarkup(planets,layout.labels,state,d));
 rememberOpeningLabelLayout(map,hole.id,d.width,layout.labels);
 map.setAttribute('viewBox',`0 0 ${d.width} ${layout.height}`);
 if(state.won){
  const {highest,lowest}=courseMapBounds(map,d,layout.labels,teeOffset);
  const view=completedMapView(d.width,map.clientWidth,highest,lowest,compact);
  card.style.setProperty('--completed-map-height',`${view.height}px`);
  card.style.setProperty('--result-course-lift','0px');
  map.setAttribute('viewBox',`${view.x} ${view.y} ${view.width} ${view.viewHeight}`);
 }
 map.dataset.openingScene=hole.id;
 document.getElementById('hole-number').textContent=`#${holes.indexOf(hole)+1}`;
 document.querySelector('[data-current-word]').textContent=state.current.toUpperCase();
 document.querySelector('[data-target-word]').textContent=state.target.toUpperCase();
}

try{
 await showOpeningHole();
}catch(error){
 console.warn('Opening course view could not be drawn.',error);
}
// Let the course reach the screen before evaluating the full game. Start
// immediately in hidden tabs, where animation frames can be suspended.
if(document.getElementById('map')?.dataset.openingScene&&!document.hidden){
 await new Promise(resolve=>{
  const fallback=setTimeout(resolve,100);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(fallback);resolve();}));
 });
}
await import('./app.js?v=dec30-top400-thirty-v1');
