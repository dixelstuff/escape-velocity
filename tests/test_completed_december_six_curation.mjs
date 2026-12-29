import {removeOffDaily} from '../static/off-removal.mjs';
import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {dailyManifest as currentPublic} from '../static/public-manifest.mjs';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {adminHoleOrder as historicalAdminOrder} from '../static/admin-hole-order.mjs';
import {certifiedDefinition} from '../static/hybrid-arrival-collection.mjs';
import {scoreVersionFor} from '../static/active-cleverness.mjs';
import {DailyGame,DAILY_KEY} from '../static/daily-game.mjs';
const dir='reports/december-six-thirty/completed-review-2026-12-07/',read=f=>JSON.parse(fs.readFileSync(dir+f)),before=read('before.json'),c=read('curation.json'),a=read('assessment.json'),map=new Map(archive.holes.map(h=>[h.id,h])),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
for(const [file,expected] of [[dir+'retained-certification-before.json',before.retainedAuditSha256]])assert.equal(sha(fs.readFileSync(file)),expected,file);
// Engine and whole-catalogue byte preservation is verified in the scoped
// deployment record; do not freeze unrelated future mechanics/cache bindings.
const pub={version:before.publicMetadata.version,view:'december-six-reviewed-v1',entryHoleId:before.publicMetadata.entryHoleId,holes:c.finalPublicIds.map(id=>certifiedDefinition(map.get(id))),hybridPolicy:before.publicMetadata.hybridPolicy};
const old={...pub,...before.publicMetadata,holes:before.publicIds.map(id=>certifiedDefinition(map.get(id)))};
assert.equal(sha(JSON.stringify(old)),before.publicJsonSha256,'Historical public definitions reconstruct exactly');
assert.ok(archive.holes.length>=1574);assert.equal(pub.holes.length,844);assert.equal(pub.view,'december-six-reviewed-v1');assert.equal(pub.entryHoleId,old.entryHoleId);
assert.deepEqual(pub.holes.slice(0,4),old.holes.slice(0,4));assert.deepEqual(pub.holes.map(h=>h.id),c.finalPublicIds);assert.equal(new Set(c.finalPublicIds).size,844);
assert.equal(c.promotedIds.length,18);assert.equal(c.withdrawnPublicIds.length,8);assert.equal(c.watchIds.length,4);
assert.deepEqual(c.promotionPositions,Array.from({length:18},(_,i)=>5+13*i));
for(const id of c.promotedIds){assert.equal(a.holes.find(h=>h.id===id).rating,4);assert.ok(pub.holes.findIndex(h=>h.id===id)<240);}
for(const id of c.withdrawnPublicIds){assert.ok(a.holes.find(h=>h.id===id).rating<=2);assert.ok(!c.finalPublicIds.includes(id));assert.ok(map.has(id));}
for(const id of c.watchIds){assert.ok(pub.holes.findIndex(h=>h.id===id)>=240);assert.ok(a.holes.find(h=>h.id===id).rating===3||a.holes.find(h=>h.id===id).rating===null);}
const changed=new Set([...c.promotedIds,...c.withdrawnPublicIds]);assert.deepEqual(pub.holes.filter(h=>!changed.has(h.id)).map(h=>h.id),old.holes.filter(h=>!changed.has(h.id)).map(h=>h.id),'Other retained holes keep relative order');
const oldMap=new Map(old.holes.map(h=>[h.id,h]));for(const h of pub.holes)assert.deepEqual(h,oldMap.get(h.id),'No definition or threshold changed');
assert.equal(a.summary.completed,30);assert.equal(a.summary.finishedRoutes,55);assert.deepEqual(a.summary.bestStrokeCounts,{'3':22,'4':8});assert.ok(a.finishes.every(j=>j.replay==='exact'));
assert.equal(a.holes.filter(h=>h.disposition==='promote'&&h.boundedShortcutFlag).length,4,'Retrospective positive feedback is recorded separately from new-authoring eligibility');
const admin=adminHoleOrder(archive,pub);assert.deepEqual(admin.holes.slice(0,844),pub.holes);for(const id of c.withdrawnPublicIds)assert.ok(admin.holes.slice(844).some(h=>h.id===id));
// Isolated player store: fewest strokes, Cleverness, routes and custom definitions
// survive public reorder/withdrawal, then the admin reopening exposes old IDs.
const records=Object.fromEntries(a.holes.map(h=>[h.id,{id:h.id,date:map.get(h.id).date,tee:h.words[0],waypoint:h.words[1],flag:h.words[2],bestStrokes:{strokes:h.bestStrokes,route:a.finishes.find(j=>j.holeId===h.id).route},bestCleverness:{score:82,unrounded:82,version:scoreVersionFor(),route:a.finishes.find(j=>j.holeId===h.id).route}}]));
const data={version:1,selected:map.get(c.promotedIds[0]).date,holes:records,customHoles:[{id:'custom-fixture',date:'fixture-date',settings:{start:'custom',target:'fixture'}}]},memory=new Map([[DAILY_KEY,JSON.stringify(data)]]),store={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
removeOffDaily(data);Object.assign(records,data.holes);for(const r of Object.values(records)){if(r.bestStrokes?.route.includes('off'))delete r.bestStrokes;if(r.bestCleverness?.route.includes('off'))delete r.bestCleverness;}const game=new DailyGame(store,pub);assert.deepEqual(game.data.holes,records);assert.deepEqual(game.data.customHoles,data.customHoles);game.save();assert.deepEqual(new DailyGame(store,admin).data.holes,records);assert.deepEqual(new DailyGame(store,admin).data.customHoles,data.customHoles);
assert.match(fs.readFileSync('static/index.html','utf8'),/app\.js\?v=[a-z0-9-]+/);assert.ok(fs.readFileSync('static/public-course.mjs','utf8').includes('public-manifest.mjs?v='));
console.log('Completed December batch curation passed: 18 top-240 promotions, 8 public withdrawals, 4 retained later, exact definitions/thresholds/archive, historical proof and isolated progress preservation.');

// Frozen curation assertions retain their original withdrawal scope.
function adminHoleOrder(a,p){return historicalAdminOrder(a,p,{includeWithdrawn:true});}
