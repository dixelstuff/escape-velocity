/** Publication gate: a preview may exist with unresolved holes; deployment may not. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
import {UNIFIED_PAIR_ID,UNIFIED_PAIR_VERSION} from '../static/unified-pairs.mjs';
import {dailyManifest} from '../static/public-manifest.mjs';
import {dailyManifest as archiveManifest} from '../static/daily-manifest.mjs';
import {adminHoleOrder} from '../static/admin-hole-order.mjs';
import {certifiedCollection} from '../static/hybrid-arrival-collection.mjs';
import {isRetiredHole} from '../static/hole-retirement.mjs';
import {RELEASE} from '../static/combined-cleverness/release.mjs';
if(fs.existsSync('reports/cc-pair-release-2026-12-16/rollback-activation.json')){await import('./verify-cc-pair-rollback.mjs');process.exit(0);}
if(fs.existsSync('reports/gp-pair-data-release-2026-12-13/rollback-activation.json')){await import('./verify-gp-pair-rollback.mjs');process.exit(0);}
if(fs.existsSync('reports/hole-certification/current.json')&&JSON.parse(fs.readFileSync('reports/hole-certification/current.json')).mode==='breadth-selection-v1'){await import('./verify-breadth-selection.mjs');process.exit(0);}
if(RELEASE.score_version==='combined-swow-monotone-target-norm-v11'){await import('./verify-watched28-nr02-release.mjs');process.exit(0);}
if(RELEASE.linguistic_policy){await import('./verify-joint-cleverness-release.mjs');process.exit(0);}
if(RELEASE.pair_release_report){await import('./verify-pair-data-release.mjs');process.exit(0);}
const R='reports/graded-pairs-refresh-2026-12-11',read=p=>JSON.parse(fs.readFileSync(p)),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const pointer=fs.existsSync('reports/hole-certification/current.json')?read('reports/hole-certification/current.json'):null,certRoot=pointer?.certificationRoot??R,entryRoot=pointer?.entryRoot??'reports/setup-earned-entry-release-2026-12-11';
const freeze=read(R+'/freeze.json'),build=read(R+'/build.json'),cert=read(certRoot+'/certification.json');
for(const[k,r]of Object.entries(freeze.files))assert.equal(sha(R+'/freeze/'+k),r.sha256,'Frozen evidence changed');
assert.equal(build.id,UNIFIED_PAIR_ID);assert.equal(RELEASE.pair_catalogue_id,UNIFIED_PAIR_ID);assert.equal(sha(UNIFIED_PAIR_VERSION==='unified-pairs-v2'?'static/unified-pair-data-v2.mjs':'static/unified-pair-data.mjs'),build.data_module_sha256);assert.equal(sha(R+'/freeze.json'),build.freeze_sha256);assert.deepEqual(build.release,RELEASE);
for(const[p,h]of Object.entries(cert.bindings))assert.equal(sha(p),h,'Certification stale: '+p);
assert.equal(cert.partial,false);assert.equal(cert.holes,certifiedCollection(dailyManifest).holes.length);assert.equal(cert.vocabulary,38128);assert.equal(cert.total_enumerated,cert.holes*cert.vocabulary);
const archive=read(certRoot+'/certification-archive.json'),publicIds=new Set(certifiedCollection(dailyManifest).holes.map(h=>h.id));for(const[p,h]of Object.entries(archive.bindings))assert.equal(sha(p),h,'Archive certification stale: '+p);assert.equal(archive.partial,false);assert.equal(archive.holes,adminHoleOrder(archiveManifest,certifiedCollection(dailyManifest)).holes.filter(h=>!publicIds.has(h.id)&&!isRetiredHole(h)).length);assert.equal(archive.total_enumerated,archive.holes*archive.vocabulary);
assert.equal(archive.conflicts.length,0,'Admin archive arrival decision required.');assert.equal(archive.endpoint_changes.length,0,'Admin archive endpoint decision required.');
assert.equal(cert.conflicts.length,0,'Retained-hole arrival decision required; do not change thresholds automatically.');
assert.equal(cert.endpoint_changes.length,0,'New direct endpoint connection requires hole review.');
const tests=read(R+'/unified-tests.json');assert.equal(tests.basic,build.basic_pairs);assert.equal(tests.high,build.high_pairs);assert.equal(tests.reviewed,RELEASE.reviewed_pairs);assert.equal(tests.positive,RELEASE.positive_pairs);
const entry=read(entryRoot+'/complete-audit.json');for(const[p,h]of Object.entries(entry.bindings))assert.equal(sha(p),h,'Entry audit stale: '+p);assert.equal(entry.activeHoles,cert.holes);assert.equal(entry.completeVocabulary,38128);assert.equal(entry.totalWordsConsidered,cert.holes*38128);assert.equal(entry.directAlbatrosses,0);assert.equal(entry.allSavedMThresholdsPreserved,true);assert.equal(entry.historical.errors.length,0);
console.log('Unified release freeze, runtime/scoring bindings and complete retained-hole certification passed.');
