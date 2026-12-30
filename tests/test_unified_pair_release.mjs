import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {loadResearchModel,researchSettings} from '../scripts/cleverness-research-utils.mjs';
import {unifiedPair,UNIFIED_PAIR_ID,UNIFIED_PAIR_COUNTS} from '../static/unified-pairs.mjs';
import {contactAdjustmentTerms,bindContactModel,newContactRule,SUPPLEMENT_CONTACT_ADJUSTMENT_VERSION} from '../static/contact-adjustments.mjs';
import {arrivalPair,newArrivalRule,LEGACY_ARRIVAL_VERSION,LEGACY_ARRIVAL_DATA_ID,arrivalEvidence} from '../static/arrival-pairs.mjs';
import {Game,restoreGame,createBrowserClient} from '../static/engine.mjs';
import {CombinedClevernessAnalyser,RELEASE} from '../static/combined-cleverness/index.mjs';
import {RELEASE as OLD} from '../static/combined-cleverness/release-v5.mjs';
import {activeClevernessKey,matchesClevernessReport} from '../static/active-cleverness.mjs';
import {scoreCandidate} from '../static/combined-cleverness/candidate.mjs';
if(RELEASE.app_word_removal){await import('../scripts/verify-off-permission-data.mjs');process.exit(0);}
if(RELEASE.outgoing_support_policy){await import('../scripts/verify-stronger-outgoing-release.mjs');process.exit(0);}
if(RELEASE.pair_version==='unified-pairs-v12'){await import('../scripts/verify-nr05-release.mjs');process.exit(0);}
if(RELEASE.pair_version==='unified-pairs-v11'){await import('./test_compound_v3_native.mjs');process.exit(0);}
if(RELEASE.pair_version==='unified-pairs-v10'){await import('./test_pair_cleanup_146.mjs');process.exit(0);}
if(RELEASE.pair_version==='unified-pairs-v9'){await import('./test_external_pair_gameplay_release.mjs');process.exit(0);}
if(RELEASE.pair_version==='unified-pairs-v8'){await import('./test_cc09_11_pair_release.mjs');process.exit(0);}
if(RELEASE.linguistic_policy){await import('./test_joint_pair_data_release.mjs');process.exit(0);}
if(RELEASE.score_version==='combined-swow-monotone-target-norm-v9'){await import('./test_cc_pair_data_release.mjs');process.exit(0);}
if(RELEASE.score_version==='combined-swow-monotone-target-norm-v8'){await import('./test_gp_pair_data_release.mjs');process.exit(0);}
if(RELEASE.pair_release_report){await import('./test_pair_data_release.mjs');process.exit(0);}
const R='reports/graded-pairs-refresh-2026-12-11',read=p=>JSON.parse(fs.readFileSync(p)),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const frozen=read(R+'/freeze.json');for(const[k,v]of Object.entries(frozen.files))assert.equal(sha(R+'/freeze/'+k),v.sha256,'Frozen evidence changed');
const membership=read(R+'/membership.json'),catalogue=read(R+'/catalogue.json'),master=read(R+'/freeze/master.json').rows,locks=read(R+'/freeze/locks.json').pairs;
const {e,config}=loadResearchModel(),index=bindContactModel(e);assert.equal(UNIFIED_PAIR_ID,membership.id);assert.equal(UNIFIED_PAIR_ID,RELEASE.pair_catalogue_id);assert.deepEqual(UNIFIED_PAIR_COUNTS,{basic:membership.basic_pairs,high:membership.high_pairs});
let high=0;for(const[k,grade,flags]of membership.pairs){const[a,b]=k.split('|'),expected={grade,basic:true,high:!!(flags&2)};assert.deepEqual(unifiedPair(a,b,index),expected);assert.deepEqual(unifiedPair(b,a,index),expected);assert.equal(master[k].effective_grade,grade);if(locks[k])assert.equal(grade,locks[k].grade,'User grade must win');
 for(const[x,y]of [[a,b],[b,a]]){const terms=contactAdjustmentTerms(e,x,y,'grass',7,'frequency-phrases-v5');assert.equal(terms.incoming,.13,'Every listed pair receives basic help');assert.equal(terms.contact_floor,expected.high?.18:undefined);assert.equal(arrivalPair(x,y),expected.high?grade:null);const outgoing=contactAdjustmentTerms(e,'grass',x,y,7,'frequency-phrases-v5');assert.ok(Math.abs(outgoing.outgoing-.04*Math.max(0,Math.min(1,(e.cosine('grass',x)-.10)/.15)))<1e-14);}
 if(expected.high){assert.ok([4,5].includes(grade));high++;assert.ok(arrivalEvidence(newArrivalRule(0),0,a,b,.24,.265,'dogleg'));assert.equal(arrivalEvidence(newArrivalRule(0),0,a,b,.24-1e-9,.265,'dogleg'),null);}
}assert.equal(high,UNIFIED_PAIR_COUNTS.high);assert.equal(unifiedPair('unrecognisedword','grass',index),null);assert.deepEqual(unifiedPair('colour','filter',index),unifiedPair('color','filter',index));
assert.equal(contactAdjustmentTerms(e,'data','centre','computer',7,'frequency-phrases-v5').incoming,.13);assert.equal(contactAdjustmentTerms(e,'data','centre','computer',7,SUPPLEMENT_CONTACT_ADJUSTMENT_VERSION).contact_floor,undefined,'Historical role exclusion remains frozen');
// One old route: free restore/invalid input/retry stay historical; committed suffix adopts both new views.
const s=researchSettings('perform','plate','charge'),oldContact={version:'frequency-phrases-v3',after:0},oldArrival={version:LEGACY_ARRIVAL_VERSION,data:LEGACY_ARRIVAL_DATA_ID,allowance:.025,after:0};
const old=new Game(e,s.start,s.target,s.threshold,{...s,contact_adjustment:oldContact,pair_arrival:oldArrival});old.submit('show');const saved=old.state(),copy=JSON.stringify(saved),fetchBefore=globalThis.fetch,cacheBefore=globalThis.caches;
globalThis.caches=undefined;globalThis.fetch=async u=>new Response(fs.readFileSync(new URL(u)));
try{const client=await createBrowserClient({progressive:false});assert.deepEqual((await client.request('restore',{state:saved})).state,saved);await assert.rejects(client.request('submit',{word:'unsupportedwordhere'}));assert.deepEqual(client.restoreRetry(saved).state,saved);const continued=await client.request('submit',{word:'home'});assert.deepEqual(continued.state.history[0],saved.history[0]);assert.deepEqual(continued.state.contact_adjustment,newContactRule(1,oldContact));assert.deepEqual(continued.state.pair_arrival,newArrivalRule(1,oldArrival));assert.deepEqual(restoreGame(e,continued.state).state(),continued.state);const retry=client.retryNow(continued.state,0,2).state;assert.notEqual(retry.contact_adjustment?.version,'frequency-phrases-v5');assert.notEqual(retry.pair_arrival?.version,'graded-recognised-arrival-v3');assert.equal(JSON.stringify(saved),copy);}
finally{globalThis.fetch=fetchBefore;globalThis.caches=cacheBefore;}
// Read every promotion from runtime shards and compare against the same source; no inferred grades/norms.
const analyser=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,fetcher:async u=>new Response(fs.readFileSync(new URL(u)))}),{store,model,expressions}=await analyser.resources();assert.equal(Object.keys(expressions).length,RELEASE.reviewed_pairs);assert.equal(Object.values(expressions).filter(r=>r.weight>0).length,RELEASE.positive_pairs);
for(const[k,r]of Object.entries(catalogue.rows)){assert.deepEqual(expressions[k],{grade:r.grade,weight:r.weight});assert.deepEqual((await store.pairEvidence(...k.split('|'))).promotion,expressions[k]);if(r.blockers.length)assert.equal(r.weight,0);if(locks[k])assert.equal(r.grade,locks[k].grade);}
assert.deepEqual(RELEASE.model,OLD.model);assert.deepEqual(RELEASE.geometry,OLD.geometry);assert.equal(RELEASE.native_version,OLD.native_version);
const baseline=read(R+'/freeze/published-catalogue.json').rows,added={...baseline},removed={...baseline};for(const[k,r]of Object.entries(expressions)){if(!baseline[k]||r.weight>baseline[k].weight)added[k]=r;}
for(const[k,r]of Object.entries(baseline)){if(!expressions[k])delete removed[k];else if(expressions[k].weight<r.weight)removed[k]=expressions[k];}
let replays=0;for(const f of read('tests/reviewed-catalogue-846-fixtures.json').rows){const before=JSON.stringify(f.state),native=await analyser.native.analyse(f.state),calc=x=>scoreCandidate(native,store,{recommended:model},x),b=await calc(baseline),a=await calc(expressions),up=await calc(added),down=await calc(removed);assert.equal(JSON.stringify(f.state),before);assert.equal(a.ceiling,b.ceiling);assert.equal(a.leg_factor,b.leg_factor);assert.equal(a.scores.current,b.scores.current);assert.ok(up.scores.recommended+1e-8>=b.scores.recommended);assert.ok(down.scores.recommended<=b.scores.recommended+1e-8);assert.ok(a.mechanics_preserved);replays++;}
const f=read('tests/combined-cleverness-fixtures.json')[0],report=await analyser.analyse(f.state);assert.ok(matchesClevernessReport(f.state,report));const historical=new CombinedClevernessAnalyser(e,{modelSha:config.vector_sha256,release:OLD,fetcher:async u=>new Response(fs.readFileSync(new URL(u)))}),oldReport=await historical.analyse(f.state);assert.equal(oldReport.scorer_version,OLD.score_version);assert.equal(matchesClevernessReport(f.state,oldReport),false);assert.notEqual(report.key,oldReport.key);assert.equal(report.key,activeClevernessKey(f.state,config.vector_sha256));
fs.writeFileSync(R+'/unified-tests.json',JSON.stringify({basic:membership.basic_pairs,high,reviewed:RELEASE.reviewed_pairs,positive:RELEASE.positive_pairs,replays,all_memberships_symmetric:true,all_runtime_grades_and_weights_verified:true,legacy_suffix_and_invalid_input_verified:true,model_geometry_native_unchanged:true},null,2)+'\n');console.log('Unified pair release contracts passed.');
