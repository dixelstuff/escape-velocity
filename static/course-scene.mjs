import {mapLayout,par3CentreTrace} from './map.mjs?v=wg20-desktop-course-v1';
import {courseStyle,pinPlacement,greenPath,lakeGeometry} from './course-appearance.mjs?v=wg19-combined-v13';
import {waypointLayout,waypointLake,waypointLandscape,waypointGreen} from './waypoint-map.mjs?v=dogleg-placement-dec26-v1';
import {courseArtDefs,courseSurrounds,courseBunkers,courseLake,approachLandscape,par3PathArt,courseTrees} from './course-art.mjs?v=wg19-combined-v13';

export const COURSE_HEIGHT=430;
let lastLayout;
export function courseDimensions(state,seed,narrow,extendScenery){
 const turn=state?.waypoint?(state.waypoint.turn??'up'):null;
 // Standard doglegs share the same course proportions at both screen widths.
 const compact=narrow||(extendScenery&&turn!==null);
 if(lastLayout&&lastLayout.seed===seed&&lastLayout.compact===compact&&lastLayout.extendScenery===extendScenery&&lastLayout.turn===turn)return lastLayout.dimensions;
 const style=courseStyle(seed),placement=pinPlacement(seed);
 const base=mapLayout(compact,{...placement,...(!state?.waypoint?{greenHeight:222,par3:true}:{}),
  teeY:state?.waypoint?style.teeY:style.par3TeeY,greenCentreY:style.greenCentreY});
 const dimensions={...(state?.waypoint?waypointLayout(base,state,placement,style):base),style,
  sceneryPadding:extendScenery?base.width:0};
 lastLayout={seed,compact,extendScenery,turn,dimensions};
 return dimensions;
}

const scenes=new WeakMap();
export function courseScene(state,d){
 if(scenes.has(d))return scenes.get(d);
 const scale=d.artScale??1,teeOffset=state.waypoint?44:d.par3?64:78;
 const lake=state.waypoint?waypointLake(d,d.style):lakeGeometry(d,d.style);
 const landscape=`<defs><radialGradient id="ball-shade" cx="30%" cy="25%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#f4f5ed"/><stop offset="1" stop-color="#cbd6bd"/></radialGradient><pattern id="fairway-mown" width="${100*scale}" height="${COURSE_HEIGHT}" patternUnits="userSpaceOnUse"><rect width="${100*scale}" height="${COURSE_HEIGHT}" fill="#d8e7c4"/><rect width="${50*scale}" height="${COURSE_HEIGHT}" fill="#e1edcf"/></pattern><pattern id="green-mown" width="${22*scale}" height="${22*scale}" patternUnits="userSpaceOnUse"><rect width="${22*scale}" height="${22*scale}" fill="#95c87b"/><rect width="${11*scale}" height="${22*scale}" fill="#a5d18d"/></pattern>${courseArtDefs}</defs><g class="course-scenery">${state.waypoint?waypointLandscape(state,d,d.style):courseSurrounds(d,d.style,lake)}</g>`;
 const green=`<g class="course-scenery">${state.waypoint?waypointGreen(d,d.style):`${courseBunkers(d,d.style)}<path id="green-fringe" d="${greenPath(d,7)}" fill="#b8cf94"/><path id="putting-green" d="${greenPath(d)}" fill="url(#green-mown)" stroke="#70a35d" stroke-width="2"/>`}${state.waypoint?'':`<path d="${par3CentreTrace(d)}" stroke="#a7bb9b" fill="none" stroke-dasharray="3 8"/>`}${state.waypoint?'':courseLake(d,d.style,lake)+approachLandscape(d,d.style)}${d.par3?par3PathArt(d,d.style):''}${courseTrees(d,d.style,lake)}</g>`;
 const worldTransform=`rotate(${state.waypoint?d.style.rotation??0:0} ${d.width/2} 215)`;
 const teeMarkers=[-teeOffset,teeOffset].map(offset=>`<g class="tee-marker" aria-label="Tee marker"><ellipse cx="${d.left}" cy="${d.teeY+offset+5*scale}" rx="${6*scale}" ry="${2*scale}" fill="#a9bf8d" opacity=".18"/><circle cx="${d.left}" cy="${d.teeY+offset}" r="${4.5*scale}" fill="#b8cf94" stroke="#aec58f" stroke-width="1.2"/></g>`).join('');
 const scene={lake,landscape,green,worldTransform,teeMarkers,teeOffset};
 scenes.set(d,scene);
 return scene;
}

export function courseBall(r,scale,hidden=false){
 return `<g id="golf-ball" transform="translate(${r.x},${r.y})" aria-label="Your golf ball" opacity="${hidden?0:1}" aria-hidden="${hidden}"><g id="ball-size" transform="scale(${scale})"><ellipse id="ball-shadow" cy="18" rx="17" ry="4" fill="#45663e" opacity=".2"/><g id="ball-body"><circle r="16" fill="url(#ball-shade)" stroke="#728363" stroke-width="1"/><g id="ball-dimples">${[[-4,-5],[3,-6],[-7,1],[0,0],[6,1],[-3,6],[4,6]].map(([cx,cy])=>`<circle cx="${cx}" cy="${cy}" r="1.2" fill="#d4ddc8"/>`).join('')}</g></g></g></g>`;
}
