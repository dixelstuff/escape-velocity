/** Exact approved CC09–CC11 delta on frozen v11 data; no unrelated offline imports. */
import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';import assert from 'node:assert/strict';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';import contact from '../static/contact-pair-table.mjs';
import oldData from '../static/unified-pair-data-v7.mjs';import oldEntry from '../static/dogleg-entry-data-v6.mjs';
const R='reports/cc09-cc11-live-pairs-2026-12-18',D='static/combined-cleverness/data';
const read=p=>JSON.parse(fs.readFileSync(p)),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),json=x=>JSON.stringify(x,null,2)+'\n',fileSha=p=>sha(fs.readFileSync(p));
const baseline=read('reports/watched28-nr02-release-2026-12-16/membership.json');
const promotionRows=read('reports/watched28-nr02-release-2026-12-16/catalogue.json').rows;
const decisions=read(R+'/approved.json').decisions;
assert.equal(Object.keys(decisions).length,128);
assert.equal(baseline.id,oldData.id);
const membership=new Map(baseline.pairs.map(([k,g,f])=>[k,[g,f]]));
const factors={1:0,2:.125,3:.25,4:.5,5:1};
const norms=read(R+'/frozen-norms.json');
const changes=[];
for(const [key,r] of Object.entries(decisions)){
  const before=membership.get(key)??null;
  const previous=promotionRows[key];
  const human=previous?.human_evidence??norms[key];
  assert(Number.isFinite(human) && human>=0 && human<=1);
  const blockers=r.caveats.some(x=>['name_dependent','requires_unstated_word'].includes(x))?['name_or_unstated_word']:[];
  assert.equal(blockers.length,0,key);
  const after=[r.grade,r.grade>=4?3:1];
  membership.set(key,after);
  const weight=previous?.grade===r.grade && !previous.blockers.length ? previous.weight : factors[r.grade]*human;
  promotionRows[key]={grade:r.grade,weight,human_evidence:human,source_kind:previous?.source_kind??(human?'direct_human_norm':'no_direct_norm'),review_flags:[],original_review_flags:previous?.original_review_flags??[],caveats:r.caveats,blockers,locked:r.locked};
  changes.push({key,before,after,weight_before:previous?.weight??0,weight_after:weight,locked:r.locked});
}
fs.writeFileSync(R+'/delta.json',json(changes));
const config=read('static/model/config.json'),words=read('static/model/'+config.words_file),N=words.length,index=new Map();words.forEach((w,i)=>{const k=spellingIdentity(w);if(!index.has(k)||w===k&&(i<contact.baseWordCount||index.get(k)>=contact.baseWordCount))index.set(k,i);});
const compiled=[...membership].map(([key,[grade,flags]])=>{const ids=key.split('|').map(w=>index.get(w));assert(ids.every(i=>i!==undefined));return{key,packed:Math.min(...ids)*65536+Math.max(...ids),grade:grade??0,flags,weight:promotionRows[key]?.weight??0};}).sort((a,b)=>a.packed-b.packed);
const sources=['approved.json','frozen-norms.json'].map(n=>[R+'/'+n,fileSha(R+'/'+n)]);fs.writeFileSync(R+'/source-bindings.json',json(Object.fromEntries(sources)));
const id=sha(JSON.stringify({version:'unified-pairs-v8',baseline:oldData.id,sources,model:contact.model,vocabulary:contact.vocabulary,rows:compiled}));
const delta=[];let previous=0;for(const r of compiled){let value=r.packed-previous;previous=r.packed;do{const part=value%128;value=Math.floor(value/128);delta.push(part|(value?128:0));}while(value);}
const highPairs=compiled.filter(r=>r.flags&2).map(r=>[r.key,r.grade]).sort((a,b)=>a[0].localeCompare(b[0]));assert.equal(new Set(compiled.map(r=>r.packed)).size,compiled.length);
const data={version:'unified-pairs-v8',id,model:contact.model,vocabulary:contact.vocabulary,wordCount:N,pairs:compiled.length,keys:Buffer.from(delta).toString('base64'),grades:Buffer.from(compiled.map(r=>r.grade)).toString('base64'),flags:Buffer.from(compiled.map(r=>r.flags)).toString('base64'),highPairs};
fs.writeFileSync('static/unified-pair-data.mjs','// Generated exact owner-approved CC09–CC11 delta; historical data is frozen.\nexport default '+JSON.stringify(data)+';\n');
fs.writeFileSync(R+'/catalogue.json',json({version:'unified-pairs-release-v1',id,rows:promotionRows}));fs.writeFileSync(R+'/membership.json',json({id,basic_pairs:compiled.length,high_pairs:highPairs.length,pairs:compiled.map(r=>[r.key,r.grade||null,r.flags])}));
const exclusions=[];
// Preserve every prior evidence/model/geometry stream; replace promotion records only.
const releasePath='static/combined-cleverness/release.mjs';
const oldPath='static/combined-cleverness/release-v11.mjs';
const text=fs.readFileSync(oldPath,'utf8'),oldRelease=JSON.parse(text.slice(text.indexOf('Object.freeze(')+14,text.lastIndexOf(');')));
const manifest=read('static/combined-cleverness/'+oldRelease.catalogue.file),common=fs.readFileSync(D+'/'+manifest.common_tuple_asset.file),commonRows=common.readUInt32LE(4);
const promotions=new Map();for(const [key,r]of Object.entries(promotionRows)){
  const ids=key.split('|').map(w=>index.get(spellingIdentity(w))),k=Math.min(...ids)*N+Math.max(...ids),value=Buffer.alloc(9);value[0]=r.grade??0;value.writeDoubleLE(r.weight,1);promotions.set(k,value);
}
const variable=(b,at)=>{let value=0,m=1,x;do{x=b[at++];value+=(x&127)*m;m*=128;}while(x&128);return [value,at];};
const varint=(value,out)=>{while(value>=128){out.push((value%128)|128);value=Math.floor(value/128);}out.push(value);};
const write=(name,bytes)=>{const gz=zlib.gzipSync(bytes,{level:9});fs.writeFileSync(D+'/'+name,bytes);fs.writeFileSync(D+'/'+name+'.gz',gz);return {file:name,gzip:name+'.gz',bytes:bytes.length,gzip_bytes:gz.length,sha256:sha(bytes),gzip_sha256:sha(gz)};};
const unchanged=[];let deltaPairs=0;
manifest.assets=manifest.assets.map(asset=>{
  const b=fs.readFileSync(D+'/'+asset.file);assert.equal(sha(b),asset.sha256);
  const [np,n,ib,wb,kb,sb,hb,pb,bb,ub]=Array.from({length:10},(_,i)=>b.readUInt32LE(4+4*i));
  const profileEnd=44+20*np+ib+wb,keyStart=profileEnd,masksStart=keyStart+kb,swowStart=masksStart+n,humanStart=swowStart+sb,promotionStart=humanStart+hb,baseStart=promotionStart+pb,supplementStart=baseStart+bb;
  const rows=new Map();let ka=keyStart,sa=swowStart,ha=humanStart,pa=promotionStart,ba=baseStart,ua=supplementStart,k=0;
  for(let i=0;i<n;i++){
    let d;[d,ka]=variable(b,ka);k+=d;const mask=b[masksStart+i],r={};
    if(mask&1){const start=sa;let code;[code,sa]=variable(b,sa);if(code===commonRows)sa+=8;else assert(code<commonRows);r.swow=b.subarray(start,sa);}
    if(mask&2){r.human=b.subarray(ha,ha+12);ha+=12;}if(mask&4)pa+=9;
    if(mask&8)r.base=b.subarray(ba,++ba);if(mask&16)r.supplement=b.subarray(ua,++ua);rows.set(k,r);
  }
  assert.equal(ka,masksStart);assert.equal(sa,humanStart);assert.equal(ha,promotionStart);assert.equal(pa,baseStart);assert.equal(ba,supplementStart);assert.equal(ua,b.length);
  for(const[k,value]of promotions)if(Math.floor(k/N)%manifest.shards===asset.id){const r=rows.get(k)??{};r.promotion=value;rows.set(k,r);}
  for(const[k,r]of rows)if(!Object.keys(r).length)rows.delete(k);
  const keys=[],masks=[],streams={swow:[],human:[],promotion:[],base:[],supplement:[]};let previous=0;
  for(const[k,r]of [...rows].sort((a,b)=>a[0]-b[0])){varint(k-previous,keys);previous=k;let mask=0;for(const[name,bit]of [['swow',1],['human',2],['promotion',4],['base',8],['supplement',16]])if(r[name]){mask|=bit;streams[name].push(r[name]);}masks.push(mask);}
  const profile=b.subarray(44,profileEnd),parts=Object.fromEntries(Object.entries(streams).map(([name,values])=>[name,Buffer.concat(values)]));
  for(const [name,start,end]of [['swow',swowStart,humanStart],['human',humanStart,promotionStart],['base',baseStart,supplementStart],['supplement',supplementStart,b.length]])assert.deepEqual(parts[name],b.subarray(start,end));
  const head=Buffer.alloc(44);head.write('WGC1');[np,rows.size,ib,wb,keys.length,...['swow','human','promotion','base','supplement'].map(k=>parts[k].length)].forEach((v,i)=>head.writeUInt32LE(v,4+4*i));
  const bytes=Buffer.concat([head,profile,Buffer.from(keys),Buffer.from(masks),parts.swow,parts.human,parts.promotion,parts.base,parts.supplement]);
  unchanged.push({id:asset.id,profiles:sha(profile),swow:sha(parts.swow),human:sha(parts.human),historical_dictionary_evidence:sha(Buffer.concat([parts.base,parts.supplement]))});deltaPairs+=rows.size-n;
  if(sha(bytes)===asset.sha256)return asset;
  return {...asset,...write('chunk-'+String(asset.id).padStart(3,'0')+'-unified-v12.bin',bytes)};
});
const sorted=[...promotions].sort((a,b)=>a[0]-b[0]),view=Buffer.alloc(8+13*sorted.length);view.write('WPP1');view.writeUInt32LE(sorted.length,4);sorted.forEach(([k,v],i)=>{view.writeUInt32LE(k,8+13*i);v.copy(view,12+13*i);});
manifest.promotion_asset=write('promotion-view-unified-v12.bin',view);manifest.counts.pairs+=deltaPairs;manifest.counts.selected_promotion=promotions.size;
manifest.counts.unknown_promotion=Object.values(promotionRows).filter(r=>r.grade===null).length;
manifest.reviewed_catalogue={version:'unified-pairs-v8',id,source_sha256:fileSha(R+'/catalogue.json'),unknown_grade_encoding:0};
const mf='manifest-unified-v12.json';fs.writeFileSync(D+'/'+mf,json(manifest));
const release={...oldRelease,pair_release_report:R,score_version:'combined-swow-monotone-target-norm-v12',report_version:'live-combined-cleverness-v12',
  catalogue:{file:'data/'+mf,sha256:fileSha(D+'/'+mf)},reviewed_pairs:promotions.size,positive_pairs:Object.values(promotionRows).filter(r=>r.weight>0).length,pair_catalogue_id:id,pair_version:data.version};
