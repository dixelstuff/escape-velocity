import {ACTIVE_CLEVERNESS_VERSION as BAND_FREE_VERSION} from '../static/active-cleverness.mjs';
import assert from 'node:assert/strict';
import {completedHoles,mountDailyUI} from '../static/daily-ui.mjs';
import {DailyGame} from '../static/daily-game.mjs';
const holes={};for(let i=0;i<12;i++)holes[i]={id:String(i),date:'2026-10-'+String(i+10).padStart(2,'0'),tee:'tee',flag:'flag',completedAt:String(i).padStart(2,'0'),lastPlayedAt:String(30-i),bestStrokes:{scoreVersion:BAND_FREE_VERSION,cleverness:60+i,strokes:[3,4,5,6,3,4,7,6,3,4,5,8][i],route:['tee','flag']},bestCleverness:{version:BAND_FREE_VERSION,unrounded:60+i,score:60+i,route:['tee','flag']}};
Object.assign(holes[11].bestCleverness,{score:90,unrounded:90});
holes.unfinished={id:'unfinished',date:'2026-10-28',lastPlayedAt:'zz'};
const game={data:{holes},stats:DailyGame.prototype.stats,visibleRecords:()=>Object.values(holes),selected:()=>({id:'11',date:'2026-10-21'}),available:()=>Object.values(holes).filter(h=>h.bestStrokes).map(h=>({...h,settings:{start:h.tee,target:h.flag,waypoint:{word:"middle"}}})),latest:()=>({id:'11'}),manifest:{holes:[]},warning:''};
assert.equal(completedHoles(game).length,12);assert.equal(completedHoles(game)[0].id,'11');
const nodes=new Map();globalThis.document={getElementById:id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',hidden:false,addEventListener(name,fn){this.listener=fn;},setAttribute(){}});return nodes.get(id);}};
let navigated;
const ui=mountDailyUI(game,{onNavigate(day){navigated=day;},onToday(){}});
ui.render();
const card=nodes.get('personal-finishes-list');
const title=nodes.get('personal-finishes-title');
assert.equal(nodes.has('personal-finishes-scope'),false,'recent finishes has no alternate-view control');
const scores=()=>[...card.innerHTML.matchAll(/<th><button type="button" data-daily-date="([^"]+)"/g)].map(match=>match[1]);
const latest=completedHoles(game).map(h=>h.date);
assert.equal(nodes.get('personal-scorecard').hidden,false);
assert.equal(nodes.get('personal-stats').hidden,false);
assert.equal(title.textContent,'Recent finishes');
assert.deepEqual(scores(),latest.slice(0,9));
nodes.get('personal-scorecard').listener({target:{closest:selector=>selector==='[data-daily-date]'?{dataset:{dailyDate:latest[0]}}:null}});
assert.equal(navigated,latest[0]);
ui.render();
assert.deepEqual(scores(),latest.slice(0,9));
assert.equal(title.textContent,'Recent finishes');
assert.doesNotMatch(card.innerHTML,/Your best three|data-best-order/);
assert.match(card.innerHTML,/Cleverness/);
console.log('Recent finishes always shows the newest nine completed holes, with navigation and no alternate view.');

const assertOverallAverages=()=>{
 const markup=nodes.get('personal-stats').innerHTML;
 assert.match(markup,/<dt>Average strokes<\/dt><dd>4\.8<\/dd>/);
 assert.match(markup,/<dt>Average Cleverness<\/dt><dd>67<small class="out-of">\/100<\/small><\/dd>/);
};
assertOverallAverages();
assert.match(nodes.get('personal-stats').innerHTML,/class="result-cleverness">64/);

assert.equal(nodes.get("hole-number").textContent,"#12");assert.match(card.innerHTML,/<th>Hole<\/th>/);assert.ok(!card.innerHTML.includes("<th>Date</th>"));assert.match(nodes.get("personal-hole-picker").innerHTML,/#12 · TEE → MIDDLE → FLAG/);assert.ok(!nodes.get("personal-hole-picker").innerHTML.includes("Oct"));

assert.ok(!card.innerHTML.includes("<details"),"Recent finishes link to full results instead of repeating route expanders");

const statsPanel=nodes.get('personal-stats');
assert.deepEqual(game.stats({parPlus:true}).counts,{Eagle:3,Birdie:3,'Par+':6});
assert.equal(game.stats({parPlus:true}).clevernessByResult['Par+'],67);
assert.equal(game.stats().counts.Bogey,2,'The exported stats can still report individual results');
assert.doesNotMatch(statsPanel.innerHTML,/data-result-filter|<button/);
for(const label of ['Eagle','Birdie','Par+'])assert.ok(statsPanel.innerHTML.includes(`<dt>${label}</dt>`));
console.log('Result categories are read-only summaries, and retain average Cleverness by result.');

assertOverallAverages();
assert.equal(game.stats({includeAverageStrokes:true}).averageStrokes,58/12);
assert.equal(game.stats().averageBestCleverness,67);
ui.render();
assert.equal(title.textContent,'Recent finishes');
assert.deepEqual(scores(),latest.slice(0,9));
assertOverallAverages();
game.visibleRecords=()=>[];
ui.render();
assert.equal(title.textContent,'Recent finishes');
assert.match(card.innerHTML,/Your completed holes will appear here/);
assert.match(statsPanel.innerHTML,/<dt>Average strokes<\/dt><dd>—<\/dd>/);
assert.match(statsPanel.innerHTML,/<dt>Average Cleverness<\/dt><dd>—<\/dd>/);
console.log('Overall averages count each scored hole once, use independent bests, and include every completed hole while the recent list stays capped at nine.');

assert.equal(nodes.get('personal-scorecard').hidden,true,'empty finish history stays hidden');
assert.equal(statsPanel.hidden,true,'zero-completion stats stay hidden');
game.visibleRecords=()=>[holes.unfinished];ui.render();
assert.equal(nodes.get('personal-scorecard').hidden,true,'an unfinished hole does not reveal recent finishes');
assert.equal(statsPanel.hidden,true,'an unfinished hole does not reveal statistics');
game.visibleRecords=()=>[holes[0]];ui.render();
assert.equal(nodes.get('personal-scorecard').hidden,false,'first completed hole reveals finish history');
assert.equal(statsPanel.hidden,false,'first completed hole reveals statistics');
assert.deepEqual(scores(),[holes[0].date]);
assert.match(statsPanel.innerHTML,/<dt>Average strokes<\/dt><dd>3\.0<\/dd>/);
console.log('Player cards stay hidden for fresh/unfinished play and appear with the first completed hole.');
