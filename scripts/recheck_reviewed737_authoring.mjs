/** Re-run the existing thirty's strict checks after a scorer/cache-only release. */
import fs from 'node:fs';import assert from 'node:assert/strict';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {authoringSettings,checkAuthoringHole} from './authoring-checks.mjs';
import {dailyManifest} from '../static/daily-manifest.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
const d='reports/december-seven-thirty/',out='reports/reviewed-pairs-737-release-2026-12-07/authoring-receipts/',read=p=>JSON.parse(fs.readFileSync(p)),before=read(d+'before.json'),holes=read(d+'new-holes.json'),review=read(d+'review.json'),ideas=read(d+'tee-ideas.json'),{e}=loadResearchModel(),existingTriples=dailyManifest.holes.slice(0,before.archiveCount).map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));
fs.mkdirSync(out,{recursive:true});
for(const [i,h]of holes.entries()){
 const id=review.accepted[i],old=read(d+'receipts/'+id+'.json'),receipt=checkAuthoringHole(e,authoringSettings(h.settings),ideas[h.settings.start],{existingTriples,designFile:d+'design-brief.md'});
 assert.equal(receipt.result.allowed,true);assert.deepEqual(receipt.result,old.result,'Authoring outcomes changed: '+h.id);
 fs.writeFileSync(out+id+'.json',JSON.stringify(receipt)+'\n');console.log('Rechecked',i+1,'/',holes.length,h.id);
}
