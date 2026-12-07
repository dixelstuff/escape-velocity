import fs from 'node:fs';import {loadResearchModel,researchSettings}from '../../scripts/cleverness-research-utils.mjs';import{checkAuthoringHole,fullGameLegAccess,authoringSettings}from '../../scripts/authoring-checks.mjs';
const d='reports/december-eight-thirty/',read=f=>JSON.parse(fs.readFileSync(d+f)),{e}=loadResearchModel(),ideas=read('tee-ideas.json'),rows=read('original-candidates.json').candidates,limit=Number(process.argv[2]??200);fs.mkdirSync(d+'receipts',{recursive:true});let out=[];
for(const row of rows.slice(0,limit)){
 const file=d+'receipts/'+row.candidate+'.json';let result;
 if(fs.existsSync(file)){const receipt=checkAuthoringHole(e,researchSettings(...row.words),ideas[row.words[0]],{cached:JSON.parse(fs.readFileSync(file))});fs.writeFileSync(file,JSON.stringify(receipt));result=receipt.result;}
 else{const settings=authoringSettings(researchSettings(...row.words)),access=fullGameLegAccess(e,settings);
 if(!access.allowed)result={allowed:false,reasons:[access.message],access};else{const receipt=checkAuthoringHole(e,settings,ideas[row.words[0]]);fs.writeFileSync(file,JSON.stringify(receipt));result=receipt.result;}}
 out.push({...row,allowed:result.allowed,reasons:result.reasons,forwardHits:result.opening?.forwardHits,arrivals:result.opening?.followups.map(f=>({word:f.word,flag:f.arrival.event.destination,followupWon:f.won})),colours:result.opening?.colours,shots:result.opening?.shots.map(s=>({word:s.word,success:s.event?.success,progress:s.event?s.event.destination-s.event.leg_baseline:null,arrival:s.event?.waypoint_reached}))});
 if(row.candidate%25===0){fs.writeFileSync(d+'mechanical.json',JSON.stringify(out,null,2));console.log('checked',row.candidate,'passes',out.filter(r=>r.allowed).length);}
}fs.writeFileSync(d+'mechanical.json',JSON.stringify(out,null,2));console.log(out.filter(r=>r.allowed).map(r=>JSON.stringify(r)).join('\n'));
