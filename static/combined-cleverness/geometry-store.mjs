/** Minimal lossless scoring geometry; never used for shot mechanics. */
const digest=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function checkedBytes(url,hash,fetcher=fetch){const r=await fetcher(url);if(!r.ok)throw Error('Cleverness data could not load (HTTP '+r.status+').');const bytes=await r.arrayBuffer();if(await digest(bytes)!==hash)throw Error('Cleverness data integrity mismatch.');return bytes;}
export class MinimalGeometryStore{
 constructor(binding,{base=new URL('./',import.meta.url),fetcher=(...args)=>fetch(...args),maxShards=16}={}){this.binding=binding;this.base=base;this.fetcher=fetcher;this.maxShards=maxShards;this.shards=new Map();this.pending=new Map();this.checkedModels=new WeakSet();this.loaded_bytes=0;}
 async initialise(){
  if(!this.loading)this.loading=(async()=>{const url=new URL(this.binding.file,this.base),bytes=await checkedBytes(url,this.binding.sha256,this.fetcher),m=JSON.parse(new TextDecoder().decode(bytes));
   if(m.version!=='score-geometry-minimal-v1'||m.model_sha!==this.binding.model_sha||m.record_bytes!==33)throw Error('Cleverness geometry model mismatch.');this.manifest=m;this.assetBase=url;return m;
  })().catch(e=>{this.loading=null;throw e;});return this.loading;
 }
 async shard(id){
  const m=await this.initialise();if(this.shards.has(id)){const s=this.shards.get(id);this.shards.delete(id);this.shards.set(id,s);return s;}
  if(!this.pending.has(id))this.pending.set(id,(async()=>{
   const a=m.files[id];if(!a)throw Error('Geometry shard out of range.');let bytes;
   if(typeof DecompressionStream==='function'){
    const r=await this.fetcher(new URL(a.gzip,this.assetBase));if(!r.ok)throw Error('Cleverness geometry could not load.');const compressed=await r.arrayBuffer();this.loaded_bytes+=compressed.byteLength;
    bytes=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(await digest(bytes)!==a.sha256)throw Error('Geometry integrity mismatch.');
   }else{bytes=await checkedBytes(new URL(a.file,this.assetBase),a.sha256,this.fetcher);this.loaded_bytes+=bytes.byteLength;}
   const v=new DataView(bytes);if(new TextDecoder().decode(new Uint8Array(bytes,0,4))!=='WGM1'||v.getUint32(4,true)!==a.start||v.getUint32(8,true)!==a.count||bytes.byteLength!==12+33*a.count)throw Error('Invalid geometry shard.');
   const result={view:v,start:a.start};this.shards.set(id,result);while(this.shards.size>this.maxShards)this.shards.delete(this.shards.keys().next().value);return result;
  })().finally(()=>this.pending.delete(id)));return this.pending.get(id);
 }
 async forWords(e,words){
  const m=await this.initialise();if(e.words.length!==m.vocabulary||e.dimensions!==m.dimensions)throw Error('Geometry vocabulary mismatch.');
  if(!this.checkedModels.has(e)){if(await digest(new TextEncoder().encode(e.words.join('\0')))!==m.word_order_sha256)throw Error('Geometry word order mismatch.');this.checkedModels.add(e);}
  const rows=await Promise.all([...new Set(words)].map(async word=>{const index=e.index.get(word);if(index==null)throw Error('Unknown geometry word.');const {view:v,start}=await this.shard(Math.floor(index/m.shard_size)),at=12+33*(index-start),labels=Array.from({length:200},(_,j)=>(v.getUint8(at+8+(j>>>3))>>>(j&7))&1);return [word,{index,word,hub:v.getFloat32(at,true),neighbour_fingerprint:v.getUint32(at+4,true),scales:[{k:200,partition:{labels,representatives:[[],[]]}}]}];}));return new Map(rows);
 }
}
