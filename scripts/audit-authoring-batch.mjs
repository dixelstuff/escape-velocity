/** Read-only bounded recheck of the diagnosed historical batch; no generation. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {authoringSettings,fullGameLegAccess,boundedOpeningChecks} from './authoring-checks.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
const dir='reports/december-six-thirty/',read=f=>JSON.parse(fs.readFileSync(dir+f)),{e}=loadResearchModel(),ideas=read('tee-ideas.json');
const rows=read('validation.json').holes.map(h=>{
 const s=authoringSettings(h.settings);s.dogleg_finish_rule=h.settings.dogleg_finish_rule;
 const access=fullGameLegAccess(e,s),opening=boundedOpeningChecks(e,s,ideas[s.start]);
 return {id:h.id,number:dailyManifest.holes.findIndex(x=>x.id===h.id)+1,words:[s.start,s.waypoint.word,s.target],savedRule:s.dogleg_finish_rule,access,opening,needsReview:!access.allowed||!opening.allowed};
});
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
console.log(JSON.stringify({scope:'Only the 30 existing diagnosed batch definitions, current saved-rule context with retained assigned thresholds, fixed original six ideas plus fourteen watch words, and one literal-dogleg follow-up per actual arrival. No routes searched, certificates rewritten or holes changed. This is a review list, not new-authoring certification.',bindings:Object.fromEntries(['static/engine.mjs','static/public-manifest.mjs','static/daily-manifest.mjs','static/hybrid-arrival-catalogue.mjs','scripts/authoring-checks.mjs',dir+'tee-ideas.json',dir+'validation.json'].map(p=>[p,sha(p)])),checked:rows.length,needsReview:rows.filter(r=>r.needsReview).map(r=>({id:r.id,number:r.number,words:r.words,reasons:[...(!r.access.allowed?[r.access.message]:[]),...r.opening.reasons]})),rows},null,2));
