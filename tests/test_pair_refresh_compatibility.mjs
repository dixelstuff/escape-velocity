/** Every old permission remains replayable; current views bind the same effective grades. */
import fs from 'node:fs';import assert from 'node:assert/strict';
import {loadResearchModel,researchSettings} from '../scripts/cleverness-research-utils.mjs';
import {unifiedPair as pairLookup,PREVIOUS_UNIFIED_PAIR_ID,V2_UNIFIED_PAIR_ID as UNIFIED_PAIR_ID} from '../static/unified-pairs.mjs';
import {contactAdjustmentTerms,bindContactModel,newContactRule,contactAdjustmentSettings} from '../static/contact-adjustments.mjs';
import {arrivalPair as arrivalLookup,newArrivalRule,arrivalSettings,PREVIOUS_ARRIVAL_VERSION,PREVIOUS_ARRIVAL_DATA_ID} from '../static/arrival-pairs.mjs';
import {doglegEntryGrade as entryLookup,DOGLEG_ENTRY_PENALTY_WORDS} from '../static/dogleg-entry.mjs';
import {Game,restoreGame,createBrowserClient} from '../static/engine.mjs';
import {RELEASE} from '../static/combined-cleverness/release-v6.mjs';
import {RELEASE as OLD} from '../static/combined-cleverness/release-v5.mjs';
const read=p=>JSON.parse(fs.readFileSync(p)),R='reports/graded-pairs-refresh-2026-12-11',prior=read('reports/unified-pairs-release-2026-12-09/membership.json'),current=read(R+'/catalogue.json'),removed=read(R+'/freeze/membership-exclusions.json').pairs,{e}=loadResearchModel(),index=bindContactModel(e);
assert.notEqual(UNIFIED_PAIR_ID,PREVIOUS_UNIFIED_PAIR_ID);assert.equal(OLD.pair_catalogue_id,PREVIOUS_UNIFIED_PAIR_ID);assert.equal(RELEASE.score_version,'combined-swow-monotone-target-norm-v6');
let checks=0;for(const[k,grade,flags]of prior.pairs){const[a,b]=k.split('|');for(const[x,y]of [[a,b],[b,a]]){if([x,y].includes('off')){assert.equal(unifiedPair(x,y,index,'unified-pairs-v1'),null);assert.equal(arrivalPair(x,y,'graded-recognised-arrival-v2'),null);continue;}
 assert.deepEqual(unifiedPair(x,y,index,'unified-pairs-v1'),{grade,basic:true,high:!!(flags&2)});
 const terms=contactAdjustmentTerms(e,x,y,'grass',7,'frequency-phrases-v4');assert.equal(terms.incoming,.13);assert.equal(terms.contact_floor,flags&2?.18:undefined);assert.equal(arrivalPair(x,y,'graded-recognised-arrival-v2'),flags&2?grade:null);checks++;
}}
for(const k of Object.keys(removed)){assert.equal(unifiedPair(...k.split('|'),index),null);assert.equal(arrivalPair(...k.split('|')),null);assert.equal(doglegEntryGrade(...k.split('|')),null);}
for(const[k,r]of Object.entries(current.rows).filter(([k])=>!k.split('|').includes('off')))assert.equal(doglegEntryGrade(...k.split('|')),[2,3,4,5].includes(r.grade)&&!r.blockers.length?r.grade:null);
assert.equal(DOGLEG_ENTRY_PENALTY_WORDS.length,66);assert(!DOGLEG_ENTRY_PENALTY_WORDS.includes('form'));assert(!DOGLEG_ENTRY_PENALTY_WORDS.includes('taken'));
const oldContact={version:'frequency-phrases-v4',data:PREVIOUS_UNIFIED_PAIR_ID,after:0},oldArrival={version:PREVIOUS_ARRIVAL_VERSION,data:PREVIOUS_ARRIVAL_DATA_ID,allowance:.025,after:0};
assert.deepEqual(contactAdjustmentSettings(oldContact),oldContact);assert.deepEqual(arrivalSettings(oldArrival),oldArrival);
assert.throws(()=>contactAdjustmentSettings({...oldContact,data:UNIFIED_PAIR_ID}));assert.throws(()=>arrivalSettings({...oldArrival,data:UNIFIED_PAIR_ID}));
const s={...researchSettings('perform','plate','charge'),contact_adjustment:oldContact,pair_arrival:oldArrival},g=new Game(e,s.start,s.target,s.threshold,s);g.submit('show');const saved=g.state(),before=JSON.stringify(saved);assert.deepEqual(restoreGame(e,saved).state(),saved);
const fetchBefore=globalThis.fetch,cacheBefore=globalThis.caches;globalThis.caches=undefined;globalThis.fetch=async u=>new Response(fs.readFileSync(new URL(u)));
try{const client=await createBrowserClient({progressive:false});assert.deepEqual((await client.request('restore',{state:saved})).state,saved);await assert.rejects(client.request('submit',{word:'notarealwordinthemodel'}));assert.deepEqual(client.restoreRetry(saved).state,saved);const continued=await client.request('submit',{word:'home'});assert.deepEqual(continued.state.history[0],saved.history[0]);assert.deepEqual(continued.state.contact_adjustment,newContactRule(1,oldContact));assert.deepEqual(continued.state.pair_arrival,newArrivalRule(1,oldArrival));assert.deepEqual(restoreGame(e,continued.state).state(),continued.state);assert.equal(JSON.stringify(saved),before);}
finally{globalThis.fetch=fetchBefore;globalThis.caches=cacheBefore;}
fs.writeFileSync(R+'/compatibility-tests.json',JSON.stringify({oldPermissionRoleChecks:checks,allOldMembershipsAndGradesFrozen:true,allEntryRescuesMatchSharedGrades:true,allMembershipExclusionsApplied:true,oldSavedRulesAndSuffixAdoption:true,penaltyWords:66},null,2)+'\n');
console.log('Pair refresh compatibility passed: complete old permissions, exact new grades/exclusions/entry rescues, old saved replay and commit-only adoption.');

// Frozen v6 data assertions remain separate from the current release.
function unifiedPair(a,b,index,version='unified-pairs-v2'){return pairLookup(a,b,index,version);}
function arrivalPair(a,b,version='graded-recognised-arrival-v3'){return arrivalLookup(a,b,version);}
function doglegEntryGrade(a,b){return entryLookup(a,b,'setup-earned-entry-v1');}
