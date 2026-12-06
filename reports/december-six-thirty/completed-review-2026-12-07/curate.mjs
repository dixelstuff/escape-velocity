/** Public-only curation of the completed batch; no new or altered definitions. */
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {dailyManifest as pub} from '../../../static/public-manifest.mjs';
import {dailyManifest as archive} from '../../../static/daily-manifest.mjs';
const dir='reports/december-six-thirty/completed-review-2026-12-07/',read=f=>JSON.parse(fs.readFileSync(dir+f)),write=(f,x)=>fs.writeFileSync(dir+f,JSON.stringify(x,null,2)+'\n'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const assessment=read('assessment.json'),promoted=assessment.holes.filter(h=>h.disposition==='promote').map(h=>h.id),withdrawn=assessment.holes.filter(h=>h.disposition==='withdraw').map(h=>h.id),watch=assessment.holes.filter(h=>h.disposition==='retain').map(h=>h.id);
assert.equal(pub.holes.length,852);assert.equal(promoted.length,18);assert.equal(withdrawn.length,8);assert.equal(watch.length,4);
const {holes,...metadata}=pub;
write('before.json',{baseline:'d82afef18df7d4aed8a2cb8daaa4fdf7716e36be',publicMetadata:metadata,publicIds:holes.map(h=>h.id),publicJsonSha256:sha(JSON.stringify(pub)),archiveCount:archive.holes.length,archiveSha256:sha(fs.readFileSync('static/daily-manifest.mjs')),catalogueSha256:sha(fs.readFileSync('static/hybrid-arrival-catalogue.mjs')),engineSha256:sha(fs.readFileSync('static/engine.mjs')),retainedAuditSha256:sha(fs.readFileSync('reports/recognised-pair-arrival-release-2026-12-06/retained-certification.json'))});
fs.copyFileSync('reports/recognised-pair-arrival-release-2026-12-06/retained-certification.json',dir+'retained-certification-before.json');
const moved=new Set([...promoted,...withdrawn]),retained=holes.filter(h=>!moved.has(h.id)),byId=new Map(holes.map(h=>[h.id,h])),at=new Map(promoted.map((id,i)=>[5+13*i,byId.get(id)])),next=[];let cursor=0;
for(let position=1;position<=240;position++)next.push(at.get(position)??retained[cursor++]);next.push(...retained.slice(cursor));
const manifest={...pub,view:'december-six-reviewed-v1',holes:next};
assert.equal(next.length,844);assert.deepEqual(next.slice(0,4),holes.slice(0,4));assert.equal(new Set(next.map(h=>h.id)).size,844);
for(const h of next)assert.deepEqual(h,byId.get(h.id));
const rows=assessment.holes.map(h=>({...h,newNumber:next.findIndex(x=>x.id===h.id)+1||null}));
write('curation.json',{policy:'Promote all 4/5 ratings; withdraw all 1–2/5 ratings from public play; keep 3/5 and the unrated completed hole later. Positive player feedback controls retrospective curation; new-authoring shortcut checks remain mandatory for future nominations.',promotedIds:promoted,withdrawnPublicIds:withdrawn,watchIds:watch,promotionPositions:promoted.map(id=>next.findIndex(h=>h.id===id)+1),finalPublicCount:next.length,entryHoleId:manifest.entryHoleId,finalPublicIds:next.map(h=>h.id),rows});
fs.writeFileSync('static/public-manifest.mjs','/** Completed-batch curation; withdrawn definitions and progress remain archived. */\nexport const dailyManifest='+JSON.stringify(manifest)+';\n');
console.log('Promoted',promoted.length,'within top 240; withdrew',withdrawn.length,'publicly; retained',watch.length,'for later. Public count',next.length,'; archive unchanged.');
