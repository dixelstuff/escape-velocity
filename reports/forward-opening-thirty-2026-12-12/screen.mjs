import fs from 'node:fs';import assert from 'node:assert/strict';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {checkAuthoringHole} from '../../scripts/authoring-checks.mjs';
const D='reports/forward-opening-thirty-2026-12-12/',read=f=>JSON.parse(fs.readFileSync(D+f));
const start=Number(process.argv[2]??1),end=Number(process.argv[3]??200),{e}=loadResearchModel(),bank=read('fixed-word-associations.json');
assert(read('authoring-preflight.json').every(r=>r.expectedFailure?r.exitCode!==0:r.exitCode===0));
fs.mkdirSync(D+'receipts',{recursive:true});const rows=fs.existsSync(D+'mechanical.json')?read('mechanical.json'):[];
assert.equal(rows.length,start-1,'Continue in original nomination order; never overwrite checked candidates.');
for(const row of read('original-candidates.json').candidates.slice(start-1,end)){
 const receipt=checkAuthoringHole(e,researchSettings(...row.words),bank[row.words[0]].ideas,{doglegSynonyms:bank[row.words[1]].synonyms}),r=receipt.result,o=r.opening;
 const arrivals=o?[...new Map([...o.shots,...o.watchShots,...o.colours.shots].filter(s=>s.event?.waypoint_reached).map(s=>[s.word,{word:s.word,actualLanding:s.event.scoring_word??s.word,flagConnection:e.cosine(s.event.scoring_word??s.word,row.words[2])}])).values()]:[];
 const record={...row,allowed:r.allowed,reasons:r.reasons,certificate:r.certificate,bindingHash:receipt.bindingHash,
   access:r.access,forwardHits:o?.forwardHits,openingIdeas:bank[row.words[0]].ideas,synonyms:bank[row.words[1]].synonyms,
   synonymResults:r.synonyms,arrivals,colours:o?{successfulWords:o.colours.successfulWords,arrivalWords:o.colours.arrivalWords}:null};
 rows.push(record);if(r.allowed)fs.writeFileSync(D+'receipts/'+row.candidate+'.json',JSON.stringify(receipt)+'\n');
 if(row.candidate%10===0||row.candidate===end){fs.writeFileSync(D+'mechanical.json',JSON.stringify(rows)+'\n');console.log({through:row.candidate,mechanicallyPassing:rows.filter(r=>r.allowed).length});}
}
