/** Additive certification of retained definitions. Never rewrite thresholds or player data. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {Game} from '../static/engine.mjs';
import {loadResearchModel} from './cleverness-research-utils.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
import {hybridCatalogue} from '../static/hybrid-arrival-catalogue.mjs';
import {hybridSettings,validHybridCertificate,hybridThreshold} from '../static/hybrid-arrival-policy.mjs';
import {ARRIVAL_PAIR_DATA} from '../static/arrival-pair-data.mjs';
import {newArrivalRule} from '../static/arrival-pairs.mjs';
import {newFlagContactCurve} from '../static/flag-contact-curve.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
const dir='reports/gentle-flag-contact-release-2026-12-07',sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),{e,config}=loadResearchModel();
const files=['static/engine.mjs','static/arrival-pairs.mjs','static/arrival-pair-data.mjs','static/hybrid-arrival-policy.mjs','static/hybrid-arrival-evaluator.mjs','static/hybrid-arrival-catalogue.mjs','static/public-manifest.mjs','static/contact-adjustments.mjs','static/contact-pair-table.mjs','static/contact-recognized-pairs.mjs','static/playable-vocabulary.mjs','static/spelling-equivalence.mjs','static/word-families.mjs','static/model/config.json','static/vocabulary-release.mjs',...['vector_fallback','words_file','hub_file'].map(k=>'static/model/'+config[k])];
assert.equal(sha('static/model/'+config.vector_fallback),config.vector_sha256);
for(const [p,hash]of Object.entries(hybridCatalogue.bindings))if(!['static/engine.mjs','static/hybrid-arrival-policy.mjs','static/hybrid-arrival-evaluator.mjs'].includes(p))assert.equal(sha(p),hash,'Original certificate input drift: '+p);
const rows=[],additions=[];
for(const h of dailyManifest.holes){
 const c=hybridCatalogue.holes[h.id];assert.ok(validHybridCertificate(c,h.settings),h.id+' original certificate invalid');
 // Ordinary contact/destination/arrival is unchanged. The only additional dogleg
 // arrivals must belong to this compact target-pair set. Replay every such word,
 // including curated spelling aliases, through the authoritative engine.
 const waypoint=spellingIdentity(h.settings.waypoint.word),allowed=new Set(ARRIVAL_PAIR_DATA.pairs.flatMap(([p])=>{const words=p.split('|');return words.includes(waypoint)?words.filter(w=>w!==waypoint):[];}));
 let maximum=c.maximum,extra=0;const s={...hybridSettings(h.settings),dogleg_finish_rule:c.rule,pair_arrival:newArrivalRule(0),no_direct_completion:true,flag_contact_curve:newFlagContactCurve(0)};
 for(const word of e.words){if(!allowed.has(spellingIdentity(word)))continue;
  const g=new Game(e,s.start,s.target,s.threshold,s);if(g.sameWord(word,s.start))continue;const event=g.submit(word);
  assert.equal(g.won,false,'Retained hole permits direct completion: '+h.id+'/'+word);
  if(!event.pair_arrival||!event.waypoint_reached)continue;
  const flag=g.e.cosine(event.scoring_word??word,s.target);maximum=Math.max(maximum??-1,flag);extra++;additions.push({id:h.id,word,flag_connection:flag,evidence:event.pair_arrival});
 }
 rows.push({id:h.id,base_certificate_version:c.version,additional_arrivals:extra,maximum,saved_threshold:c.rule.threshold,new_authoring_threshold:hybridThreshold(maximum),passes_new_authoring:maximum===null||maximum<.50,threshold_preserved:true});
}
const report={version:'retained-pair-arrival-certification-v1',pair_version:ARRIVAL_PAIR_DATA.version,pair_data:ARRIVAL_PAIR_DATA.id,model:config.vector_sha256,scope:'Exhaustive additional arrival enumeration over the frozen original complete-vocabulary certificates. Retained thresholds are never recalculated.',bindings:Object.fromEntries(files.map(p=>[p,sha(p)])),holes:rows.length,additional_arrivals:additions.length,new_authoring_rejections:rows.filter(r=>!r.passes_new_authoring).map(r=>r.id),changed_new_authoring_thresholds:rows.filter(r=>r.new_authoring_threshold!==r.saved_threshold).map(r=>r.id),rows,additions};
report.bindings['static/flag-contact-curve.mjs']=sha('static/flag-contact-curve.mjs');
// Preserve the original release proof and verify all outcomes remain identical.
const original=JSON.parse(fs.readFileSync('reports/recognised-pair-arrival-release-2026-12-06/retained-certification.json'));
const {bindings:oldBindings,...oldOutcomes}=original,{bindings:newBindings,...newOutcomes}=report;
const retainedIds=new Set(original.rows.map(r=>r.id));
const currentIds=new Set(report.rows.map(r=>r.id));
for(const row of original.rows)if(currentIds.has(row.id))assert.deepEqual(report.rows.find(r=>r.id===row.id),row,'Retained arrival outcome changed: '+row.id);
assert.deepEqual(report.additions.filter(r=>retainedIds.has(r.id)),original.additions.filter(r=>currentIds.has(r.id)),'Retained additional arrivals changed');
const p=dir+'/retained-certification.json';if(process.argv.includes('--check'))assert.deepEqual(JSON.parse(fs.readFileSync(p)),report);else{fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(p,JSON.stringify(report,null,2)+'\n');}
console.log({holes:rows.length,additional_arrivals:additions.length,new_authoring_rejections:report.new_authoring_rejections,changed_new_authoring_thresholds:report.changed_new_authoring_thresholds});
