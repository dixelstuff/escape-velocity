import {layoutLabels,visibleAttempts} from './map.mjs?v=wg23-refresh-labels-v1';
import {waypointAnchors,waypointLabelObstacle} from './waypoint-map.mjs?v=compound-v3-dec28-v1';
import {wordLieKey,currentLieKey} from './word-lies.mjs?v=compound-v3-dec28-v1';
import {stateSpelling} from './spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {usefulForwardMiss} from './play-feedback.mjs?v=wg19-combined-v13';

const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const openingLayouts=new WeakMap();
const labelMetrics=new WeakMap();
function measureCourseWords(svg,words){
 const doc=svg.ownerDocument,size=doc.defaultView.matchMedia('(max-width:650px)').matches?18:12;
 let saved=labelMetrics.get(doc);
 if(!saved){
  let context;try{context=doc.createElement('canvas').getContext('2d');}catch{}
  saved={context,boxes:new Map()};labelMetrics.set(doc,saved);
 }
 const font=`600 ${size}px "Word Golf Labels", "DM Sans", sans-serif`,context=saved.context;
 if(context)context.font=font;
 return words.map(word=>{
  const key=font+':'+word;
  if(!saved.boxes.has(key)){
   let box;
   if(context){
    const metrics=context.measureText(word);
    box={width:metrics.width+.6*word.length,height:metrics.fontBoundingBoxAscent+metrics.fontBoundingBoxDescent||size*1.2};
   }else{
    // Preserve SVG-only play when a browser disables canvas access.
    const measure=doc.createElementNS('http://www.w3.org/2000/svg','svg');
    measure.setAttribute('aria-hidden','true');
    measure.style.cssText='position:fixed;visibility:hidden;width:640px;height:430px';
    const text=doc.createElementNS('http://www.w3.org/2000/svg','text');
    text.style.cssText=`font:${font};letter-spacing:.6px`;text.textContent=word;
    measure.append(text);doc.body.append(measure);
    const bounds=text.getBBox();box={width:bounds.width,height:bounds.height};measure.remove();
   }
   saved.boxes.set(key,box);
  }
  return saved.boxes.get(key);
 });
}

export function rememberOpeningLabelLayout(svg,id,width,labels){
 openingLayouts.set(svg,{id,width,labels});
}
export function takeOpeningLabelLayout(svg,id,width){
 const saved=openingLayouts.get(svg);
 openingLayouts.delete(svg);
 return saved?.id===id&&saved.width===width?saved.labels:null;
}

export function courseLabelKeys(state){
 const wordKey=(word,stage=0)=>wordLieKey(word,stage,state);
 return {
  currentKey:currentLieKey(state),teeKey:wordKey(state.start),
  targetKey:wordKey(state.target,state.stage??0),
  finalKey:wordKey(state.final_target??state.target,state.waypoint?1:0),
  waypointKey:wordKey(state.waypoint?.word),
 };
}

export function courseRouteLabelNodes(state,d,position){
 const {teeKey,targetKey}=courseLabelKeys(state);
 const nodes=new Map([[teeKey,{
  key:teeKey,word:state.start,pos:state.waypoint?waypointAnchors(d).tee:position(state.start),
  ...(state.challenge?{resumeThrough:0}:{}),
 }]]);
 for(const shot of visibleAttempts(state).filter(shot=>shot.success||usefulForwardMiss(shot,state))){
  const key=wordLieKey(shot.word,shot,state);
  if(key===targetKey)continue;
  const existing=nodes.get(key);
  const data={pos:position(shot.word,shot),failed:!shot.success,
   ...(shot.success&&!shot.won?{resumeThrough:shot.attempt}:{})};
  if(existing&&shot.success)Object.assign(existing,data);
  else if(!existing)nodes.set(key,{key,word:shot.word,...data});
 }
 return nodes;
}

export function addCourseTargetLabels(nodes,state,d,position,display,previousEntry){
 const {targetKey,finalKey,waypointKey}=courseLabelKeys(state);
 if(!state.waypoint||state.stage!==0||display.showTarget){
  nodes.set(targetKey,{key:targetKey,word:state.target,
   pos:position(state.target,state.waypoint&&state.stage===1?{stage:1}:null),
   ...(display.reference?{waypointReference:true}:{})});
 }
 if(state.waypoint){
  nodes.set(finalKey,{key:finalKey,word:state.final_target,pos:position(state.final_target,{stage:1})});
  if(!nodes.has(waypointKey)&&((state.stage===0&&!previousEntry)||state.won)){
   nodes.set(waypointKey,{key:waypointKey,word:state.waypoint.word,pos:waypointAnchors(d).bend,
    ...(state.won?{waypointReference:true}:{})});
  }
 }
 if(state.won){
  const last=state.history.at(-1);
  if(last?.success&&stateSpelling(state,last.word)===stateSpelling(state,state.final_target??state.target)){
   const flag=nodes.get(finalKey);
   if(flag)flag.word=last.word;
  }
 }
 return nodes;
}

