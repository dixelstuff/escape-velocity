/** Frozen curation tests bind the preceding published pair revision; current release has its own scope gate. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';
const R='reports/pair-data-release-2026-12-12',proof=JSON.parse(fs.readFileSync(R+'/baseline-bindings.json'));
export function publishedPairBaselineBytes(path){const file=R+'/baseline-runtime/'+path,bytes=fs.readFileSync(file);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),proof.files[path],'Frozen published source drift: '+path);return bytes;}
