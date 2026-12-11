import fs from 'node:fs';import assert from 'node:assert/strict';
import {loadResearchModel,researchSettings} from '../../scripts/cleverness-research-utils.mjs';
import {checkAuthoringHole} from '../../scripts/authoring-checks.mjs';
const d='reports/synonym-opening-refresh-2026-12-11/',read=f=>JSON.parse(fs.readFileSync(d+f));
assert(read('authoring-preflight.json').every(r=>r.expectedFailure?r.exitCode!==0:r.exitCode===0));
const {e}=loadResearchModel(),synonyms=read('fixed-candidate-synonyms.json'),ideas=read('tee-ideas.json'),rows=[];
fs.mkdirSync(d+'receipts',{recursive:true});
for(const row of read('original-candidates.json').candidates.slice(0,synonyms.reviewThroughCandidate)){
 const receipt=checkAuthoringHole(e,researchSettings(...row.words),ideas[row.words[0]],{doglegSynonyms:synonyms.words[row.words[1]]});
 fs.writeFileSync(d+'receipts/'+row.candidate+'.json',JSON.stringify(receipt)+'\n');
 const opening=receipt.result.opening;
 rows.push({...row,allowed:receipt.result.allowed,reasons:receipt.result.reasons,forwardHits:opening?.forwardHits,
   probeArrivals:opening?[...new Map([...opening.shots,...opening.watchShots,...opening.colours.shots].filter(x=>x.event?.waypoint_reached).map(x=>[x.word,{word:x.word,flagConnection:e.cosine(x.event.scoring_word??x.word,row.words[2])}])).values()]:[],
   synonymArrivals:receipt.result.synonyms?.arrivalWords});
 console.log(JSON.stringify(rows.at(-1)));
}
fs.writeFileSync(d+'candidate-mechanical-results.json',JSON.stringify(rows,null,2)+'\n');
