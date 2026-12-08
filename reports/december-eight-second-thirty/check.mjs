import fs from 'node:fs';import {loadResearchModel,researchSettings}from '../../scripts/cleverness-research-utils.mjs';import{checkAuthoringHole,fullGameLegAccess,authoringSettings,authoringBinding}from '../../scripts/authoring-checks.mjs';
const d='reports/december-eight-second-thirty/',read=f=>JSON.parse(fs.readFileSync(d+f)),{e}=loadResearchModel(),ideas=read('tee-ideas.json'),rows=read('original-candidates.json').candidates,limit=Number(process.argv[2]??200);fs.mkdirSync(d+'receipts',{recursive:true});let out=fs.existsSync(d+'mechanical.json')?read('mechanical.json'):[];
const context=JSON.stringify(authoringBinding(authoringSettings(researchSettings(...rows[0].words)),ideas[rows[0].words[0]])),contextFile=d+'authoring-context.json';
if(fs.existsSync(contextFile)&&fs.readFileSync(contextFile,'utf8')!==context)throw Error('Stale checkpoint context: restart checks rather than reusing mechanical rows');fs.writeFileSync(contextFile,context);
for(const row of rows.slice(out.length,limit)){
 const file=d+'receipts/'+row.candidate+'.json';let result;
 if(fs.existsSync(file)){const receipt=checkAuthoringHole(e,researchSettings(...row.words),ideas[row.words[0]],{cached:JSON.parse(fs.readFileSync(file))});fs.writeFileSync(file,JSON.stringify(receipt));result=receipt.result;}
 else{const settings=authoringSettings(researchSettings(...row.words)),access=fullGameLegAccess(e,settings);
 if(!access.allowed)result={allowed:false,reasons:[access.message],access};else{const receipt=checkAuthoringHole(e,settings,ideas[row.words[0]]);fs.writeFileSync(file,JSON.stringify(receipt));result=receipt.result;}}
 out.push({...row,allowed:result.allowed,reasons:result.reasons,forwardHits:result.opening?.forwardHits,arrivals:result.opening?.followups.map(f=>({word:f.word,flag:f.arrival.event.destination,followupWon:f.won})),colours:result.opening?.colours,shots:result.opening?.shots.map(s=>({word:s.word,success:s.event?.success,progress:s.event?s.event.destination-s.event.leg_baseline:null,arrival:s.event?.waypoint_reached}))});
 if(row.candidate%25===0){fs.writeFileSync(d+'mechanical.json',JSON.stringify(out,null,2));console.log('checked',row.candidate,'passes',out.filter(r=>r.allowed).length);}
}fs.writeFileSync(d+'mechanical.json',JSON.stringify(out,null,2));console.log('Completed',out.length,'candidates, mechanically allowed',out.filter(r=>r.allowed).length);
