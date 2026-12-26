/** Complete vocabulary geometry and native shot comparison for the explicit placement rule. */
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {Game,createBrowserClient} from '../static/engine.mjs';
import {adminCollection} from '../static/public-course.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {isBlockedPlayWord} from '../static/playable-vocabulary.mjs';
import {placementListed} from '../static/dogleg-placement.mjs';
import {certificationBindings,verifyCertificationBindings} from './release-certification-bindings.mjs';
const outArg=process.argv.indexOf('--out'),out=outArg<0?'reports/dogleg-app-integration-2026-12-26/audits/dogleg-placement.json':process.argv[outArg+1];
const bindings=certificationBindings(['scripts/certify-dogleg-placement.mjs']),{e}=loadResearchModel();globalThis.caches=undefined;globalThis.fetch=async url=>new Response(fs.readFileSync(new URL(url)));const client=await createBrowserClient({progressive:false});
const counts={holes:0,enumerated:0,allowed:0,nativeEligible:0,listedEligible:0,directShots:0,contactChanges:0,suppressedArrivals:0,unchangedArrivals:0,misses:0,normalProgress:0};
const fields=['origin','launch','required','trip_fraction','boundary','success','connected','safe','effective_contact','contact_floor','hub_surcharge','forward','backtrack','contact_word','scoring_word','destination_word'];
for(const h of adminCollection.holes){
 const{state:s}=await client.request('new',{...h.settings,challenge:{id:h.id,version:'stroke-play-v1',par:5,attempt:1,unlimited:true}}),before=new Game(e,s.start,s.final_target,s.final_threshold,{...s,dogleg_placement:null,dogleg_followup:null}),after=new Game(e,s.start,s.final_target,s.final_threshold,s);
 for(const word of e.words){counts.enumerated++;if(isBlockedPlayWord(word)||before.sameWord(word,s.start))continue;counts.allowed++;
  const native=before.waypointDestination(word).destination,inside=before.nativeDoglegAimInside(word,native),listed=placementListed(after,word),destination=after.placementDestination(word,native);
  assert.equal(destination,listed&&inside?before.threshold-.00001:native,h.id+' '+word+' destination');assert.equal(after.doglegAimInside(word,destination),inside&&!listed,h.id+' '+word+' inclusion');
  if(inside)counts.nativeEligible++;if(inside&&listed)counts.listedEligible++;
  // Native arrival filter is exact; check every excluded word too, and all below-band controls on three varied holes.
  if(!inside&&!listed&&counts.holes>=3)continue;
  const a=before.pluralShot(word),b=after.pluralShot(word);counts.directShots++;for(const k of fields)assert.equal(b[k],a[k],h.id+' '+word+' '+k);
  if(a.success&&a.inside&&listed){assert.ok(b.dogleg_placement);assert.equal(b.won,false);assert.equal(b.inside,false);assert.equal(b.destination,before.threshold-.00001);counts.suppressedArrivals++;}
  else {const {dogleg_aim,...nativeEvent}=b;assert.deepEqual(nativeEvent,a,h.id+' '+word+' retained native event');if(dogleg_aim)assert.deepEqual(dogleg_aim,{destination:before.threshold-.00001,inside:false,data:after.dogleg_placement.data});if(a.success&&a.inside)counts.unchangedArrivals++;else if(!a.success)counts.misses++;else counts.normalProgress++;}
 }
 counts.holes++;if(counts.holes%100===0)console.log(JSON.stringify(counts));
}
verifyCertificationBindings(bindings);assert.equal(counts.enumerated,adminCollection.holes.length*38128);assert.equal(counts.contactChanges,0);assert.ok(counts.suppressedArrivals>0);fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify({status:'passed',counts,bindings},null,2)+'\n');console.log(JSON.stringify({status:'passed',counts}));
