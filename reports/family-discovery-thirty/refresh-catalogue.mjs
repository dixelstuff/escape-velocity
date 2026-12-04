/** Extend unchanged bound certificates with the shared evaluator's frozen new results. */
import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';
import {hybridCatalogue as c} from '../../static/hybrid-arrival-catalogue.mjs';
import {validHybridCertificate} from '../../static/hybrid-arrival-policy.mjs';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
const d='reports/family-discovery-thirty/',read=f=>JSON.parse(fs.readFileSync(d+f)),v=read('validation.json'),accepted=read('candidate-review.json').records.filter(r=>r.acceptedPosition),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for(const[f,hash]of Object.entries(c.bindings))assert.equal(sha(f),hash,'Existing rule/data binding changed: '+f);
assert.equal(accepted.length,30);assert.equal(v.holes.length,30);
for(const[i,h]of v.holes.entries()){
 assert.ok(!c.holes[h.id],'New IDs cannot overwrite a prior certificate');assert.deepEqual(h,archive.holes.find(a=>a.id===h.id));
 const certificate=accepted[i].certificate;assert.ok(validHybridCertificate(certificate,h.settings));assert.deepEqual(h.settings.dogleg_finish_rule,certificate.rule);c.holes[h.id]=certificate;
}
fs.writeFileSync('static/hybrid-arrival-catalogue.mjs','/** Frozen offline eligibility certificates. Rebuild with scripts/build-hybrid-arrival.mjs. */\nexport const hybridCatalogue='+JSON.stringify(c)+';\n');
fs.writeFileSync(d+'hybrid-bindings.json',JSON.stringify(c.bindings,null,2)+'\n');
fs.writeFileSync(d+'catalogue-refresh.json',JSON.stringify({method:'Preserved existing certificates after verifying every bound file hash; appended 30 certificates from the shared exhaustive evaluator. Full public release backstop is run separately.',archiveCount:archive.holes.length,archiveAccepted:Object.values(c.holes).filter(r=>r.allowed).length,newIds:v.holes.map(h=>h.id),bindings:c.bindings},null,2)+'\n');
console.log('Refreshed catalogue with 30 exact certificates; all existing input bindings unchanged.');
