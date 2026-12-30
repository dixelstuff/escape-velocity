import{FLAG_FINISH_DATA as DATA}from'./flag-finish-data.mjs?v=dec30-top400-thirty-v1';import{newFlagHold}from'./flag-finish-hold.mjs?v=compound-v3-dec28-v1';import{spellingIdentity}from'./spelling-equivalence.mjs?v=compound-v3-dec28-v1';import{doglegEntryEligible}from'./dogleg-entry.mjs?v=off-removed-dec29-v1';
const rows=new Map(DATA.holes.map(([id,start,dogleg,flag,threshold])=>[id,{start,dogleg,flag,threshold}])),targets=new Map(DATA.targets),cache=new Map();export const FLAG_FINISH_LIST_ID=DATA.id;
export function currentFlagRule(settings,after=0,modelSha=null){
 if(!doglegEntryEligible({...settings,rules:settings.rules??'golf-distance-v3'})||settings.word_model&&settings.word_model!=='current')return null;
 const id=settings.hole_id??settings.challenge?.id,row=rows.get(id);if(!row||settings.start!==row.start||settings.waypoint.word!==row.dogleg||(settings.final_target??settings.target)!==row.flag||(settings.final_threshold??settings.threshold)!==row.threshold)return null;
 if(modelSha&&modelSha!==DATA.model_sha256)throw Error('Flag-finish data does not match the word model.');const key=id+'|'+after;if(!cache.has(key))cache.set(key,newFlagHold({hole_id:id,...row,words:targets.get(spellingIdentity(row.flag))??[]},after));return cache.get(key);
}
