/** Versioned, hole-bound permission to withhold only an automatic finish. */
import {sha256} from './dogleg-placement.mjs?v=dogleg-placement-dec26-v1';
import {spellingIdentity} from './spelling-equivalence.mjs?v=wg19-combined-v13';
export const FLAG_HOLD_VERSION='very-poor-flag-finish-v1',FLAG_HOLD_WIDTHS=3,FLAG_RECOVERY_CONTACT=.10;
const valid=new WeakSet(),unsigned=r=>JSON.stringify([r.version,r.hole_id,r.tee,r.dogleg,r.flag,r.threshold,r.ball_widths,r.minimum_contact,r.words]);
export function flagHoldSettings(value){
 if(value==null)return null;if(valid.has(value))return value;const r=structuredClone(value);
 if(r.version!==FLAG_HOLD_VERSION||!Number.isInteger(r.after)||r.after<0||r.ball_widths!==FLAG_HOLD_WIDTHS||r.minimum_contact!==FLAG_RECOVERY_CONTACT||!Number.isFinite(r.threshold)||r.threshold<.1||r.threshold>.9||typeof r.hole_id!=='string'||!r.hole_id||!Array.isArray(r.words)||r.words.some(w=>typeof w!=='string'||!/^[a-z]+$/.test(w)||spellingIdentity(w)!==w)||JSON.stringify(r.words)!==JSON.stringify([...new Set(r.words)].sort())||r.data!==sha256(unsigned(r)))throw Error('Invalid flag-finish rule/data.');
 for(const k of ['tee','dogleg','flag'])if(typeof r[k]!=='string'||!/^[a-z]+$/.test(r[k]))throw Error('Invalid flag-finish endpoints.');Object.freeze(r.words);Object.freeze(r);valid.add(r);return r;
}
export function newFlagHold({hole_id,start,dogleg,flag,threshold,words},after=0){const r={version:FLAG_HOLD_VERSION,hole_id,tee:start,dogleg,flag,threshold,ball_widths:FLAG_HOLD_WIDTHS,minimum_contact:FLAG_RECOVERY_CONTACT,words:[...new Set(words.map(spellingIdentity))].sort(),after};r.data=sha256(unsigned(r));return flagHoldSettings(r);}
export const flagListed=(game,word,through=game.history.length)=>!!game.flag_finish_hold&&through>=game.flag_finish_hold.after&&game.flag_finish_hold.words.includes(spellingIdentity(word));
export function flagMarker(game,phase){return {version:FLAG_HOLD_VERSION,data:game.flag_finish_hold.data,flag:game.flag_finish_hold.flag,ball_widths:FLAG_HOLD_WIDTHS,phase};}
export function flagFinishDenied(game,word){
 if(!game.flag_finish_hold||game.stage!==1)return false;
 const h=game.history.findLast(h=>h.success),isCurrent=h&&(game.sameWord(word,game.current)||game.sameWord(word,h.scoring_word??h.word));
 return flagListed(game,isCurrent?h.word:word,isCurrent?h.attempt-1:game.history.length);
}
export function recoverFlagFollowup(game,word,event){
 const r=game.flag_finish_hold,origin=game.history.findLast(h=>h.success);
 if(!r||game.stage!==1||game.history.length<r.after||event.success||flagListed(game,word)||origin?.flag_finish_held?.data!==r.data||!game.sameWord(origin.word,game.current))return event;
 if(!game.nativeFinishesFrom(event.scoring_word??word,event.destination,false))return event;
 const raw=game.e.cosine(game.current,word);if(raw+1e-7<r.minimum_contact)return event;
 return {...event,required:event.connected?event.required:Math.min(event.required,r.minimum_contact),connected:true,safe:true,success:true,won:true,outcome:'green',flag_finish_recovery:{version:FLAG_HOLD_VERSION,data:r.data,raw_contact:raw,native_connected:event.connected,native_safe:event.safe,native_required:event.required,origin_attempt:origin.attempt}};
}
export function applyFlagHold(game,word,event){
 if(game.stage!==1||!flagListed(game,word))return event;
 if(event.success&&event.won)return {...event,won:false,outcome:event.backtrack?'backtrack':event.forward?'landed':'recovery',flag_finish_held:flagMarker(game,'second-leg')};
 if(!event.success&&game.nativeFinishesFrom(event.scoring_word??word,event.destination,false))return {...event,flag_finish_aim:flagMarker(game,'second-leg')};
 return event;
}
