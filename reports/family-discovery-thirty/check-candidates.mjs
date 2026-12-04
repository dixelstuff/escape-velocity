import {evaluateHybridArrival,hybridSettings} from '../../static/hybrid-arrival-evaluator.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import{loadResearchModel,researchSettings}from '../../scripts/cleverness-research-utils.mjs';import{dailyManifest as archive}from '../../static/daily-manifest.mjs';import{Game,waypointLegAccess,DOGLEG_FINISH_RULE}from '../../static/engine.mjs';import{newContactRule}from '../../static/contact-adjustments.mjs';import{requirePlayableWord}from '../../static/playable-vocabulary.mjs';import{spellingIdentity}from '../../static/spelling-equivalence.mjs';
const d='reports/family-discovery-thirty/',read=f=>JSON.parse(fs.readFileSync(d+f)),write=(f,x)=>fs.writeFileSync(d+f,JSON.stringify(x,null,2)+'\n'),original=read('original-candidates.json'),editorial=read('editorial-review.json'),ideas=read('tee-ideas.json'),{e}=loadResearchModel(),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert.equal(original.designSha256,sha(fs.readFileSync('LEVEL_DESIGN.md')));const cached=new Map((fs.existsSync(d+'candidate-review.json')?read('candidate-review.json').records:[]).map(r=>[r.candidate,r]));
const keys=new Set(archive.holes.slice(0,read('before.json').archiveCount).map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'))),used=new Set(),accepted=[],records=[];
for(const candidate of [...original.candidates,...(fs.existsSync(d+'additional-candidates.json')?read('additional-candidates.json').candidates:[])]){if(candidate.candidate>editorial.reviewedThrough||accepted.length===30)break;const row={...candidate};records.push(row);
if(editorial.rejections[candidate.candidate]){row.rejection=editorial.rejections[candidate.candidate];continue;}
if(candidate.words.some(w=>used.has(spellingIdentity(w)))){row.rejection='Endpoint already selected in this batch';continue;}if(keys.has(candidate.words.map(spellingIdentity).join('|'))){row.rejection='Existing duplicate triple';continue;}
const[tee,dogleg,flag]=candidate.words;for(const w of candidate.words){requirePlayableWord(w);assert.ok(e.index.has(w));}const base=researchSettings(tee,dogleg,flag);const settings=hybridSettings(base);
row.access=cached.get(row.candidate)?.access??waypointLegAccess(e,settings);if(!row.access.allowed){row.rejection='Direct-leg rule: '+row.access.message;continue;}
const cache=new Map(),cos=e.cosine.bind(e);e.cosine=(a,b)=>{const k=a<b?a+'|'+b:b+'|'+a;if(!cache.has(k))cache.set(k,cos(a,b));return cache.get(k);};
row.certificate=cached.get(row.candidate)?.certificate??evaluateHybridArrival(e,base);e.cosine=cos;
if(!row.certificate.allowed){row.rejection='Hybrid gate: '+row.certificate.reason;continue;}
settings.dogleg_finish_rule=row.certificate.rule;
assert.equal(ideas[tee]?.length,6,'Missing fixed ideas for '+tee);
const shot=word=>{try{requirePlayableWord(word);const g=new Game(e,tee,flag,.27,settings),ev=g.submit(word);return{word,success:ev.success,progress:ev.destination-ev.leg_baseline,connected:ev.connected,forward:ev.forward,waypoint:!!ev.waypoint_reached,won:g.won};}catch(error){return{word,error:error.message};}};
row.shots=cached.get(row.candidate)?.shots??ideas[tee].map(shot);row.forwardHits=row.shots.filter(s=>s.success&&s.progress>0).length;
if(row.forwardHits<3){row.rejection='Restricted opening: fewer than three legal forward moves among the fixed six';continue;}
row.watchShots=cached.get(row.candidate)?.watchShots??['light','money','love','long','short','high','low','big','large','small','good','bad','happy','sad'].map(w=>row.shots.find(s=>s.word===w)??shot(w));
if([...row.shots,...row.watchShots].some(s=>s.won)){row.rejection='Ordinary or watched tee association immediately completes the hole';continue;}
if(editorial.postOpeningRejections[row.candidate]){row.rejection=editorial.postOpeningRejections[row.candidate];row.rejectionStage='actual-arrival editorial';continue;}
row.acceptedPosition=accepted.length+1;accepted.push(row);for(const w of row.words)used.add(spellingIdentity(w));
}
write('candidate-review.json',{designSha256:original.designSha256,seed:original.seed,reviewedThrough:editorial.reviewedThrough,accepted:accepted.map(r=>r.candidate),records});
write('proposals.json',accepted.map(r=>[...r.words,ideas[r.words[0]]]));write('opening-checks.json',accepted.map(r=>({candidate:r.candidate,words:r.words,shots:r.shots,watchShots:r.watchShots})));
for(const r of accepted)console.log(r.candidate,r.words.join(' / '),'forward',r.forwardHits,'arrivals',r.shots.filter(s=>s.waypoint).map(s=>s.word).join(','),'WATCH',r.watchShots.filter(s=>s.waypoint).map(s=>s.word).join(','));
console.log('Considered',records.length,'accepted',accepted.length);console.log('Other rejections',records.filter(r=>r.rejection&&!editorial.rejections[r.candidate]).map(r=>[r.candidate,r.rejection]));
