/** Permit precisely the approved OFF deletion; every remaining permission must be exact. */
import fs from'node:fs';import assert from'node:assert/strict';import{pathToFileURL}from'node:url';
export function compareOffProjection(before,after,label){
 assert(before&&after&&typeof before==='object'&&typeof after==='object','Missing native evidence '+label);
 const off=k=>k.split('|').includes('off'),removed=Object.keys(before).filter(off),expected=Object.fromEntries(Object.entries(before).filter(([k])=>!off(k)));
 assert(!Object.keys(after).some(off),'OFF retained in '+label);assert.deepEqual(after,expected,'Non-OFF permission changed in '+label);return removed.length;
}
export function compareNative(a,b,expected){
 const removedPrimaryRows=compareOffProjection(a.rows,b.rows,'rows'),removedEntryRows=compareOffProjection(a.dogleg_entry,b.dogleg_entry,'dogleg_entry');
 assert.equal(removedPrimaryRows,expected.removedPrimaryRows);assert.equal(removedEntryRows,expected.removedEntryRows);assert.deepEqual(b.approved_recognition_support,a.approved_recognition_support,'Named approvals changed');
 assert.deepEqual(Object.keys(b.permission_surfaces).sort(),Object.keys(a.permission_surfaces).sort());const surfaceRemovals={};for(const k of Object.keys(a.permission_surfaces))surfaceRemovals[k]=compareOffProjection(a.permission_surfaces[k],b.permission_surfaces[k],k);assert.deepEqual(surfaceRemovals,expected.surfaceRemovals);
 assert.equal(a.coverage.contact,'frequency-phrases-v21');assert.equal(b.coverage.contact,'frequency-phrases-v22');assert.equal(a.coverage.scoreVersion,'combined-swow-monotone-target-norm-v20');assert.equal(b.coverage.scoreVersion,'combined-swow-monotone-target-norm-v21');
 const variable=['runtimeRoot','contact','scoreVersion',...Object.keys(expected.beforeCoverage)];assert.deepEqual(Object.fromEntries(Object.entries(a.coverage).filter(([k])=>!variable.includes(k))),Object.fromEntries(Object.entries(b.coverage).filter(([k])=>!variable.includes(k))),'Fixed native coverage changed');
 for(const[k,v]of Object.entries(expected.beforeCoverage))assert.equal(a.coverage[k],v,'Before coverage '+k);for(const[k,v]of Object.entries(expected.afterCoverage))assert.equal(b.coverage[k],v,'After coverage '+k);
 assert.equal(Object.keys(a.rows).length,a.coverage.nativePrimaryKeys);assert.equal(Object.keys(b.rows).length,b.coverage.nativePrimaryKeys);assert.equal(Object.keys(a.permission_surfaces.recognition_predictions).length,a.coverage.predictionRows);assert.equal(Object.keys(b.permission_surfaces.recognition_predictions).length,b.coverage.predictionRows);
 return{passed:true,removedPrimaryRows,removedEntryRows,surfaceRemovals,allRemainingIntrinsicPairPermissionsExact:true,beforeContact:a.coverage.contact,afterContact:b.coverage.contact,mechanicalCurveChangeTestedSeparately:true};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const read=p=>JSON.parse(fs.readFileSync(p)),expected=read(new URL('../reports/off-complete-removal-2026-12-29/deployment/approved-permission-delta.json',import.meta.url));console.log(JSON.stringify(compareNative(read(process.argv[2]),read(process.argv[3]),expected)));}
