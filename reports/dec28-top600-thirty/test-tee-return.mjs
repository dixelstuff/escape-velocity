import assert from 'node:assert/strict';
import {Game} from '../../static/engine.mjs';
import {authoringSettings} from '../../scripts/authoring-checks.mjs';
import {researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {pairedBranches,teeReturnChecks} from './context.mjs';
const words=['tee','bend','flag','landing','onward'],key=(a,b)=>[a,b].sort().join('|');
const s={...authoringSettings(researchSettings('tee','bend','flag')),dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:.4,after:0}};
function model(finish){return {words,index:new Map(words.map((w,i)=>[w,i])),hub:()=>0,cosine(a,b){if(a===b)return 1;return ({[key('tee','landing')]:.5,[key('bend','landing')]:.4,[key('flag','landing')]:.05,[key('tee','flag')]:finish?.35:.01})[key(a,b)]??.01;}};}
for(const finish of [false,true]){const e=model(finish),plan={branches:[['landing','','onward'],['landing','','onward']]},context=pairedBranches(e,s,plan),r=teeReturnChecks(e,s,context);assert.equal(r.length,1);assert.deepEqual(r[0].prefix,['landing']);assert.equal(r[0].result.won,finish);assert(context.branches.every(b=>b.actualLanding==='landing'));}
console.log('Original tee follow-up: immediate-finish rejection and passing native controls; one check per distinct actual frozen landing.');
