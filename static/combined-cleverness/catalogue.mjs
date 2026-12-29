import {pairMembershipExcluded} from '../pair-membership-exclusions.mjs?v=off-removed-dec29-v1';
/** Shared, versioned evidence catalogue. Gameplay allowances remain frozen in their existing view. */
import {AssociationStore as BaseStore} from './association-store.mjs?v=off-removed-dec29-v1';
import {spellingIdentity} from '../spelling-equivalence.mjs?v=compound-v3-dec28-v1';
const hash=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
const magic=(v,text)=>{if(new TextDecoder().decode(new Uint8Array(v.buffer,v.byteOffset,4))!==text)throw Error('Invalid '+text+' data');};
const variable=(v,offset)=>{let value=0,multiplier=1,byte;do{byte=v.getUint8(offset++);value+=(byte&127)*multiplier;multiplier*=128;}while(byte&128);return [value,offset];};
const find=(key,count,read)=>{let lo=0,hi=count-1;while(lo<=hi){const mid=(lo+hi)>>>1,value=read(mid);if(value===key)return mid;if(value<key)lo=mid+1;else hi=mid-1;}return -1;};
function fingerprint(words){let h=2166136261;for(const word of words){for(let i=0;i<word.length;i++)h=Math.imul(h^word.charCodeAt(i),16777619)>>>0;h=Math.imul(h^10,16777619)>>>0;}return h.toString(16).padStart(8,'0');}
/** Small synchronous lookup provider after loading its one early asset. */
export class GameplayEvidence{
 constructor(bytes,bindings){
  const v=new DataView(bytes);magic(v,'WPC1');this.bindings=bindings;this.models=new WeakMap();
  const n=v.getUint32(8,true),keyBytes=v.getUint32(12,true),frequencyBytes=v.getUint32(16,true);this.keys=new Uint32Array(n);let at=20,key=0;
  if(v.getUint32(4,true)!==bindings.wordCount||frequencyBytes!==2*bindings.wordCount||20+keyBytes+n+frequencyBytes!==bytes.byteLength)throw Error('Gameplay evidence binding/length mismatch');
  for(let i=0;i<n;i++){let delta;[delta,at]=variable(v,at);key+=delta;this.keys[i]=key;}
  if(at!==20+keyBytes)throw Error('Gameplay key stream mismatch');this.roles=new Uint8Array(bytes,at,n);this.frequencies=new DataView(bytes,at+n,frequencyBytes);
 }
 bindModel(words){
  let index=this.models.get(words);if(index)return index;
  const binding=this.bindings.compatibleVocabularies.find(b=>b.wordCount===words.length);if(!binding)return null;
  if(fingerprint(words)!==binding.vocabulary)throw Error('Gameplay evidence vocabulary mismatch');
  index=new Map();words.forEach((word,i)=>{const id=spellingIdentity(word);if(!index.has(id)||word===id&&(i<this.bindings.baseWordCount||index.get(id)>=this.bindings.baseWordCount))index.set(id,i);});this.models.set(words,index);return index;
 }
 frequency(word,words){const id=this.bindModel(words)?.get(spellingIdentity(word));return id==null?null:this.frequencies.getUint16(2*id,true)/100;}
 rolesFor(a,b,words){const index=this.bindModel(words),x=index?.get(spellingIdentity(a)),y=index?.get(spellingIdentity(b));if(x==null||y==null||x===y)return 0;const key=Math.min(x,y)*65536+Math.max(x,y),i=find(key,this.keys.length,i=>this.keys[i]);return i<0?0:this.roles[i];}
 contactPairFlags(a,b,words){return this.rolesFor(a,b,words)&31;}
 recognizedContactPairFlags(a,b,words){return this.rolesFor(a,b,words)>>>5;}
}
export class SharedEvidenceStore extends BaseStore{
 constructor(url,options={}){super(url,options);this.pairVersion=options.pairVersion??null;}
 excluded(a,b){return pairMembershipExcluded(a,b,this.pairVersion);}
 excludedNumeric(key){return this.excluded(this.words[Math.floor(key/this.manifest.vocabulary)],this.words[key%this.manifest.vocabulary]);}
 async inflate(asset){
  let bytes;if(typeof DecompressionStream==='function'){
   const compressed=await this.bytes(new URL(asset.gzip,this.url),asset.gzip_sha256);bytes=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(await hash(bytes)!==asset.sha256)throw Error('Shared evidence decoded hash mismatch');
  }else bytes=await this.bytes(new URL(asset.file,this.url),asset.sha256);
  this.metrics.decoded_bytes+=bytes.byteLength;return bytes;
 }
 async init(words=null){
  await super.init(words);if(this.manifest.version!=='shared-word-evidence-v1')throw Error('Wrong shared evidence format');
  if(this.manifest.asset_format==='indexed-shards-v1')this.manifest.assets=this.manifest.assets.map((a,id)=>{const file='chunk-'+String(id).padStart(3,'0')+'.bin';return {id,file,gzip:file+'.gz',bytes:a[0],gzip_bytes:a[1],sha256:a[2]};});
  // Rich graph data is loaded only if association/scoring is requested.
  return this;
 }
 async commonTuples(){return this.commonTask??=(async()=>{const bytes=await this.inflate(this.manifest.common_tuple_asset),v=new DataView(bytes);magic(v,'DTC1');this.commonRows=v.getUint32(4,true);if(bytes.byteLength!==12+8*this.commonRows)throw Error('Invalid common tuples');return this.common=v;})().catch(error=>{this.commonTask=null;throw error;});}
 async gameplay(){return this.gameplayTask??=(async()=>new GameplayEvidence(await this.inflate(this.manifest.gameplay_asset),this.manifest.contact_bindings))();}
 async promotions(){return this.promotionTask??=(async()=>{
  const bytes=await this.inflate(this.manifest.promotion_asset),v=new DataView(bytes);magic(v,'WPP1');const n=v.getUint32(4,true);if(bytes.byteLength!==8+13*n)throw Error('Invalid promotion view');const rows={};
  for(let i=0;i<n;i++){const at=8+13*i,key=v.getUint32(at,true),a=this.words[Math.floor(key/this.manifest.vocabulary)],b=this.words[key%this.manifest.vocabulary];if(!this.excluded(a,b))rows[[a,b].sort().join('|')]={grade:v.getUint8(at+4)||null,weight:v.getFloat64(at+5,true)};}return rows;
 })().catch(error=>{this.promotionTask=null;throw error;});}
 async pairEvidence(a,b){const x=this.id(a),y=this.id(b);if(x===undefined||y===undefined)return undefined;const key=Math.min(x,y)*this.manifest.vocabulary+Math.max(x,y);return (await this.chunk(Math.min(x,y)%this.manifest.shards)).pairs.get(key);}
 async chunk(id){
  if(this.cache.has(id)){const task=this.cache.get(id);this.cache.delete(id);this.cache.set(id,task);return task;}
  const task=(async()=>{
   await this.commonTuples();const bytes=await this.inflate(this.manifest.assets[id]),started=performance.now(),v=new DataView(bytes);magic(v,'WGC1');
   const np=v.getUint32(4,true),n=v.getUint32(8,true),ib=v.getUint32(12,true),wb=v.getUint32(16,true),kb=v.getUint32(20,true),sb=v.getUint32(24,true),hb=v.getUint32(28,true),pb=v.getUint32(32,true),bb=v.getUint32(36,true),ub=v.getUint32(40,true);
   const profileStart=44,idStart=profileStart+20*np,weightStart=idStart+ib,keysStart=weightStart+wb,masksStart=keysStart+kb,swowStart=masksStart+n,humanStart=swowStart+sb,promotionStart=humanStart+hb,baseStart=promotionStart+pb,supplementStart=baseStart+bb;
   if(supplementStart+ub!==bytes.byteLength)throw Error('Shared evidence length mismatch');
   const skip=(offset,n)=>{for(let i=0;i<n;i++)while(v.getUint8(offset++)&128){}return offset;};
   const decode=(ia,wa,n)=>{const ids=new Uint32Array(n),weights=new Uint16Array(n);let previousId=0,previousWeight=0;for(let i=0;i<n;i++){let d;[d,ia]=variable(v,ia);previousId+=d;ids[i]=previousId;[d,wa]=variable(v,wa);previousWeight+=(d&1)?-(d+1)/2:d/2;if(previousWeight<0||previousWeight>65535)throw Error('Invalid profile weight');weights[i]=previousWeight;}return {length:n,ids,weights,scale:65535};};
   const profiles=new Map();let ia=idStart,wa=weightStart;
   for(let i=0;i<np;i++){
    const at=profileStart+20*i,key=v.getUint16(at,true),flags=v.getUint8(at+2),outmass=v.getUint32(at+4,true),inmass=v.getUint32(at+8,true),no=v.getUint32(at+12,true),ni=v.getUint32(at+16,true),outId=ia,outWeight=wa;
    ia=skip(ia,no);wa=skip(wa,no);const inId=ia,inWeight=wa;ia=skip(ia,ni);wa=skip(wa,ni);let out,incoming;
    profiles.set(key,{flags,outmass,inmass,get out(){return out??=decode(outId,outWeight,no);},get incoming(){return incoming??=decode(inId,inWeight,ni);}});
   }
   if(ia!==weightStart||wa!==keysStart)throw Error('Profile stream mismatch');
   const keys=new Uint32Array(n),masks=new Uint8Array(bytes,masksStart,n),so=new Int32Array(n).fill(-1),ho=new Int32Array(n).fill(-1),po=new Int32Array(n).fill(-1),base=new Uint8Array(n),supplement=new Uint8Array(n);let ka=keysStart,sa=swowStart,ha=humanStart,pa=promotionStart,ba=baseStart,ua=supplementStart,key=0;
   for(let i=0;i<n;i++){
    let d;[d,ka]=variable(v,ka);key+=d;keys[i]=key;const mask=masks[i];if(!mask||(mask&~31))throw Error('Invalid evidence mask');
    if(mask&1){let code;[code,sa]=variable(v,sa);if(code<this.commonRows)so[i]=-code-2;else if(code===this.commonRows){so[i]=sa;sa+=8;}else throw Error('Invalid tuple code');}
    if(mask&2){ho[i]=ha;ha+=12;}if(mask&4){po[i]=pa;pa+=9;}if(mask&8)base[i]=v.getUint8(ba++);if(mask&16)supplement[i]=v.getUint8(ua++);
   }
   if(ka!==masksStart||sa!==humanStart||ha!==promotionStart||pa!==baseStart||ba!==supplementStart||ua!==bytes.byteLength)throw Error('Pair stream mismatch');
   const locate=key=>find(key,n,i=>keys[i]);
   const direct={get:key=>{const i=locate(key);if(i<0||!(masks[i]&1))return undefined;const offset=so[i],view=offset<0?this.common:v,at=offset<0?12+8*(-offset-2):offset;return {r1:view.getUint8(at),r123:view.getUint8(at+1),secondary:view.getUint8(at+2),p1:view.getUint8(at+3)/view.getUint8(at+4),p123:view.getUint8(at+5)/view.getUint16(at+6,true)};}};
   const normAt=i=>{const mask=masks[i],at=ho[i];if(!(mask&26))return undefined;return {flags:Number(!!(mask&24))+2*Number(!!(mask&2)),known:at<0?0:v.getUint16(at,true),total:at<0?0:v.getUint16(at+2,true),wilson:at<0?0:v.getFloat64(at+4,true)};};
   const norms={get:key=>{if(this.excludedNumeric(key))return undefined;const i=locate(key);return i<0?undefined:normAt(i);}};
   const pairs={get:key=>{const i=locate(key);if(i<0)return undefined;if(this.excludedNumeric(key))return {swow:direct.get(key),recognition:undefined,promotion:undefined,baseContactFlags:undefined,supplementContactFlags:undefined,arrivalPermission:undefined};const mask=masks[i],p=po[i];return {swow:direct.get(key),recognition:(mask&2)?normAt(i):undefined,promotion:p<0?undefined:{grade:v.getUint8(p)||null,weight:v.getFloat64(p+1,true)},baseContactFlags:(mask&8)?base[i]:undefined,supplementContactFlags:(mask&16)?supplement[i]:undefined,arrivalPermission:undefined};}};
   this.metrics.parse_ms+=performance.now()-started;return {profiles,direct,norms,pairs};
  })();this.cache.set(id,task);while(this.cache.size>this.maxChunks)this.cache.delete(this.cache.keys().next().value);
  try{return await task;}catch(error){if(this.cache.get(id)===task)this.cache.delete(id);throw error;}
 }
}
