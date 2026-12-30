import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {Game} from '/private/tmp/wg-off-completely-removed-20261229/static/engine.mjs';
import {loadResearchModel,researchSettings} from '/private/tmp/wg-off-completely-removed-20261229/scripts/cleverness-research-utils.mjs';
import {authoringSettings} from '/private/tmp/wg-off-completely-removed-20261229/scripts/authoring-checks.mjs';
import {isBlockedPlayWord} from '/private/tmp/wg-off-completely-removed-20261229/static/playable-vocabulary.mjs';
import {spellingIdentity} from '/private/tmp/wg-off-completely-removed-20261229/static/spelling-equivalence.mjs';
import {dailyManifest} from '/private/tmp/wg-off-completely-removed-20261229/static/daily-manifest.mjs';
const R='/Users/andrew/Documents/Codex/escape velocity/reports/pool-refresh-2026-12-30',input=process.argv[2]??'frozen-word-review.json',output=process.argv[3]??'word-only-results.json',bytes=fs.readFileSync(R+'/'+input),frame=JSON.parse(bytes),{e,config}=loadResearchModel();
const generic=[...new Set(Object.values(frame.genericGroups).flat())],rows=[];
for(const item of frame.candidates){
 const settings={...authoringSettings(researchSettings('signal',item.word,'garden')),dogleg_finish_rule:{version:'hybrid-arrival-v2',threshold:0.4,after:0}},game=new Game(e,settings.start,settings.target,settings.threshold,settings);
 const near=new Game(e,settings.start,settings.target,settings.threshold,{...settings,waypoint:{...settings.waypoint,threshold:0.25}});
 const check=word=>{if(!e.index.has(word)||isBlockedPlayWord(word))return{word,result:'unsupported'};const destination=game.waypointDestination(word).destination;return{word,destination,result:game.nativeDoglegAimInside(word,destination,0)?'inside':near.nativeDoglegAimInside(word,destination,0)?'near':'outside'};};
 const row={...item,allowed:e.index.has(item.word)&&!isBlockedPlayWord(item.word),ordinary:item.ideas.map(check),generic:generic.map(check),archiveUses:dailyManifest.holes.filter(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].some(w=>spellingIdentity(w)===spellingIdentity(item.word))).length};rows.push(row);
 console.log(item.word,row.ordinary.map(r=>r.word+':'+r.result).join(' '),'genericInside',row.generic.filter(r=>r.result==='inside').map(r=>r.word));
}
fs.writeFileSync(R+'/'+output,JSON.stringify({scope:'Native target-only destinations assuming successful contact. This is a pool word review, not proof of actual access from any tee or approval of a hole. No contact, score or continuation search.',model:config.vector_sha256,sourceSha256:createHash('sha256').update(bytes).digest('hex'),rows},null,2)+'\n',{flag:'wx'});
