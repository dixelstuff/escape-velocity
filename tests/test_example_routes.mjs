import assert from 'node:assert/strict';
import {DailyGame} from '../static/daily-game.mjs';
import {approvedEntryHoleId,isApprovedHole} from '../static/hole-review-queue.mjs';
import {activeHoleSelection} from '../static/hole-selection-policy.mjs';
import {certifiedCollection} from '../static/hybrid-arrival-collection.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
import {publicCollection,adminCollection} from '../static/public-course.mjs';
import {exampleRouteOutcome,shortestRouteResult} from '../static/example-route-card.mjs';
import {exampleRoutes,scoreVersion} from '../static/example-routes.mjs';
import {ACTIVE_CLEVERNESS_VERSION} from '../static/active-cleverness.mjs';

const publicGame=new DailyGame(null,publicCollection);
const adminGame=new DailyGame(null,adminCollection);
const active=activeHoleSelection(certifiedCollection(dailyManifest));
const ids=holes=>holes.map(h=>h.id);
const expectedApproved=ids(active.holes.filter(isApprovedHole));
const pending=active.holes.filter(h=>!isApprovedHole(h));
assert.deepEqual(ids(publicGame.available()),expectedApproved);
assert.deepEqual(ids(adminGame.available()),ids(active.holes));
assert.deepEqual(adminCollection.reviewHoleIds,ids(pending));
const approved=new Set(expectedApproved);
assert.equal(publicGame.latest().id,approved.has(approvedEntryHoleId)?approvedEntryHoleId:expectedApproved[0]);
const {id,settings}=publicGame.latest();
assert.equal(isApprovedHole({id,settings:{...settings,start:'new-tee'}}),false);
assert.equal(isApprovedHole({id:'daily-future',settings}),false);
assert.equal(adminGame.latest().id,active.entryHoleId);
if(pending.length){
 const {id:pendingId,date}=pending[0];
 assert.equal(publicGame.definition(date),undefined);
 assert.equal(adminGame.definition(date).id,pendingId);
 publicGame.data.holes[pendingId]=adminGame.data.holes[pendingId]={id:pendingId};
 assert.equal(publicGame.visibleRecords().length,0);
 assert.equal(adminGame.visibleRecords().at(0).id,pendingId);
 assert.ok(publicGame.data.holes[pendingId],'Admin play remains in shared storage');
}
assert.equal(scoreVersion,ACTIVE_CLEVERNESS_VERSION);
assert.deepEqual(new Set(Object.keys(exampleRoutes)),approved);
const definitions=new Map(publicGame.available().map(h=>[h.id,h]));
for(const [id,example] of Object.entries(exampleRoutes)){
 assert.ok(definitions.has(id));
 const {settings}=definitions.get(id);
 assert.deepEqual(Object.keys(example).sort(),['route','score','strokes']);
 assert.equal(example.route.at(0),settings.start);
 assert.equal(example.route.at(-1),settings.target);
 assert.ok(Number.isInteger(example.strokes)&&example.strokes>0);
 assert.ok(Number.isInteger(example.score)&&example.score>=0&&example.score<=100);
}
const example={strokes:4,score:81};
assert.equal(exampleRouteOutcome({strokes:3,score:20},example),'You beat the example!');
assert.equal(exampleRouteOutcome({strokes:5,score:99},example),'Our example did better');
assert.equal(exampleRouteOutcome({strokes:4,score:82},example),'You beat the example!');
assert.equal(exampleRouteOutcome({strokes:4,score:80},example),'Our example did better');
assert.equal(exampleRouteOutcome({strokes:4,score:81},example),'You matched our example');
assert.equal(exampleRouteOutcome({strokes:4},example),'Calculating Cleverness…');
const record={
 bestStrokes:{strokes:4,cleverness:80.3,scoreVersion},
 bestCleverness:{strokes:6,score:99,unrounded:99,version:scoreVersion},
};
assert.deepEqual(shortestRouteResult(record),{strokes:4,score:80});
record.bestCleverness.strokes=4;
assert.deepEqual(shortestRouteResult(record),{strokes:4,score:99});
console.log('Review queue, example route fields, strokes first and same-stroke Cleverness passed.');
