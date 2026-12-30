import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {dailyManifest as raw} from '../static/public-manifest.mjs';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {dailyManifest as frozenArchive} from '../reports/synonym-opening-refresh-2026-12-11/archive-before.mjs';
import {certifiedCollection} from '../static/hybrid-arrival-collection.mjs';
import {adminHoleOrder} from '../static/admin-hole-order.mjs';
import {DailyGame,DAILY_KEY} from '../static/daily-game.mjs';
import {completedHoles,mountDailyUI,holeNumber} from '../static/daily-ui.mjs';
import {mergeDailyRecords} from '../static/play-record-merge.mjs';
import {restorePersonalPlay,DAILY_RESET_BACKUP_KEY} from '../static/reset-personal-play.mjs';
import {HOLE_SELECTION_VERSION,activeHoleSelection,usesStandardSelection} from '../static/hole-selection-policy.mjs';
import {ACTIVE_CLEVERNESS_VERSION} from '../static/active-cleverness.mjs';
import {curate} from '../reports/dec22-twenty/curation.mjs';
const dir='reports/selection-cleanup-2026-12-11/',selection=JSON.parse(fs.readFileSync(dir+'selection.json')),before=JSON.parse(fs.readFileSync(dir+'previous-public.json'));
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
assert.equal(frozenArchive.holes.length,1724);assert.equal(sha('reports/synonym-opening-refresh-2026-12-11/archive-before.mjs'),selection.archiveSha256);assert.deepEqual(archive.holes.slice(0,1724),frozenArchive.holes);
const replacements=JSON.parse(fs.readFileSync('reports/synonym-opening-refresh-2026-12-11/replacements.json')),replacementMap=new Map(replacements.map(r=>[r.previousId,r.newId])),project=h=>replacementMap.has(h.id)?archive.holes.find(n=>n.id===replacementMap.get(h.id)):h;// Engine/design hashes describe the frozen selection-only release. Later authorised
// mechanics changes do not alter its preserved selection/archive invariants.
const pub=activeHoleSelection(certifiedCollection(raw)),admin=adminHoleOrder(archive,pub),ids=pub.holes.map(h=>h.id);
const earlierCuration=JSON.parse(fs.readFileSync('reports/fresh-top300-thirty-2026-12-11/curation.json')),middleCuration=JSON.parse(fs.readFileSync('reports/forward-opening-thirty-2026-12-12/curation.json')),priorCuration=JSON.parse(fs.readFileSync('reports/familiar-forward-thirty-2026-12-13/curation.json')),recentCuration=JSON.parse(fs.readFileSync('reports/superlative-thirty-2026-12-14/curation.json')),visibleCuration=JSON.parse(fs.readFileSync('reports/visible-reading-thirty-2026-12-16/curation.json')),flowCuration=JSON.parse(fs.readFileSync('reports/flow-replacement-thirty-2026-12-17/curation.json')),breadthCuration=JSON.parse(fs.readFileSync('reports/breadth-replacement-thirty-2026-12-17/curation.json')),top400Curation=JSON.parse(fs.readFileSync('reports/top400-thirty-2026-12-18/curation.json')),top450Curation=JSON.parse(fs.readFileSync('reports/top450-thirty-2026-12-18/curation.json')),currentCuration=JSON.parse(fs.readFileSync('reports/top500-thirty-2026-12-19/curation.json')),currentNew=JSON.parse(fs.readFileSync('reports/top500-thirty-2026-12-19/new-holes.json')),previous=JSON.parse(fs.readFileSync('reports/fresh-top300-thirty-2026-12-11/before.json')).public;
const partial=JSON.parse(fs.readFileSync('reports/top500-partial-withdrawal-2026-12-19/curation.json'));
const appended=JSON.parse(fs.readFileSync('reports/dogleg-fifteen-2026-12-19/new-holes.json'));
const mixed=JSON.parse(fs.readFileSync('reports/mixed-playtest-2026-12-20/curation.json'));
const mixedBatch=JSON.parse(fs.readFileSync('reports/mixed-playtest-2026-12-20/new-holes.json'));
const settled=JSON.parse(fs.readFileSync('reports/settled-course-thirty-2026-12-20/retained-order.json'));
const settledBatch=JSON.parse(fs.readFileSync('reports/settled-course-thirty-2026-12-20/new-holes.json'));
const firstThoughtBatch=JSON.parse(fs.readFileSync('reports/first-thought-fifteen-2026-12-20/new-holes.json'));
assert.equal(firstThoughtBatch.length,15);
const dec21=JSON.parse(fs.readFileSync('reports/dec21-top500-curation/curation.json'));
const dec21Withdrawn=new Set(dec21.withdrawals.map(h=>h.id));
const settledWithdrawn=new Set(settled.withdrawals.map(hole=>hole.id));
const partialIds=new Set(partial.withdrawnIds);
const nextCuration=JSON.parse(fs.readFileSync('reports/dec24-top500-thirty/curation.json')),nextBatch=JSON.parse(fs.readFileSync('reports/dec24-top500-thirty/new-holes.json'));
const latestCuration=JSON.parse(fs.readFileSync('reports/dec23-top400-thirty/curation.json'));
const latestBatch=JSON.parse(fs.readFileSync('reports/dec23-top400-thirty/new-holes.json'));
const dec25Curation=JSON.parse(fs.readFileSync('reports/dec25-top600-thirty/curation.json')),dec25Batch=JSON.parse(fs.readFileSync('reports/dec25-top600-thirty/new-holes.json'));
const dec26Curation=JSON.parse(fs.readFileSync('reports/dec26-top500-thirty/curation.json')),dec26Batch=JSON.parse(fs.readFileSync('reports/dec26-top500-thirty/new-holes.json'));
const dec26SecondCuration=JSON.parse(fs.readFileSync('reports/dec26-top600-thirty/curation.json')),dec26SecondBatch=JSON.parse(fs.readFileSync('reports/dec26-top600-thirty/new-holes.json'));
const dec27Curation=JSON.parse(fs.readFileSync('reports/dec27-top600-thirty/curation.json')),dec27Batch=JSON.parse(fs.readFileSync('reports/dec27-top600-thirty/new-holes.json'));
const dec28Curation=JSON.parse(fs.readFileSync('reports/dec28-top600-thirty/curation.json')),dec28Batch=JSON.parse(fs.readFileSync('reports/dec28-top600-thirty/new-holes.json'));
const freshCuration=JSON.parse(fs.readFileSync('reports/dec28-top400-thirty/curation.json')),freshBatch=JSON.parse(fs.readFileSync('reports/dec28-top400-thirty/new-holes.json'));
const dec30Curation=JSON.parse(fs.readFileSync('reports/dec30-top400-thirty/curation.json')),dec30Batch=JSON.parse(fs.readFileSync('reports/dec30-top400-thirty/new-holes.json'));
const currentWithdrawn=new Set([...dec30Curation.withdrawals.map(r=>r.id),'daily-2032-04-26',...freshCuration.withdrawals.map(r=>r.id),...dec28Curation.withdrawals.map(r=>r.id),'daily-2032-04-03',...dec27Curation.withdrawals.map(r=>r.id),...dec26SecondCuration.withdrawals.map(r=>r.id),...dec26Curation.withdrawals.map(r=>r.id),...dec25Curation.withdrawals.map(r=>r.id),...nextCuration.withdrawals.map(r=>r.id),...latestCuration.withdrawals.map(r=>r.id),...dec21Withdrawn,...settledWithdrawn,...mixed.withdrawnIds,...partialIds,...earlierCuration.withdrawnIds,...middleCuration.withdrawnIds,...priorCuration.withdrawnIds,...recentCuration.withdrawnIds,...visibleCuration.withdrawnIds,...flowCuration.withdrawnIds,...breadthCuration.withdrawnIds,...top400Curation.withdrawnIds,...top450Curation.withdrawnIds,...currentCuration.withdrawnIds]);
const priorBatch=JSON.parse(fs.readFileSync('reports/dec22-thirty/new-holes.json'));
const newBatch=JSON.parse(fs.readFileSync('reports/dec22-twenty/new-holes.json'));
assert.equal(priorBatch.length,30);
assert.equal(newBatch.length,20);
assert.equal(ids.length,dec30Curation.retainedCount+dec30Batch.length);assert.equal(new Set(ids).size,ids.length);assert.deepEqual(admin.holes,pub.holes);assert.equal(admin.includeCustom,false);assert.equal(pub.selectionPolicy,HOLE_SELECTION_VERSION);
assert.deepEqual(previous.holes.map(h=>h.id),before.holes.filter(h=>selection.active.some(r=>r.id===h.id)).map(project).map(h=>h.id),'Frozen cleanup/synonym order stays exact');const priorRelease=[...[...currentCuration.retainedPublic.holes,...currentNew].filter(h=>!partialIds.has(h.id)),...appended];
const oldById=new Map(priorRelease.map(h=>[h.id,h]));
const excluded=new Set([...mixed.withdrawnIds,...mixed.promotedIds]);
const mixedExpected=priorRelease.filter(h=>!excluded.has(h.id));
for(const [i,id] of mixed.promotedIds.entries()){
 assert.ok(mixed.promotionPositions[i]<=500);
 mixedExpected.splice(mixed.promotionPositions[i]-1,0,oldById.get(id));
}
const previousSelection=[...mixedExpected,...mixedBatch];
const previousById=new Map(previousSelection.map(h=>[h.id,h]));
assert.deepEqual(settled.withdrawals.map(r=>r.number),[761,763]);
assert.deepEqual(new Set(settled.ids),new Set(previousSelection.filter(h=>!settledWithdrawn.has(h.id)).map(h=>h.id)));
for(const [i,h] of previousSelection.entries()){
 if(!settledWithdrawn.has(h.id))assert.equal(settled.previousNumberById[h.id],i+1);
 else assert.deepEqual(archive.holes.find(old=>old.id===h.id),h);
}
assert.deepEqual(settled.opening.slice(0,5).map(r=>r.oldNumber),[38,778,77,775,780]);
const preDec21=[...settled.ids.map(id=>previousById.get(id)),...settledBatch,...firstThoughtBatch];
const promoted=new Set(dec21.promotions.map(h=>h.id));
const expected=preDec21.filter(h=>!dec21Withdrawn.has(h.id)&&!promoted.has(h.id));
assert.deepEqual(expected.map(h=>h.id),dec21.retainedOrder);
assert.equal(promoted.size,28);assert.equal(dec21Withdrawn.size,17);
assert.deepEqual(dec21.promotions.filter(h=>h.explicitKeep).map(h=>[h.previousNumber,h.enjoyment,h.easy]),[[785,null,true]]);
for(const row of dec21.promotions){
 assert.ok(row.number<=500);
 const definition=preDec21[row.previousNumber-1];
 assert.equal(definition.id,row.id);
 expected.splice(row.number-1,0,definition);
}
for(const row of dec21.withdrawals){
 const definition=preDec21[row.previousNumber-1];
 assert.equal(definition.id,row.id);
 assert.ok(row.enjoyment>=1&&row.enjoyment<=3);
 assert.deepEqual(archive.holes.find(h=>h.id===row.id),definition);
}
assert.deepEqual(expected.slice(0,10),preDec21.slice(0,10));
const beforeAppend=[...expected,...priorBatch];
const {order:curated,record:curation}=curate(beforeAppend);
assert.deepEqual(ids.slice(0,10),[2,4,6,5,813,7,8,1,9,10].map(n=>beforeAppend[n-1].id));
assert(ids.indexOf(beforeAppend[2].id)>=20);assert(curated.findIndex(h=>h.id===beforeAppend[2].id)<30,'Original requested move remains exact in its original curation; later keeper insertions may shift its position');
assert.deepEqual(JSON.parse(fs.readFileSync('reports/dec23-top400-thirty/before.json')).holes,[...curated,...newBatch]);
const priorSelection=[...JSON.parse(fs.readFileSync('reports/dec23-top400-thirty/retained-public.json')).holes,...latestBatch];
assert.deepEqual(JSON.parse(fs.readFileSync('reports/dec24-top500-thirty/before.json')).holes,priorSelection);
const removedNow=new Set(nextCuration.withdrawals.map(r=>r.id)),promotedNow=new Set(nextCuration.promotions.map(r=>r.id));
const nextExpected=priorSelection.filter(h=>!removedNow.has(h.id)&&!promotedNow.has(h.id));
for(const r of nextCuration.promotions){assert(r.number<=500);nextExpected.splice(r.number-1,0,priorSelection[r.previousNumber-1]);assert.equal(nextExpected[r.number-1].id,r.id);}
const dec25Before=[...nextExpected,...nextBatch];
assert.deepEqual(JSON.parse(fs.readFileSync('reports/dec25-top600-thirty/before.json')).holes,dec25Before);
const dec25Removed=new Set(dec25Curation.withdrawals.map(r=>r.id)),dec25Promoted=new Set(dec25Curation.promotions.map(r=>r.id));
const dec25Expected=dec25Before.filter(h=>!dec25Removed.has(h.id)&&!dec25Promoted.has(h.id));
for(const r of dec25Curation.promotions){assert(r.number<=600);dec25Expected.splice(r.number-1,0,dec25Before[r.previousNumber-1]);assert.equal(dec25Expected[r.number-1].id,r.id);}
for(const r of dec25Curation.withdrawals){assert(!ids.includes(r.id));assert.deepEqual(archive.holes.find(h=>h.id===r.id),dec25Before[r.previousNumber-1]);}
const dec26Before=[...dec25Expected,...dec25Batch];
assert.deepEqual(JSON.parse(fs.readFileSync('reports/dec26-top500-thirty/before.json')).holes,dec26Before);
const dec26Removed=new Set(dec26Curation.withdrawals.map(r=>r.id)),dec26Promoted=new Set(dec26Curation.promotions.map(r=>r.id));
const dec26Expected=dec26Before.filter(h=>!dec26Removed.has(h.id)&&!dec26Promoted.has(h.id));
for(const r of dec26Curation.promotions){assert(r.number<=500);dec26Expected.splice(r.number-1,0,dec26Before[r.previousNumber-1]);assert.equal(dec26Expected[r.number-1].id,r.id);}
for(const r of dec26Curation.withdrawals){assert(!ids.includes(r.id));assert.deepEqual(archive.holes.find(h=>h.id===r.id),dec26Before[r.previousNumber-1]);}
const dec26SecondBefore=[...dec26Expected,...dec26Batch];
assert.deepEqual(JSON.parse(fs.readFileSync('reports/dec26-top600-thirty/before.json')).holes,dec26SecondBefore);
const dec26SecondExcluded=new Set([...dec26SecondCuration.withdrawals,...dec26SecondCuration.promotions].map(r=>r.id));
const dec26SecondExpected=dec26SecondBefore.filter(h=>!dec26SecondExcluded.has(h.id));
for(const r of dec26SecondCuration.promotions){assert(r.number<=600);dec26SecondExpected.splice(r.number-1,0,dec26SecondBefore[r.previousNumber-1]);assert.equal(dec26SecondExpected[r.number-1].id,r.id);}
for(const r of dec26SecondCuration.withdrawals){assert(!ids.includes(r.id));assert.deepEqual(archive.holes.find(h=>h.id===r.id),dec26SecondBefore[r.previousNumber-1]);}
const dec27Before=[...dec26SecondExpected,...dec26SecondBatch];
assert.deepEqual(JSON.parse(fs.readFileSync('reports/dec27-top600-thirty/before.json')).holes,dec27Before);
const dec27Excluded=new Set([...dec27Curation.withdrawals,...dec27Curation.promotions].map(r=>r.id));
const dec27Expected=dec27Before.filter(h=>!dec27Excluded.has(h.id));
for(const r of dec27Curation.promotions){assert(r.number<=600);dec27Expected.splice(r.number-1,0,dec27Before[r.previousNumber-1]);assert.equal(dec27Expected[r.number-1].id,r.id);}
for(const r of dec27Curation.withdrawals){assert(!ids.includes(r.id));assert.deepEqual(archive.holes.find(h=>h.id===r.id),dec27Before[r.previousNumber-1]);}
const dec28Before=[...dec27Expected,...dec27Batch].filter(h=>h.id!=='daily-2032-04-03');
assert.deepEqual(JSON.parse(fs.readFileSync('reports/dec28-top600-thirty/before.json')).holes,dec28Before);
const dec28Excluded=new Set([...dec28Curation.withdrawals,...dec28Curation.promotions].map(r=>r.id));
const dec28Expected=dec28Before.filter(h=>!dec28Excluded.has(h.id));
for(const r of dec28Curation.promotions){assert(r.number<=600);dec28Expected.splice(r.number-1,0,dec28Before[r.previousNumber-1]);assert.equal(dec28Expected[r.number-1].id,r.id);}
for(const r of dec28Curation.withdrawals){assert(!ids.includes(r.id));assert.deepEqual(archive.holes.find(h=>h.id===r.id),dec28Before[r.previousNumber-1]);}
const freshBefore=[...dec28Expected,...dec28Batch];assert.deepEqual(JSON.parse(fs.readFileSync('reports/dec28-top400-thirty/before.json')).holes,freshBefore);const freshExcluded=new Set([...freshCuration.withdrawals,...freshCuration.promotions].map(r=>r.id));const freshExpected=freshBefore.filter(h=>!freshExcluded.has(h.id));for(const r of freshCuration.promotions){assert(r.number<=400);freshExpected.splice(r.number-1,0,freshBefore[r.previousNumber-1]);assert.equal(freshExpected[r.number-1].id,r.id);}for(const r of freshCuration.withdrawals){assert(!ids.includes(r.id));assert.deepEqual(archive.holes.find(h=>h.id===r.id),freshBefore[r.previousNumber-1]);}const dec30Before=[...freshExpected,...freshBatch].filter(h=>h.id!=='daily-2032-04-26');assert.deepEqual(JSON.parse(fs.readFileSync('reports/dec30-top400-thirty/before.json')).holes,dec30Before,'Exact prior collection including the owner #348 withdrawal');const dec30Excluded=new Set([...dec30Curation.withdrawals,...dec30Curation.promotions].map(r=>r.id)),dec30Expected=dec30Before.filter(h=>!dec30Excluded.has(h.id));for(const r of dec30Curation.promotions){assert(r.number<=400);dec30Expected.splice(r.number-1,0,dec30Before[r.previousNumber-1]);assert.equal(dec30Expected[r.number-1].id,r.id);}for(const r of dec30Curation.withdrawals){assert(!ids.includes(r.id));assert.deepEqual(archive.holes.find(h=>h.id===r.id),dec30Before[r.previousNumber-1]);}assert.deepEqual(pub.holes,[...dec30Expected,...dec30Batch],'Exact six withdrawals,24 keeper mix and30 appended playtests');
assert.deepEqual(pub.holes.slice(0,10),priorSelection.slice(0,10));
for(const w of nextCuration.withdrawals){assert(!ids.includes(w.id));assert.deepEqual(archive.holes.find(h=>h.id===w.id),priorSelection[w.previousNumber-1]);}
for(const w of latestCuration.withdrawals){assert(!ids.includes(w.id));assert(archive.holes.some(h=>h.id===w.id));}
for(const r of latestCuration.promotions){assert(r.number<=400);assert.equal(priorSelection[r.number-1].id,r.id);}
for (const {number,id} of curation.withdrawals) {
  assert(!ids.includes(id));
  assert.deepEqual(archive.holes.find(h=>h.id===id),beforeAppend[number-1]);
}
for (const {newNumber} of curation.promotions) assert(newNumber<=200);
assert.deepEqual(archive.holes.slice(2376,2406),freshBatch,'Previous permanent identities stay exact');assert.deepEqual(archive.holes.slice(-30),dec30Batch,'New identities append to the permanent archive');
assert.equal(selection.active.filter(r=>r.enjoyment>=4).length,537);assert.equal(selection.active.filter(r=>r.reason==='missed-rating-exception').length,16);
const entry=dec30Batch[0];assert.equal(pub.entryHoleId,entry.id);
for(const r of selection.active){const h=project(before.holes.find(h=>h.id===r.id));assert.ok(h);if(currentWithdrawn.has(h.id))assert.ok(!ids.includes(h.id));else assert.deepEqual(pub.holes.find(n=>n.id===h.id),h,'Retained settings/rules remain exact');assert.ok(r.enjoyment>=4||['missed-rating-exception','latest-unreviewed-thirty'].includes(r.reason));}
for(const id of ['daily-2031-01-06','daily-2031-02-26'])assert.equal(selection.active.find(r=>r.id===id)?.enjoyment,4,'Explicit chat correction survives');
for(const r of selection.hiddenFromPreviousPublic){assert.ok(!ids.includes(r.id));assert.ok(archive.holes.some(h=>h.id===r.id));}
for(const query of ['', '?admin=1','?admin=1&lab=1','?admin=1&lab=1&mode=rolling','?admin=1&lab=1&mode=tour'])assert.equal(usesStandardSelection(new URLSearchParams(query),pub),true,'Old bookmarks cannot reopen old/custom banks');
assert.equal(usesStandardSelection(new URLSearchParams('admin=1&lab=1'),{holes:[]}),false,'Offline legacy mode remains unchanged outside current selection');
const retained=pub.holes[0],hidden=archive.holes.find(h=>h.id===dec21.withdrawals[0].id),custom={id:'custom-never-exported~unknown~layout',date:'custom-never-exported~unknown~layout',custom:true,settings:{start:'never',waypoint:{word:'unknown'},target:'layout'}};
const duplicate={...retained,id:'custom-alias',date:'custom-alias',custom:true};
const record=(h,n=4)=>({id:h.id,date:h.date,tee:h.settings.start,waypoint:h.settings.waypoint.word,flag:h.settings.target,completedAt:'2026-12-10T00:00:00Z',bestStrokes:{strokes:n,route:[h.settings.start,'retained',h.settings.target],cleverness:80,scoreVersion:ACTIVE_CLEVERNESS_VERSION},bestCleverness:{version:ACTIVE_CLEVERNESS_VERSION,unrounded:80,score:80}});
const original={version:1,selected:custom.date,holes:Object.fromEntries([retained,hidden,custom].map(h=>[h.id,record(h)])),customHoles:[custom,duplicate],hybridMigration:'hybrid-arrival-v2'};
const memory=new Map([[DAILY_KEY,JSON.stringify(original)],[DAILY_RESET_BACKUP_KEY,JSON.stringify(original)]]),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
const bytes=memory.get(DAILY_KEY),game=new DailyGame(storage,pub);
assert.equal(memory.get(DAILY_KEY),bytes,'Loading selection never rewrites achievements or histories');assert.deepEqual(game.data,original);assert.equal(game.selected().id,entry.id);assert.equal(holeNumber(game,entry),'#'+(dec30Curation.retainedCount+1));
const moved=previousById.get(settled.ids[1]);
const activeSave={...original,selected:moved.date};
const activeMemory=new Map([[DAILY_KEY,JSON.stringify(activeSave)]]);
const activeStore={getItem:key=>activeMemory.get(key)??null,setItem:(key,value)=>activeMemory.set(key,String(value))};
const onRetained=new DailyGame(activeStore,pub);
assert.equal(holeNumber(onRetained,onRetained.selected()),'#1');
assert.equal(onRetained.selected().id,moved.id);
assert.equal(activeMemory.get(DAILY_KEY),JSON.stringify(activeSave));
assert.equal(game.definition(hidden.date),undefined);assert.equal(game.definition(custom.date),undefined);assert.throws(()=>game.visit(custom.date),/not available/);assert.throws(()=>game.addCustom(custom.settings),/no longer available/);
assert.deepEqual(game.available().map(h=>h.id),ids);assert.deepEqual(completedHoles(game).map(h=>h.id),[retained.id],'Hidden/custom results never become selection buttons');assert.equal(game.stats().completed,3,'Earned historical achievements stay counted, without reopening their holes');
// Render the real chooser into isolated nodes. Hidden personal results must not leak into
// recent/best links; labels and next/previous use the same active definitions.
const nodes=new Map();globalThis.document={getElementById(id){if(!nodes.has(id))nodes.set(id,{html:'',set innerHTML(v){this.html=v;},get innerHTML(){return this.html;},addEventListener(){},setAttribute(){}});return nodes.get(id);}};
const ui=mountDailyUI(game,{onNavigate:day=>game.visit(day),onToday(){}});ui.render();assert.equal((nodes.get('personal-hole-picker').innerHTML.match(/<option /g)||[]).length,ids.length);assert.ok(!nodes.get('personal-finishes-list').innerHTML.includes(custom.date));assert.ok(!nodes.get('personal-finishes-list').innerHTML.includes(hidden.date));
// Stale old tabs still union custom definitions and selected hidden IDs into storage.
// Selection filtering must win after either merge order and arbitrary backup restores.
for(let i=0;i<3;i++){
 const merged=mergeDailyRecords(structuredClone(game.data),structuredClone(original));storage.setItem(DAILY_KEY,JSON.stringify(merged));game.refreshSaved();game.save();
 const reloaded=new DailyGame(storage,i%2?admin:pub);assert.deepEqual(reloaded.available().map(h=>h.id),ids);assert.equal(reloaded.definition(custom.date),undefined);assert.deepEqual(reloaded.data.holes,original.holes);assert.deepEqual(reloaded.data.customHoles,original.customHoles);
}
const log={backup:{version:1},data:{journeys:[]},restorePrevious(){this.data={journeys:[{id:'preserved-history',state:{challenge:{id:custom.id}}}]};return true;}};
assert.equal(restorePersonalPlay(game,log),true);assert.deepEqual(game.available().map(h=>h.id),ids);assert.deepEqual(game.data.holes,original.holes);assert.deepEqual(log.data.journeys,[{id:'preserved-history',state:{challenge:{id:custom.id}}}]);
// Even a stale full archive carrying the new policy cannot inject a withdrawn ID.
const injected=new DailyGame(storage,{...pub,holes:archive.holes});assert.deepEqual(new Set(injected.available().map(h=>h.id)),new Set(ids));assert.equal(injected.available().length,ids.length);
const app=fs.readFileSync('static/app.js','utf8');assert.ok(app.includes("$('personal-create-hole').hidden=!adminMode||!customSelectionEnabled"));assert.ok(app.includes('if(adminMode&&customSelectionEnabled)bunkerPrototype='));assert.ok(app.includes('if(!customSelectionEnabled||!adminMode||busy||!config||creatingCustom)return;'));
assert.match(fs.readFileSync('static/index.html','utf8'),/\.\/app\.js\?v=[\w.-]+/);
console.log('Selection cleanup passed: 1060 exact admin holes, preserved top ten and top-400 keeper mix, unknown/duplicate customs hidden, old bookmarks fenced, stale merges/restores cannot reintroduce entries, byte-preserved records and chooser/results verified using isolated memory only.');
