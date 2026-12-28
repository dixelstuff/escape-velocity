/** Reproduce the exact authoring endpoint gate with published and candidate data. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {publicCollection,adminCollection} from '../static/public-course.mjs';
import {fullGameLegAccess} from './authoring-checks.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {pairHybridSettings} from '../static/hybrid-arrival-policy.mjs';
import {newContactRule,ACTIVE_OUTGOING_CONTACT_VERSION} from '../static/contact-adjustments.mjs';
import {newArrivalRule} from '../static/arrival-pairs.mjs';
import {V10_UNIFIED_PAIR_ID} from '../static/unified-pairs.mjs';
const id='daily-2032-04-03',h=adminCollection.holes.find(h=>h.id===id),number=adminCollection.holes.indexOf(h)+1,pub=publicCollection.holes.findIndex(h=>h.id===id)+1,{e}=loadResearchModel();
const delta=JSON.parse(fs.readFileSync('reports/compound-v3-app-release-2026-12-28/intake/approved-pair-delta.json'));
const s={...pairHybridSettings(h.settings),dogleg_finish_rule:h.settings.dogleg_finish_rule},before=fullGameLegAccess(e,{...s,contact_adjustment:{version:'frequency-phrases-v17',data:V10_UNIFIED_PAIR_ID,after:0},pair_arrival:{version:'graded-recognised-arrival-v11',data:V10_UNIFIED_PAIR_ID,allowance:.025,after:0}}),after=fullGameLegAccess(e,{...s,contact_adjustment:newContactRule(0,null,ACTIVE_OUTGOING_CONTACT_VERSION),pair_arrival:newArrivalRule(0)});
assert.equal(before.legs[1].direct,false);assert.equal(after.legs[1].direct,true);assert.equal(delta.numerical_updates['wind|wood'].grade,5);
const out={hole:id,number,publicNumber:pub,words:[h.settings.start,h.settings.waypoint.word,h.settings.target],grade:delta.numerical_updates['wind|wood'],baseline:before,candidate:after,currentRules:ACTIVE_OUTGOING_CONTACT_VERSION,rawCosine:e.cosine('wind','wood')};fs.writeFileSync('reports/compound-v3-app-release-2026-12-28/hole-conflict.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({hole:id,number,publicNumber:pub,words:out.words,grade:out.grade.grade,rawCosine:out.rawCosine,before:before.legs.map(x=>({start:x.start,target:x.target,direct:x.direct,event:x.event})),after:after.legs.map(x=>({start:x.start,target:x.target,direct:x.direct,event:x.event}))},null,2));
