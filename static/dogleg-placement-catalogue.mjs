/** Attach approved hole-specific mechanics only to explicit fresh browser exploration. */
import {DOGLEG_PLACEMENT_DATA} from './dogleg-placement-data.mjs?v=dogleg-placement-dec26-v1';
import {newDoglegPlacement} from './dogleg-placement.mjs?v=dogleg-placement-dec26-v1';
import {newFollowup} from './dogleg-followup.mjs?v=dogleg-placement-dec26-v1';
import {doglegEntryEligible} from './dogleg-entry.mjs?v=combined-dec23-v1';
const rows=new Map(DOGLEG_PLACEMENT_DATA.holes.map(([id,start,dogleg,flag,threshold,words])=>[id,{start,dogleg,flag,threshold,words}])),cache=new Map();
export const DOGLEG_PLACEMENT_LIST_ID=DOGLEG_PLACEMENT_DATA.id;
export function currentDoglegRules(settings,after=0,modelSha=null){
 if(!doglegEntryEligible({...settings,rules:settings.rules??'golf-distance-v3'})||settings.word_model&&settings.word_model!=='current')return null;
 if(modelSha&&modelSha!==DOGLEG_PLACEMENT_DATA.model_sha256)throw Error('Dogleg placement data does not match the word model.');
 const id=settings.hole_id??settings.challenge?.id,row=rows.get(id);
 if(!row||!row.words.length)return null;
 if(settings.start!==row.start||(settings.final_target??settings.target)!==row.flag||settings.waypoint?.word!==row.dogleg||(settings.waypoint.threshold??.265)!==row.threshold)return null;
 if(!Number.isInteger(after)||after<0)throw Error('Invalid dogleg placement activation.');
 const key=id+'|'+after;
 if(!cache.has(key)){
  const placement=newDoglegPlacement({hole_id:id,start:row.start,dogleg:row.dogleg,flag:row.flag,threshold:row.threshold,words:row.words},after);
  cache.set(key,{hole_id:id,dogleg_placement:placement,dogleg_followup:newFollowup(placement,{minimum:.10,after})});
 }
 return cache.get(key);
}
