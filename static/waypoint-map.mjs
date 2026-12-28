import {stateSpelling} from './spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {mapFraction} from './map.mjs?v=wg20-desktop-course-v1';
import {appearanceUnit,greenPoints,greenPath,greenContains,bunkerPath,bunkerPoints,lakeGeometry,shoreY} from './course-appearance.mjs?v=wg19-combined-v13';
import {courseLake,courseBunkers} from './course-art.mjs?v=wg19-combined-v13';
/** Longer holes use a smaller visual scale; semantic distances and text sizes stay unchanged. */
export function waypointLayout(base,state,placement={depth:.6,vertical:.5},style={}){
 const turn=state.waypoint.turn??'up',mirror=turn==='down';
 const d={...base,style:{phase:0,...style},artScale:.8,reflectY:mirror,waypointTurn:turn};
 const centre=mirror?138:284,height=184;
 d.teeY=mirror?168:272;d.bendY=mirror?298:128;d.bendX=d.width*((mirror?.52:.48)+(style.seed ? .036*(appearanceUnit(style.seed,':bend-x')-.5) : 0));
 d.zoneLeft=d.greenCentre-base.radius*.88;d.zoneRight=d.greenCentre+base.radius*.88;
 d.zoneLeft+=(d.zoneRight-d.zoneLeft)*.12;d.greenCentre=(d.zoneLeft+d.zoneRight)/2;
 d.greenTop=centre-height/2;d.greenBottom=centre+height/2;
 d.right=d.zoneLeft+placement.depth*(d.zoneRight-d.zoneLeft);
 d.holeY=centre+(placement.vertical-.5)*height*.65;
 d.axisLength=Math.hypot(d.right-d.left,d.holeY-d.teeY);d.axisRight=d.left+d.axisLength;
 d.axisX=(d.right-d.left)/d.axisLength;d.axisY=(d.holeY-d.teeY)/d.axisLength;
 d.greenNotch={x:d.greenCentre,width:d.width<700?32:46,depth:14,edge:mirror?'bottom':'top'};
 d.greenSideNotch={y:mirror?d.greenTop+24:d.greenBottom-24,height:31,depth:12};
 d.greenOutline=greenPoints(d);d.cartPath=waypointCartPath(d);return d;
}
export function waypointAnchors(d){return {tee:{x:d.left,y:d.waypointTurn?d.teeY:280},bend:{x:d.bendX??d.width*.48,y:d.bendY??130},flag:{x:d.right,y:d.holeY}};}
function along(a,b,f,offset=0){const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),t=Math.max(-.08,Math.min(1,f));return {x:a.x+dx*t-dy/len*offset*Math.sin(Math.PI*t),y:a.y+dy*t+dx/len*offset*Math.sin(Math.PI*t)};}
/** Follow the midpoint of the two fairway banks into the front of the green. */
export function waypointFinalCentre(d){
 const a=waypointAnchors(d),w=d.width,style=d.style??{phase:0},bx=a.bend.x;
 const bank=waypointBankY(d,style,bx),slope=(waypointBankY(d,style,bx+.15)-waypointBankY(d,style,bx-.15))/.3;
 const canonicalMid=(d.reflectY?430-d.greenBottom:d.greenTop)+92;
 const y=value=>d.reflectY?430-value:value,front={x:d.zoneLeft-20,y:y(canonicalMid)};
 return [[a.bend,{x:bx+(w*.10+70)/2,y:y(((d.reflectY?80:70)+bank+70*slope)/2)},{x:w*.68,y:front.y},front],
 [front,{x:front.x+(a.flag.x-front.x)*.4,y:front.y},{x:a.flag.x-(a.flag.x-front.x)*.25,y:a.flag.y},a.flag]];
}
function centrePoint(d,t){
 const curves=waypointFinalCentre(d),split=(curves[0][3].x-curves[0][0].x)/(d.right-curves[0][0].x),index=t<split?0:1;
 const u=index?(t-split)/(1-split):t/split,v=1-u,[a,b,c,e]=curves[index];
 return {x:v**3*a.x+3*v*v*u*b.x+3*v*u*u*c.x+u**3*e.x,y:v**3*a.y+3*v*v*u*b.y+3*v*u*u*c.y+u**3*e.y};
}
function finalLie(d,start,f,offset){
 const bend=waypointAnchors(d).bend,flag=waypointAnchors(d).flag,progress=Math.max(0,Math.min(1,f));
 // Preserve distance-to-flag mapping while steering lies along the drawn fairway.
 const candidate=t=>{const p=centrePoint(d,t),fade=(1-t)**2;return {x:p.x+(start.x-bend.x)*fade,y:p.y+(start.y-bend.y)*fade};};
 const distance=Math.hypot(flag.x-start.x,flag.y-start.y)*(1-progress);let lo=0,hi=1;
 for(let i=0;i<30;i++){const mid=(lo+hi)/2,p=candidate(mid);if(Math.hypot(flag.x-p.x,flag.y-p.y)>distance)lo=mid;else hi=mid;}
 const t=(lo+hi)/2,p=candidate(t),near=candidate(Math.min(1,t+.001)),dx=near.x-p.x,dy=near.y-p.y,len=Math.hypot(dx,dy)||1,side=offset*.55*Math.sin(Math.PI*progress);
 return {x:p.x-dy/len*side,y:p.y+dx/len*side};
}
/** A close waypoint entry still needs visual room for the final approach. Scoring keeps its exact baseline. */
export const finalLegMapBaseline=(baseline,threshold)=>Math.min(baseline,threshold*.35);
/** Leave room for the ball around the scoring boundary, on both sides. */
export function waypointBoundaryPosition(point,d,inside){
 const bend=waypointAnchors(d).bend,pad=16*(d.artScale??1)+5,rx=d.width*.065+(inside?-pad:pad),ry=40+(inside?-pad:pad);
 let dx=point.x-bend.x,dy=point.y-bend.y;
 if(!inside&&Math.hypot(dx,dy)<1e-6){const tee=waypointAnchors(d).tee;dx=(tee.x-bend.x)*1e-6;dy=(tee.y-bend.y)*1e-6;}
 const q=Math.hypot(dx/rx,dy/ry);
 if((inside&&q>1)||(!inside&&q<1))return {x:bend.x+dx/q,y:bend.y+dy/q};
 return point;
}
/** Three full rendered ball widths of clear space; semantic progress is unchanged. */
export function heldFlagPosition(d,start,fraction,offset,hold){
 const point=finalLie(d,start,fraction,offset);if(!hold||hold.ball_widths!==3)return point;
 const goal=waypointAnchors(d).flag,scale=d.artScale??1,minimum=(3*33+16.5+10)*scale,distance=p=>Math.hypot(p.x-goal.x,p.y-goal.y);
 if(distance(point)>=minimum)return point;
 if(distance(finalLie(d,start,0,offset))+1e-7<minimum)throw Error('Three-width flag clearance does not fit this approach.');
 let lo=0,hi=Math.min(1,Math.max(0,fraction));for(let i=0;i<48;i++){const mid=(lo+hi)/2;if(distance(finalLie(d,start,mid,offset))>=minimum)lo=mid;else hi=mid;}
 return finalLie(d,start,lo,offset);
}
/** Store each shot in its own leg, so switching target does not move earlier labels. */
export function waypointPosition(state,word,d,event=null,aim){
 const a=waypointAnchors(d),semanticWord=stateSpelling(state,word),same=(a,b)=>stateSpelling(state,a)===stateSpelling(state,b);
 const h=event??state.history.findLast(h=>h.word===word&&h.success)??state.history.findLast(h=>h.word===word);
 const stage=h?.stage??(h?.leg_target===state.final_target?1:0);
 const legThreshold=h?.leg_threshold??(stage===0?state.waypoint.threshold:state.threshold)??state.threshold;
 const projection=aim??h?.dogleg_aim;
 const destination=projection?.destination??h?.destination;
 const inside=!!h&&(projection?.inside??(h.waypoint_reached||(h.inside??destination+1e-7>=legThreshold)));
 if(same(word,state.start)&&stage!==1)return a.tee;
 if(same(word,state.final_target)&&(!h||stage===1||h.won))return a.flag;
 // The named dogleg is a fixed landmark; playing it must not move its marker.
 if(same(word,state.waypoint.word)&&(!h||stage===0))return a.bend;
 if(!h)return a.bend;
 // A weak swing can aim inside the zone. Keep its faded intended lie honest,
 // without treating it as a successful arrival or advancing the game stage.
 if(stage===0&&inside){
  const rx=d.width*.065,ry=40,dx=(a.bend.x-a.tee.x)/rx,dy=(a.bend.y-a.tee.y)/ry,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
  const depth=Math.sqrt(Math.max(0,Math.min(1,(destination-legThreshold)/(1-legThreshold)))),forward=.62*(2*depth-1),side=.18*Math.sin(appearanceUnit(semanticWord,':waypoint-lie')*Math.PI*2+destination*5);
  return waypointBoundaryPosition({x:a.bend.x+rx*(forward*ux-side*uy),y:a.bend.y+ry*(forward*uy+side*ux)},d,true);
 }
 const entry=state.history.find(h=>h.waypoint_reached);
 const start=stage===1&&entry?waypointPosition({...state,history:state.history.slice(0,state.history.indexOf(entry)+1)},entry.word,d,entry):a.tee;
 const goal=stage===1?a.flag:a.bend;
 const threshold=h.leg_threshold??state.threshold,baseline=h.leg_baseline??state.baseline;
 const normalFraction=mapFraction(destination,stage===1?finalLegMapBaseline(baseline,threshold):baseline,threshold,.88);
 // The exceptional follow-up still has a visible hit/landing, then the normal
 // separate automatic finish. Recorded semantics and scoring remain untouched.
 const assistedFinish=stage===1&&h.success&&h.pair_arrival?.kind==='finish'&&h.automatic_shot;
 const fraction=stage===1&&h.success&&h.dogleg_finish_followup&&h.automatic_shot?Math.max(1/3,normalFraction):assistedFinish?Math.min(.96,normalFraction+.035):normalFraction;
 const offset=[-24,26,-36,34,-12,14][Math.floor(appearanceUnit(semanticWord,':word-lie')*6)];
 if(stage===1){
  const hold=aim&&Object.hasOwn(aim,'flag_finish_aim')?aim.flag_finish_aim:h.flag_finish_held??h.flag_finish_aim;
  const point=heldFlagPosition(d,start,fraction,offset,hold);
  if(h.success&&h.dogleg_finish_followup&&h.automatic_shot){
   const maximumDistance=Math.hypot(goal.x-start.x,goal.y-start.y)*2/3,distance=Math.hypot(goal.x-point.x,goal.y-point.y);
   if(distance>maximumDistance)return {x:goal.x+(point.x-goal.x)*maximumDistance/distance,y:goal.y+(point.y-goal.y)*maximumDistance/distance};
  }
  return point;
 }
 return waypointBoundaryPosition(along(start,goal,fraction,offset),d,false);
}
/** The exact same path geometry drives drawing and tree clearance. */
export function waypointCartPath(d){
 const w=d.width,bx=d.bendX??w*.48,u=s=>d.style?.seed?appearanceUnit(d.style.seed,s)-.5:0;
 const start={x:-30,y:184+22*u(':path-entry')},mid={x:bx+24*u(':path-mid-x'),y:28+18*u(':path-mid')},end={x:w+30,y:145+28*u(':path-exit')};
 const segments=[[start,{x:w*(.18+.04*u(':path-x1')),y:start.y+4},{x:w*(.31+.04*u(':path-x2')),y:mid.y+15},mid],[mid,{x:w*(.65+.04*u(':path-x3')),y:mid.y-9},{x:w*(.79+.04*u(':path-x4')),y:end.y-8},end]];
 const points=segments.flatMap(([a,b,c,e])=>Array.from({length:49},(_,i)=>{const t=i/48,u=1-t,x=u**3*a.x+3*u*u*t*b.x+3*u*t*t*c.x+t**3*e.x,y=u**3*a.y+3*u*u*t*b.y+3*u*t*t*c.y+t**3*e.y;return {x,y:d.reflectY?430-y:y};}));
 const pad=d.sceneryPadding??0;return {path:(pad?`M${-pad} ${start.y} L${start.x} ${start.y}`:`M${start.x} ${start.y}`)+segments.map(c=>' C'+c.slice(1).map(p=>`${p.x} ${p.y}`).join(' ')).join('')+(pad?` L${w+pad} ${end.y}`:''),points};
}
function lakeSettings(d,style){const u=s=>style.seed?appearanceUnit(style.seed,s)-.5:0;return {layout:{...d,zoneLeft:d.width*((d.reflectY?.64:.59)+.055*u(':lake-end'))},style:{...style,lakeY:(d.reflectY?384:390)+20*u(':lake-bank'),wave:(d.reflectY?39:35)+18*u(':lake-wave'),cove:(d.reflectY?38:26)+18*u(':lake-cove'),coveAt:.55+.16*u(':cove-at'),coveWidth:.19+.08*u(':cove-width')}};}
function reflection(d){return d.reflectY?'translate(0 430) scale(1 -1)':'';}
export function waypointLake(d,style){
 const settings=lakeSettings(d,style),canonical=lakeGeometry(settings.layout,settings.style);
 if(!d.reflectY)return canonical;
 return {...canonical,outline:canonical.outline.map(p=>({...p,y:430-p.y})),obstacles:canonical.obstacles.map(o=>({...o,y:430-o.y-o.height}))};
}
/** Smoothly merge the tee-side cut into the lake bank instead of intersecting two edges. */
export function waypointBankY(d,style,x){
 const w=d.width,bx=d.bendX??w*.48,cubic=(a,b,c,e,t)=>(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*e;
 let lo=0,hi=1;
 for(let i=0;i<26;i++){const t=(lo+hi)/2;if(cubic(bx,w*.32,w*.20,-30,t)>x)lo=t;else hi=t;}
 const original=cubic(191,183,375,387,(lo+hi)/2);
 const settings=lakeSettings(d,style),bank=shoreY(x,settings.layout,settings.style)-18;
 return (original+bank-Math.hypot(original-bank,24))/2;
}
const bunkerLayouts=new WeakMap();
/** Green and adjacent sand share one surrounding collar; their playing surfaces sit above it. */
export function waypointBunkers(d,style={phase:0}){
 if(bunkerLayouts.has(d))return bunkerLayouts.get(d);
 const down=d.reflectY,w=d.width,top=down?430-d.greenBottom:d.greenTop,bottom=top+184;
 const u=s=>style.seed?appearanceUnit(style.seed,s)-.5:0;
 const bunkers=[
  {x:down?.45:.425,y:down?220:211,rx:w<700?31:41,ry:26,angle:down?7:-10,shape:10},
  {x:(d.greenCentre-4)/w,y:top+5,rx:w<700?30:42,ry:19,angle:down?4:-5,shape:8},
  {x:(d.zoneLeft-8)/w,y:bottom-12,rx:w<700?29:39,ry:17,angle:59,shape:9}
 ];
 for(const [i,b] of bunkers.entries())if(style.seed){b.x+=.016*u(':sand-x'+i);b.y+=12*u(':sand-y'+i);b.rx*=1+.25*u(':sand-size'+i);b.ry*=1+.22*u(':sand-depth'+i);b.angle+=24*u(':sand-angle'+i);b.shape=8+Math.floor(3*appearanceUnit(style.seed,':sand-shape'+i));}
 for(let index=1;index<bunkers.length;index++){
  const b=bunkers[index],angle=b.angle*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
  // Keep banks clear of the putting surface, including their outline and a small turf gap.
  for(let pass=0;pass<48;pass++){
   const overlaps=bunkerPoints(b,2).some(p=>{
    const x=b.x*w+p.x*cos-p.y*sin,canonicalY=b.y+p.x*sin+p.y*cos,point={x,y:down?430-canonicalY:canonicalY};
    if(greenContains(point,d))return true;
    const outline=d.greenOutline??greenPoints(d);
    return outline.some((a,i)=>{const c=outline[(i+1)%outline.length],dx=c.x-a.x,dy=c.y-a.y,t=Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/(dx*dx+dy*dy)));return Math.hypot(point.x-a.x-t*dx,point.y-a.y-t*dy)<1.8;});
   });
   if(!overlaps)break;
   if(index===1)b.y-=.75;else b.x-=.75/w;
  }
 }
 d.sandObstacles=bunkers;bunkerLayouts.set(d,bunkers);return bunkers;
}
export function waypointGreen(d,style){
 const bunkers=waypointBunkers(d,style).slice(1),transform=reflection(d);
 const outer=bunkers.map(b=>`<path d="${bunkerPath(b,10)}" transform="translate(${b.x*d.width} ${b.y}) rotate(${b.angle})"/>`).join('');
 return `<defs><filter id="shared-collar-join" x="-10%" y="-10%" width="120%" height="120%"><feMorphology operator="dilate" radius="2"/><feMorphology operator="erode" radius="2"/></filter></defs><g id="green-fringe" fill="#b8cf94" filter="url(#shared-collar-join)"><path d="${greenPath(d,8)}"/><g transform="${transform}">${outer}</g></g><g class="greenside-sand" transform="${transform}">${courseBunkers(d,{...style,bunkers},{fringe:false})}</g><path id="putting-green" d="${greenPath(d)}" fill="url(#green-mown)" stroke="#70a35d" stroke-width="1.6"/>`;
}
export function waypointLandscape(state,d,style={phase:0}){
 const w=d.width,a=waypointAnchors(d),bx=a.bend.x,transform=reflection(d),pad=d.sceneryPadding??0;
 const down=d.reflectY,top=down?80:70,greenTop=down?430-d.greenBottom:d.greenTop,greenBottom=greenTop+184,front=d.zoneLeft+24;
 const bank=x=>waypointBankY(d,style,x),slope=x=>(bank(x+.15)-bank(x-.15))/.3;
 const points=Array.from({length:33},(_,i)=>({x:bx-(bx+30)*i/32,y:bank(bx-(bx+30)*i/32)}));
 let lower='';for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],step=(b.x-a.x)/3;lower+=` C${a.x+step} ${a.y+step*slope(a.x)} ${b.x-step} ${b.y-step*slope(b.x)} ${b.x} ${b.y}`;}
 // Broad, authored curves with matching tangent handles; no interpolated anchor bumps.
 const frontStart=d.zoneLeft-20,frontNear=greenTop+38,frontFar=greenBottom-38,frontMiddle=(greenTop+greenBottom)/2;
 const outline=`M-30 222 C${w*.18} 222 ${w*.29} ${top} ${bx} ${top} C${bx+w*.10} ${top} ${w*.68} ${frontNear} ${frontStart} ${frontNear} C${d.zoneLeft+10} ${frontNear} ${front} ${frontNear} ${front} ${frontMiddle} C${front} ${frontFar} ${d.zoneLeft+10} ${frontFar} ${frontStart} ${frontFar} C${w*.68} ${frontFar} ${bx+70} ${bank(bx)+70*slope(bx)} ${bx} ${bank(bx)}${lower}${pad?` L${-pad} ${bank(-30)} L${-pad} 222`:""} Z`;
 const sandStyle={...style,bunkers:waypointBunkers(d,style).slice(0,1)};
 const settings=lakeSettings(d,style),lakeD=settings.layout,lakeStyle=settings.style,lake=lakeGeometry(lakeD,lakeStyle);
 const bend=a.bend;
 // The final approach follows the fairway midpoint, then blends into the cup.
 const guide=`M${a.tee.x} ${a.tee.y} C${w*.20} ${a.tee.y} ${w*.29} ${bend.y} ${bend.x} ${bend.y}`+waypointFinalCentre(d).map(c=>' C'+c.slice(1).map(p=>`${p.x} ${p.y}`).join(' ')).join('');
 // A through path follows the outside cut, rather than returning in a hairpin.
 const outerPath=(pad?waypointCartPath(d):d.cartPath??waypointCartPath(d)).path;

 return `<rect x="${-pad}" width="${w+2*pad}" height="430" fill="#c4d3a7"/><defs><mask id="waypoint-dry-rough"><rect x="${-pad}" width="${w+2*pad}" height="430" fill="white"/><path d="${outline}" transform="${transform}" fill="black"/><path d="${lake.path}" transform="${transform}" fill="black" stroke="black" stroke-width="22"/></mask><clipPath id="waypoint-fairway"><path d="${outline}" transform="${transform}"/></clipPath></defs><rect x="${-pad}" width="${w+2*pad}" height="430" fill="url(#fairway-mown)" clip-path="url(#waypoint-fairway)"/><g mask="url(#waypoint-dry-rough)" aria-hidden="true"><path d="${outerPath}" transform="${transform}" fill="none" stroke="#b3bd96" stroke-width="13"/><path d="${outerPath}" transform="${transform}" fill="none" stroke="#ddd8bb" stroke-width="8"/></g><g transform="${transform}"><path d="${lake.path}" fill="#c4d3a7" stroke="#c4d3a7" stroke-width="30"/>${courseLake(lakeD,lakeStyle,lake)}${courseBunkers(d,sandStyle)}</g><path id="dogleg-centreline" d="${guide}" fill="none" stroke="#a1b78e" stroke-width="1.2" stroke-dasharray="3 8"/>`;
}
function waypointZoneGeometry(d) {
 const {bend}=waypointAnchors(d);
 return {cx:bend.x,cy:bend.y,rx:d.width*.065,ry:40};
}
/** A label attached to an exterior lie must also clear the shaded region. */
export function waypointLabelObstacle(d,point) {
 const {cx,cy,rx,ry}=waypointZoneGeometry(d);
 if(Math.hypot((point.x-cx)/rx,(point.y-cy)/ry)<1)return undefined;
 return {x:cx-rx,y:cy-ry,width:2*rx,height:2*ry,rotation:d.style?.rotation??0};
}
export function waypointZone(state,d,occupied=false){
 if(state.stage!==0||occupied)return '';
 const {cx,cy,rx,ry}=waypointZoneGeometry(d);
 return `<g id="waypoint-zone"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#a9c981" fill-opacity=".5" stroke="#77985c" stroke-width="1.5" stroke-dasharray="5 5"/></g>`;
}
export function waypointChipGuide(state,d,range){
 if(state.stage===0||!range)return '';
 const a=waypointAnchors(d),entry=state.history.find(h=>h.waypoint_reached);
 if(!entry)return '';
 const start=waypointPosition(state,entry.word,d),length=Math.hypot(a.flag.x-start.x,a.flag.y-start.y);
 const radius=p=>Math.max(5,length*(1-mapFraction(p,finalLegMapBaseline(state.baseline,state.threshold),state.threshold,.88)));
 const outer=radius(range.first),inner=radius(range.last),steps=12;
 return `<defs><clipPath id="waypoint-chip-front"><rect width="${d.zoneLeft}" height="430"/></clipPath></defs><g clip-path="url(#waypoint-chip-front)"><g id="chip-range-shading" clip-path="url(#waypoint-fairway)" pointer-events="none">${Array.from({length:steps},(_,i)=>{const r=outer+(inner-outer)*(i+.5)/steps;return `<circle cx="${a.flag.x}" cy="${a.flag.y}" r="${r}" fill="none" stroke="#b94b46" stroke-width="${Math.max(.7,Math.abs(outer-inner)/steps+.15)}" opacity="${.06+.72*((i+1)/steps)**1.7}"/>`;}).join('')}</g></g>`;
}
