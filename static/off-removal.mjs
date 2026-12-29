/** Owner-directed global removal. There is no saved-game exception for OFF. */
export const OFF_REMOVAL_VERSION='off-removed-v1';
export const isRemovedWord=word=>String(word??'').trim().toLowerCase()==='off';
export const isRemovedPair=(a,b)=>isRemovedWord(a)||isRemovedWord(b);
const list=x=>Array.isArray(x)?x:[];
export function hasRemovedWord(state){
 if(!state||typeof state!=='object')return false;
 if([state.start,state.current,state.target,state.final_target,state.tee,state.flag,state.waypoint?.word??state.waypoint].some(isRemovedWord))return true;
 return list(state.route).some(isRemovedWord)||list(state.history).some(e=>isRemovedWord(e.word)||isRemovedWord(e.origin))||list(state.automatic_shots).some(e=>isRemovedWord(e.word)||isRemovedWord(e.origin));
}
export function removeOffDaily(data){
 let changed=false;if(!data?.holes)return false;
 for(const [id,h]of Object.entries(data.holes)){
  if([h.tee,h.waypoint,h.flag].some(isRemovedWord)){delete data.holes[id];changed=true;continue;}
  for(const field of ['bestStrokes','bestCleverness','pendingCleverness'])if(h[field]&&(hasRemovedWord(h[field].state)||(h[field].route??[]).some(isRemovedWord))){delete h[field];changed=true;}
 }
 if(data.customHoles){const keep=data.customHoles.filter(h=>!hasRemovedWord(h.settings??h));if(keep.length!==data.customHoles.length){data.customHoles=keep;changed=true;}}
 return changed;
}
export function removeOffFlight(data){
 if(!data?.journeys)return false;const old=data.journeys.length;data.journeys=data.journeys.filter(j=>!hasRemovedWord(j.state));if(old===data.journeys.length)return false;if(!data.journeys.some(j=>j.id===data.activeId))data.activeId=null;return true;
}
