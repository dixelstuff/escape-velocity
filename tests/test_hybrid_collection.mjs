import {excludedFromHoleSelection,withdrawnHoleIds} from '../static/hole-selection-exclusions.mjs';
import assert from 'node:assert/strict';import fs from 'node:fs';
import {dailyManifest as published} from '../static/public-manifest.mjs';
import {dailyManifest as archive} from '../static/daily-manifest.mjs';
import {hybridCatalogue,certifiedCollection,certifiedDefinition} from '../static/hybrid-arrival-collection.mjs';
import {adminHoleOrder} from '../static/admin-hole-order.mjs';
import {validHybridCertificate,HYBRID_POLICY_VERSION} from '../static/hybrid-arrival-policy.mjs';
const before=JSON.parse(fs.readFileSync('reports/hybrid-arrival-release/previous-public.json')),expected=before.holes.filter(h=>hybridCatalogue.holes[h.id]?.allowed).map(h=>h.id);
const initialIds=JSON.parse(fs.readFileSync('reports/hybrid-arrival-release/initial-public-ids.json'));
assert.deepEqual(initialIds,expected);assert.equal(initialIds.length,746,'Historical initial release, independent of later batch curation');
assert.equal(published.hybridPolicy,HYBRID_POLICY_VERSION);assert.equal(new Set(published.holes.map(h=>h.id)).size,published.holes.length);assert.ok(published.holes.some(h=>h.id===published.entryHoleId));assert.deepEqual(certifiedCollection(published),{...published,holes:published.holes.filter(h=>!excludedFromHoleSelection(h))});
for(const h of published.holes){const c=hybridCatalogue.holes[h.id];assert.ok(validHybridCertificate(c,h.settings));assert.deepEqual(h.settings.dogleg_finish_rule,c.rule);assert.deepEqual(h.settings.waypoint,archive.holes.find(a=>a.id===h.id).settings.waypoint);}
const changed=structuredClone(published);changed.holes[0].settings.dogleg_finish_rule.threshold+=.01;assert.equal(certifiedCollection(changed).holes.some(h=>h.id===changed.holes[0].id),false,'Browser fallback excludes a wrong-threshold definition');
const selected=certifiedCollection(published),admin=adminHoleOrder(archive,selected);assert.deepEqual(admin.holes.slice(0,selected.holes.length),selected.holes);assert.equal(admin.holes.length,published.selectionPolicy?selected.holes.length:Object.entries(hybridCatalogue.holes).filter(([id,c])=>c.allowed&&!withdrawnHoleIds.includes(id)).length);
for(const old of before.holes.filter(h=>!expected.includes(h.id))){assert.ok(archive.holes.some(h=>h.id===old.id));assert.equal(certifiedDefinition(old),null);assert.equal(admin.holes.some(h=>h.id===old.id),false);}
const brief=fs.readFileSync('LEVEL_DESIGN.md','utf8');assert.ok(brief.includes('M ≥ 0.50'));assert.ok(brief.includes('max(0.40, M + 0.01)'));assert.ok(brief.includes('build-hybrid-arrival.mjs --check'));
console.log('Hybrid collection passed: complete public/admin eligibility, fixed thresholds, preserved IDs/archive, wrong-rule fallback and mandatory design brief.');