export function packCourseLabels(svg,planets,state,d,{lake,teeOffset,waypointArt,ballPosition,previous=new Map(),previewKey=null}){
 const scale=d.artScale??1;
 const {currentKey,finalKey,teeKey,waypointKey,targetKey}=courseLabelKeys(state);
 const needsBallSpace=node=>node.key!==finalKey&&(
  node.key===currentKey||state.waypoint&&node.key===waypointKey||node.key===previewKey);
 // Embedded original-font canvas metrics avoid forcing layout of the entire SVG
 // before the opening scene can be painted. Keep these values aligned with
 // .planet-label: 600 DM Sans (Word Golf Labels), 12px desktop / 18px mobile, .6px tracking.
 const boxes=measureCourseWords(svg,planets.map(node=>node.word.toUpperCase()));
 const measurements=planets.map((node,i)=>{
  const box=boxes[i];
  return {
   word:node.key,optional:!!node.previous,failed:!!node.failed,...node.pos,
   avoid:waypointArt?waypointLabelObstacle(d,node.pos):undefined,
   ...(state.waypoint&&(d.waypointTurn==='up'?node.pos.y<215:node.pos.y>215)?{preferAbove:d.waypointTurn==='down'}:{}),
   radius:(needsBallSpace(node)?16:node.key===finalKey?10:6)*scale,
   gap:needsBallSpace(node)?(node.key===teeKey?8:12):5,
   width:box.width,height:box.height,
   priority:node.previous?-1:node.key===teeKey?5:node.key===currentKey?4:node.key===targetKey?3:node.failed?0:1,
  };
 });
 const obstacles=planets.filter(node=>!node.previous&&!node.waypointReference).map(node=>{
  if(needsBallSpace(node)||node.resumeThrough!==undefined){
   const ball=node.key===currentKey?ballPosition(node.word):{x:node.pos.x,y:node.pos.y-(node.key===teeKey?16*scale:0)};
   return {x:ball.x-17,y:ball.y-17,width:34,height:40};
  }
  const radius=node.key===targetKey?10:8;
  return {x:node.pos.x-radius,y:node.pos.y-radius,width:2*radius,height:2*radius};
 });
 obstacles.push(...lake.obstacles,{x:d.right-3,y:d.holeY-51,width:33,height:52},
  ...[-teeOffset,teeOffset].map(offset=>({x:d.left-7,y:d.teeY+offset-7,width:14,height:16})));
 return layoutLabels(measurements,obstacles,d.width,430,previous);
}

export function courseLabelMarkup(planets,layout,state,d){
 const scale=d.artScale??1;
 const {currentKey,finalKey,teeKey,waypointKey,targetKey}=courseLabelKeys(state);
 return planets.map(node=>{
  const box=layout.get(node.key);
  if(!box)return '';
  const endX=Math.max(box.x,Math.min(box.x+box.width,node.pos.x));
  const endY=Math.max(box.y,Math.min(box.y+box.height,node.pos.y));
  const length=Math.hypot(endX-node.pos.x,endY-node.pos.y)||1;
  const markerRadius=(node.key===currentKey?16:node.key===finalKey?10:6)*scale;
  const startX=node.pos.x+markerRadius*(endX-node.pos.x)/length;
  const startY=node.pos.y+markerRadius*(endY-node.pos.y)/length;
  const active=!node.previous&&(state.won
   ? node.key===teeKey||node.key===finalKey||stateSpelling(state,node.word)===stateSpelling(state,state.waypoint?.word)&&state.history.some(shot=>shot.waypoint_reached&&shot.word===node.word)
   : node.key===currentKey||node.key===targetKey);
  const classes=['word-label',active?'active-word-label':'',node.previous?'previous-word-label previous-attempt-element':'',node.waypointReference?'waypoint-reference-label':''].filter(Boolean).join(' ');
  const attributes=[
   node.waypointReference?'data-waypoint-reference="true"':'',
   `data-label-word="${esc(node.word)}" data-lie-key="${esc(node.key)}"`,
   state.waypoint&&state.stage===0&&node.key===waypointKey&&!node.previous?'data-dogleg-target="true"':'',
   node.key===currentKey?'data-focus-entry="true"':'',
   node.resumeThrough!==undefined?`data-resume-through="${node.resumeThrough}" role="button" tabindex="0" aria-label="Retry from ${esc(node.word.toUpperCase())}"`
    : node.key===currentKey?`role="button" tabindex="0" aria-label="${state.current===state.start?'Play your first word':'Play your next word'}"`:'',
  ].filter(Boolean).join(' ');
  const connector=node.previous||node.waypointReference?'':`<path d="M${startX} ${startY} L${endX} ${endY}" stroke="#8ba17e" stroke-width="1"/>`;
  return `<g class="${classes}" ${attributes} opacity="${node.retryFuture?.7:node.failed?.72:1}">${connector}<g class="label-body"><g class="label-upright" transform="rotate(${state.waypoint?-(d.style.rotation??0):0} ${box.x+box.width/2} ${box.y+box.height/2})"><rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="5" fill="#f4f7ee" fill-opacity=".96"/><text x="${box.textX}" y="${box.textY}" dominant-baseline="central" text-anchor="middle" class="planet-label">${esc(node.word.toUpperCase())}</text></g></g></g>`;
 }).join('');
}


// The early saved-result view and the interactive camera use the same bounds.
export function courseMapBounds(svg,d,labels,teeOffset){
 const scale=d.artScale??1;
 const routeBounds=[...svg.querySelectorAll('[data-shot-path]')].map(node=>node.getBBox());
 const rotationPad=Math.abs(Math.sin((d.waypointTurn?d.style.rotation??0:0)*Math.PI/180))*d.width/2;
 const boxes=[...labels.values()];
 return {
  highest:Math.min(d.holeY-52*scale,d.teeY-teeOffset-6*scale,...boxes.map(b=>b.y),...routeBounds.map(b=>b.y))-rotationPad,
  lowest:Math.max(d.teeY+teeOffset+6*scale,...boxes.map(b=>b.y+b.height),...routeBounds.map(b=>b.y+b.height))+rotationPad,
 };
}
