import {sha256} from './dogleg-placement.mjs?v=dogleg-placement-dec26-v1';
export const FOLLOWUP_VERSION='capped-lie-dogleg-recovery-v1';
const validated=new WeakSet();
const canonical=r=>JSON.stringify([r.version,r.hole_id,r.placement_data,r.mode,r.minimum]);
export function followupSettings(value){
 if(value==null)return null;
 if(validated.has(value))return value;
 const r=structuredClone(value);
 if(r.version!==FOLLOWUP_VERSION||typeof r.hole_id!=='string'||!r.hole_id||typeof r.placement_data!=='string'||!['raw-floor','native-contact'].includes(r.mode)||!Number.isInteger(r.after)||r.after<0||!(r.mode==='native-contact'?r.minimum===null:Number.isFinite(r.minimum)&&r.minimum>0&&r.minimum<=1)||r.data!==sha256(canonical(r)))throw Error('Invalid dogleg follow-up rule.');
 Object.freeze(r);validated.add(r);return r;
}
export function newFollowup(placement,{mode='raw-floor',minimum=.10,after=0}={}){
 const r={version:FOLLOWUP_VERSION,hole_id:placement.hole_id,placement_data:placement.data,mode,minimum:mode==='native-contact'?null:minimum,after};
 r.data=sha256(canonical(r));return followupSettings(r);
}
export function recoverDoglegFollowup(game,word,event){
 const r=game.dogleg_followup,through=game.history.length;
 if(!r||event.success||game.stage!==0||through<r.after||!game.dogleg_placement||through<game.dogleg_placement.after)return event;
 const origin=game.history.findLast(h=>h.success);
 if(!origin?.dogleg_placement||origin.dogleg_placement.data!==r.placement_data||!game.sameWord(origin.word,game.current))return event;
 if(!game.nativeDoglegAimInside(word,event.destination,through))return event;
 // The global effective-contact floor is not evidence of an actual connection.
 // Raw-floor variants require the entered current/next-word cosine itself.
 const raw=game.e.cosine(game.current,word);
 if(r.mode==='native-contact'?!event.connected:raw+1e-7<r.minimum)return event;
 const required=r.mode==='raw-floor'?Math.min(event.required,r.minimum):event.required;
 return {...event,required,connected:true,safe:true,success:true,won:false,
  outcome:event.backtrack?'backtrack':event.forward?'landed':'recovery',
  dogleg_followup:{version:r.version,data:r.data,placement_data:r.placement_data,mode:r.mode,minimum:r.minimum,raw_contact:raw,
   native_success:event.success,native_connected:event.connected,native_safe:event.safe,native_required:event.required,
   origin_attempt:origin.attempt,origin_destination:origin.destination}};
}
