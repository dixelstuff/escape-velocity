import assert from 'node:assert/strict';
import {Game} from '../static/engine.mjs';
import {authoringSettings,boundedOpeningChecks,authoringBinding,receiptIsCurrent,AUTHORING_VERSION,WATCH_WORDS} from '../scripts/authoring-checks.mjs';
import {researchSettings,loadResearchModel} from '../scripts/cleverness-research-utils.mjs';
import {newContactRule,ACTIVE_OUTGOING_CONTACT_VERSION} from '../static/contact-adjustments.mjs';
import {newDoglegEntry} from '../static/dogleg-entry.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
const words=['tee','bend','flag','water','alpha','beta','gamma','delta','epsilon','zeta'],ideas=words.slice(4),key=(a,b)=>[a,b].sort().join('|');
function model(finish=false){return {words,index:new Map(words.map((w,i)=>[w,i])),hub:()=>0,cosine(a,b){if(a===b)return 1;const m={};for(const w of ideas){m[key('tee',w)]=.5;m[key('bend',w)]=.16;}m[key('tee','water')]=.5;m[key('bend','water')]=.35;m[key('flag','water')]=.05;m[key('bend','flag')]=finish?.4:.01;return m[key(a,b)]??.01;}};}
const s={...authoringSettings(researchSettings('tee','bend','flag')),dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4,after:0}};
assert.equal(AUTHORING_VERSION,'full-game-authoring-v7-water-watch');assert.equal(WATCH_WORDS.filter(w=>w==='water').length,1);
for(const finish of [false,true]){
 const e=model(finish),g=new Game(e,s.start,s.target,s.threshold,s);assert(g.submit('water').waypoint_reached);assert(!g.won);g.submit('bend');assert.equal(g.won,finish);
 const r=boundedOpeningChecks(e,s,ideas,{colourChecks:false});assert.equal(r.watchShots.find(r=>r.word==='water').event.waypoint_reached,true);assert.equal(r.allowed,!finish);assert.equal(r.followups.find(r=>r.word==='water').won,finish);
}
const old=boundedOpeningChecks(model(true),s,ideas,{colourChecks:false,directionChecks:false});assert(!old.watchShots.some(r=>r.word==='water'));assert(old.allowed);
const original=Game.prototype.submit,calls=[];Game.prototype.submit=function(w){calls.push([this.current,w]);return original.call(this,w);};let duplicate;
try{duplicate=boundedOpeningChecks(model(),s,['water',...ideas.slice(0,5)],{colourChecks:false});}finally{Game.prototype.submit=original;}
assert.equal(calls.filter(([from,w])=>from==='tee'&&w==='water').length,1);assert.deepEqual(duplicate.shots[0],duplicate.watchShots.find(r=>r.word==='water'));
// The owner's PORT–TAP–RING case: WATER is exposed by the fixed watch,
// while its onward interest still requires editorial judgment.
const {e}=loadResearchModel(),hole=dailyManifest.holes.find(h=>h.id==='daily-2032-10-12');assert(hole);
const live={...authoringSettings(hole.settings),dogleg_finish_rule:hole.settings.dogleg_finish_rule,contact_adjustment:newContactRule(0,null,ACTIVE_OUTGOING_CONTACT_VERSION),dogleg_entry:newDoglegEntry(0)};
const oracle=new Game(e,live.start,live.target,live.threshold,live);assert(oracle.submit('water').waypoint_reached);
const actual=boundedOpeningChecks(e,live,['wine','ship','harbour','computer','call','connection']);assert(actual.watchShots.find(r=>r.word==='water').event.waypoint_reached);
const binding=authoringBinding(s,ideas);assert(!receiptIsCurrent({version:'full-game-authoring-v6-time-watch'},binding));
console.log('WATER watch passed: independent native arrival/finish rejection and passing control, deduplicated tee shot, preserved legacy scope, current PORT–TAP–RING coverage and prior-receipt invalidation.');
