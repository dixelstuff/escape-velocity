import {isRemovedWord,OFF_REMOVAL_VERSION} from '../off-removal.mjs?v=off-removed-dec29-v1';
import {spellingIdentity} from '../spelling-equivalence.mjs?v=compound-v3-dec28-v1';
const digest=async data=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(n=>n.toString(16).padStart(2,'0')).join('');
const zero={flags:0,outmass:0,inmass:0,out:[],incoming:[]};
function overlap(a,b){let i=0,j=0,sum=0;while(i<a.length&&j<b.length){if(a.ids[i]<b.ids[j])i++;else if(a.ids[i]>b.ids[j])j++;else{sum+=(a.weights[i++]/a.scale)*(b.weights[j++]/b.scale);}}return sum;}
export class AssociationStore{
 constructor(manifestURL,{fetcher=(input,init)=>fetch(input,init),maxChunks=64,manifestSha=null}={}){this.url=new URL(manifestURL,import.meta.url);this.url.searchParams.set('word_policy',OFF_REMOVAL_VERSION);this.fetcher=fetcher;this.maxChunks=maxChunks;this.manifestSha=manifestSha;this.cache=new Map();this.metrics={requests:0,download_bytes:0,decoded_bytes:0,parse_ms:0};}
 async bytes(url,hash){const response=await this.fetcher(url);if(!response.ok)throw Error('Cleverness asset fetch '+response.status);const bytes=await response.arrayBuffer();this.metrics.requests++;this.metrics.download_bytes+=bytes.byteLength;if(hash&&await digest(bytes)!==hash)throw Error('Cleverness asset hash mismatch: '+url);return bytes;}
 async init(words=null){
  this.manifest=JSON.parse(new TextDecoder().decode(await this.bytes(this.url,this.manifestSha)));
  if(this.manifest.version!=='shared-word-evidence-v1'||this.manifest.research_only||!this.manifest.product_redistribution_cleared)throw Error('Unexpected release evidence manifest');
  if(!words)words=JSON.parse(new TextDecoder().decode(await this.bytes(new URL(this.manifest.words_file,this.url),this.manifest.words_sha256)));
  else if(await digest(new TextEncoder().encode(JSON.stringify(words)))!==this.manifest.words_sha256)throw Error('Supplied vocabulary bytes must match frozen vocabulary');
  this.words=words;this.index=new Map(words.map((w,i)=>[w,i]));return this;
 }
 id(word){if(isRemovedWord(word))return undefined;const canonical=spellingIdentity(word.toLowerCase());return this.index.get(canonical)??this.index.get(word.toLowerCase());}
 async pairFeatures(a,b,cosine,currentConfidence){
  const ai=this.id(a),bi=this.id(b),m=this.manifest;let aa=zero,bb=zero,d=null,n=null;
  if(ai!==undefined&&bi!==undefined){
   const ca=await this.chunk(ai%m.shards),cb=ai%m.shards===bi%m.shards?ca:await this.chunk(bi%m.shards);
   aa=ca.profiles.get(ai)??zero;bb=cb.profiles.get(bi)??zero;const key=Math.min(ai,bi)*m.vocabulary+Math.max(ai,bi),source=ai<=bi?ca:cb;d=source.direct.get(key);n=source.norms.get(key);
  }else{
   if(ai!==undefined)aa=(await this.chunk(ai%m.shards)).profiles.get(ai)??zero;
   if(bi!==undefined)bb=(await this.chunk(bi%m.shards)).profiles.get(bi)??zero;
  }
  const hasNorm=!!(n?.flags&2),beta=hasNorm?(n.known+1)/(n.total+2):0;
  const f={cosine,cosine_squared:cosine*cosine,current_confidence:currentConfidence,dictionary_pair:Number(!!(n?.flags&1)),norm_available:Number(hasNorm),norm_beta:beta,norm_recognition:hasNorm?n.known/n.total:0,norm_wilson_lower:hasNorm?n.wilson:0,norm_log_n:hasNorm?Math.log1p(Math.min(n.total,50))/Math.log(51):0,cosine_times_norm:cosine*beta};
  for(const [tag,flag,count,prob]of [['r1',1,d?.r1??0,d?.p1??0],['r123',2,d?.r123??0,d?.p123??0]]){
   const prefix='swow_'+tag;Object.assign(f,{[prefix+'_cue_any']:Number(!!((aa.flags|bb.flags)&flag)),[prefix+'_cue_both']:Number(!!(aa.flags&flag)&&!!(bb.flags&flag)),[prefix+'_observed']:Number(count>0),[prefix+'_max_probability']:prob,[prefix+'_participant_fraction']:count/100,[prefix+'_log_count']:Math.log1p(count)/Math.log(101)});
  }
  f.swow_secondary_fraction=(d?.secondary??0)/100;
  for(const [label,field,mass]of [['outgoing','out','outmass'],['incoming','incoming','inmass']]){
   const av=aa[field],bv=bb[field];Object.assign(f,{['swow_'+label+'_both_available']:Number(!!av.length&&!!bv.length),['swow_'+label+'_cosine']:av.length&&bv.length?overlap(av,bv):0,['swow_'+label+'_log_mass_min']:Math.log1p(Math.min(aa[mass],bb[mass])),['swow_'+label+'_log_mass_max']:Math.log1p(Math.max(aa[mass],bb[mass]))});
  }
  return f;
 }
}
