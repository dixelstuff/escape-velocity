import fs from 'node:fs';
import {prepareAuthoringPool} from '../../scripts/authoring-pool.mjs';
export function prepareBatchPool(archive){
 const p=prepareAuthoringPool(archive,{feedbackPath:new URL('feedback-catalogue.snapshot.json',import.meta.url)});
 const bank=JSON.parse(fs.readFileSync(new URL('word-pool.snapshot.json',import.meta.url))), seeds=JSON.parse(fs.readFileSync(new URL('owner-openings.json',import.meta.url))).seeds;
 p.ownerScopedNotes={};
 for(const s of seeds)for(const w of [s.tee,s.dogleg])if(!p.associations[w]){
  const r=bank.words[w];if(!r||r.status==='excluded')throw Error('Unauthorised fixed endpoint '+w);
  p.associations[w]={ideas:[...r.ideas],synonyms:[...r.synonyms]};p.ownerScopedNotes[w]={status:r.status,authority:'Current explicit fixed-opening request; notes only, absent from random nomination pool.'};
 }
 return p;
}
