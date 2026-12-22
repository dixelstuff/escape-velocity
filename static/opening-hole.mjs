import {publicCollection,adminCollection,openPublicPlayArchive} from './public-course.mjs?v=wg20-player-scorecard-v1';
import {PersonalPlayStorage} from './personal-play-storage.mjs?v=wg19-combined-v13';
import {courseDimensions,courseScene,courseBall,COURSE_HEIGHT} from './course-scene.mjs?v=wg20-taller-course-v1';
import {waypointAnchors,waypointZone} from './waypoint-map.mjs?v=wg20-desktop-course-v1';
import {isRetiredHole} from './hole-retirement.mjs?v=wg19-combined-v13';

async function savedSelection(){
 let local;
 try{local=window.localStorage;}catch{return null;}
 const archive=await openPublicPlayArchive(local);
 if(!archive)return null;
 try{
  const storage=new PersonalPlayStorage(archive);
  const saved=JSON.parse(storage.getItem('word-golf.personal-daily.v1'));
  return saved?.version===1&&saved.holes&&typeof saved.holes==='object'&&!Array.isArray(saved.holes)?saved:null;
 }catch{return null;}
}

const escape=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function landmark(word,{x,y},rotation){
 const centre=x,top=y-50,width=Math.max(48,word.length*9+18);
 return `<g transform="rotate(${-rotation} ${centre} ${top+10})"><rect x="${centre-width/2}" y="${top}" width="${width}" height="23" rx="5" fill="#f2f6e9" stroke="#a2b78e"/><text class="planet-label" x="${centre}" y="${top+16}" text-anchor="middle">${escape(word.toUpperCase())}</text></g>`;
}

async function showOpeningHole(){
 const params=new URLSearchParams(location.search);
 const collection=params.get('admin')==='1'?adminCollection:publicCollection;
 const saved=await savedSelection();
 const holes=collection.holes.filter(hole=>!isRetiredHole(hole));
 const today=new Date().toISOString().slice(0,10);
 const selected=saved?.lastOpenedDay===today?holes.find(hole=>hole.date===saved.selected):null;
 const hole=selected??holes.find(hole=>hole.id===collection.entryHoleId);
 if(!hole?.settings.waypoint)return;
 const settings=hole.settings;
 const map=document.getElementById('map');
 if(!map||map.childElementCount)return;
 const d=courseDimensions(settings,hole.id,matchMedia('(max-width:650px)').matches,true);
 const {landscape,green,worldTransform,teeMarkers}=courseScene(settings,d);
 const anchors=waypointAnchors(d),flag=anchors.flag,scale=d.artScale??1;
 const pin=`<g transform="translate(${flag.x},${flag.y}) scale(${scale})"><ellipse rx="10" ry="5" fill="#294d35"/><path d="M0 0 v-48" stroke="#f9fff2" stroke-width="3"/><path d="M2 -48 l25 9 -25 9Z" fill="#d66a4c"/></g>`;
 const record=saved?.holes[hole.id];
 const resume=record?.journeyId||record?.bestStrokes;
 const words=[[settings.start,anchors.tee],[settings.waypoint.word,anchors.bend],[settings.target,flag]];
 const labels=words.map(([word,point])=>landmark(word,point,d.style.rotation??0)).join('');
 const tee=resume?'':courseBall({x:anchors.tee.x,y:anchors.tee.y-16*scale},scale);
 map.setAttribute('viewBox',`0 0 ${d.width} ${COURSE_HEIGHT}`);
 map.innerHTML=`<rect class="course-scenery" x="${-d.width}" y="${-COURSE_HEIGHT*2}" width="${d.width*3}" height="${COURSE_HEIGHT*5}" fill="#c4d3a7"/><g id="course-world" transform="${worldTransform}">${landscape}${green}${waypointZone({stage:0},d,resume)}${teeMarkers}${pin}${tee}${labels}</g>`;
 map.dataset.openingScene=hole.id;
 document.getElementById('hole-number').textContent=`#${holes.indexOf(hole)+1}`;
 if(!resume){
  document.querySelector('[data-current-word]').textContent=settings.start.toUpperCase();
  document.querySelector('[data-target-word]').textContent=settings.waypoint.word.toUpperCase();
 }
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
await import('./app.js?v=wg20-player-scorecard-v1');
