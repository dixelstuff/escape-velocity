/** Frozen gzip must survive compressor-version differences without accepting changed assets. */
import fs from'node:fs';import zlib from'node:zlib';import assert from'node:assert/strict';import{createHash}from'node:crypto';import{RELEASE}from'../static/combined-cleverness/release.mjs';
if(RELEASE.app_word_removal){await import('./test_off_removed_gzip.mjs');}else{
const prefix='static/combined-cleverness/recognition/',binding=RELEASE.recognition_experiment.binding,raw=fs.readFileSync(prefix+binding.file),original=fs.readFileSync(prefix+binding.gzip),read=fs.readFileSync,gzip=zlib.gzipSync,localeCompare=String.prototype.localeCompare,args=[...process.argv],alternate=gzip(raw,{level:1}),sha=b=>createHash('sha256').update(b).digest('hex');assert(!alternate.equals(original));assert(zlib.gunzipSync(alternate).equals(raw));
const frozenRelease=RELEASE.outgoing_support_policy?read('static/combined-cleverness/release-v20.mjs'):read('static/combined-cleverness/release.mjs');
console.log('Frozen asset verifier runtime',{node:process.versions.node,zlib:process.versions.zlib,icu:process.versions.icu});
process.argv.push('--check');String.prototype.localeCompare=()=>{throw Error('Frozen pair order must not depend on host locale');};let recompressions=0;zlib.gzipSync=()=>{recompressions++;throw Error('Frozen check must not invoke the local compressor');};
try{
 // Reproduce the exact frozen NR05 release snapshot; the current mechanics metadata is independently bound.
 fs.readFileSync=(file,...options)=>String(file)==='static/combined-cleverness/release.mjs'?frozenRelease:read(file,...options);
 await import('../scripts/build-nr05-scoring.mjs?portable-frozen-check');assert.equal(recompressions,0);
 const bad=Buffer.from(original);bad[Math.floor(bad.length/2)]^=1;fs.readFileSync=(file,...options)=>String(file)===prefix+binding.gzip?bad:read(file,...options);
 await assert.rejects(import('../scripts/build-nr05-scoring.mjs?corrupt-gzip-control'));
 fs.readFileSync=(file,...options)=>String(file)===prefix+binding.gzip?alternate:read(file,...options);
 await assert.rejects(import('../scripts/build-nr05-scoring.mjs?changed-frozen-stream-control'),error=>{assert.match(error.message,/Stale generated artifact .*binding.mjs/);assert(error.message.length<500,'Integrity failure must use a bounded diagnostic');return true;});
}finally{fs.readFileSync=read;zlib.gzipSync=gzip;String.prototype.localeCompare=localeCompare;process.argv.splice(0,process.argv.length,...args);}
assert.equal(sha(fs.readFileSync(prefix+binding.gzip)),binding.gzip_sha256);assert(fs.readFileSync(prefix+binding.file).equals(raw));console.log('Frozen asset check is compressor-independent; corrupt data and rebinding an alternate gzip stream are rejected with bounded diagnostics.');

}