delete release.release_sha256;release.release_sha256=sha(JSON.stringify(release));
fs.writeFileSync(releasePath,'// Generated from the unified frozen pair release.\nexport const RELEASE=Object.freeze('+JSON.stringify(release)+');\n');
// All previous scoring releases remain frozen.
fs.writeFileSync(R+'/build.json',json({id,release,basic_pairs:compiled.length,high_pairs:highPairs.length,promotion_rows:promotions.size,exclusions,
  unchanged_evidence_streams:unchanged,data_module_sha256:fileSha('static/unified-pair-data.mjs'),scoring_catalogue_sha256:fileSha(R+'/catalogue.json'),source_bindings_sha256:fileSha(R+'/source-bindings.json')}));
console.log({basic:compiled.length,high:highPairs.length,reviewed:promotions.size,positive:release.positive_pairs,excluded_high:exclusions.length,id});


const ep=Object.entries(promotionRows).filter(([,r])=>r.grade>=2&&!r.blockers.length).map(([k,r])=>[k,r.grade]);
const payload={version:'setup-earned-entry-data-v7',source:id,words:oldEntry.words,pairs:ep.sort((a,b)=>a[0].localeCompare(b[0])),bindings:{approved_sha256:fileSha(R+'/approved.json')}};
const entry={...payload,id:sha(JSON.stringify(payload))};
fs.writeFileSync('static/dogleg-entry-data.mjs','// Versioned entry permissions.\nexport default '+JSON.stringify(entry)+';\n');
