import {spellingIdentity} from './spelling-equivalence.mjs?v=compound-v3-dec28-v1';
export const PLACEMENT_VERSION='hole-specific-outside-dogleg-v1';
export const PLACEMENT_GAP=0.00001;
// Browser-safe synchronous SHA-256: saved rule validation must complete before replay.
export function sha256(value){
 const bytes=new TextEncoder().encode(value),length=bytes.length,padded=new Uint8Array((length+9+63>>6)<<6);padded.set(bytes);padded[length]=128;
 const view=new DataView(padded.buffer);view.setUint32(padded.length-4,length*8,false);
 const h=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
 const k=new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
 const rr=(n,b)=>(n>>>b)|(n<<(32-b)),w=new Uint32Array(64);
 for(let o=0;o<padded.length;o+=64){
  for(let i=0;i<16;i++)w[i]=view.getUint32(o+4*i,false);
  for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=w[i-16]+(rr(a,7)^rr(a,18)^(a>>>3))+w[i-7]+(rr(b,17)^rr(b,19)^(b>>>10));}
  let [a,b,c,d,e,f,g,j]=h;
  for(let i=0;i<64;i++){const t1=(j+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+k[i]+w[i])>>>0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))>>>0;j=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
  [a,b,c,d,e,f,g,j].forEach((n,i)=>h[i]+=n);
 }
 return [...h].map(n=>n.toString(16).padStart(8,'0')).join('');
}
const canonical=r=>JSON.stringify([PLACEMENT_VERSION,r.hole_id,r.start,r.dogleg,r.flag,r.threshold,PLACEMENT_GAP,r.words]);
const validated=new WeakSet();
export function newDoglegPlacement({hole_id,start,dogleg,flag,threshold,words},after=0){
 const value={version:PLACEMENT_VERSION,hole_id,start,dogleg,flag,threshold,gap:PLACEMENT_GAP,words:[...new Set(words.map(spellingIdentity))].sort(),after};
 value.data=sha256(canonical(value));return placementSettings(value);
}
export function placementSettings(value){
 if(value==null)return null;
 if(validated.has(value))return value;
 const r=structuredClone(value);
 if(r.version!==PLACEMENT_VERSION||!Number.isInteger(r.after)||r.after<0||r.gap!==PLACEMENT_GAP||typeof r.hole_id!=='string'||!r.hole_id||!Number.isFinite(r.threshold)||!Array.isArray(r.words)||r.words.some(w=>typeof w!=='string'||!/^[a-z]+$/.test(w)||spellingIdentity(w)!==w)||JSON.stringify(r.words)!==JSON.stringify([...new Set(r.words)].sort())||r.data!==sha256(canonical(r)))throw Error('Invalid dogleg placement rule/data.');
 for(const k of ['start','dogleg','flag'])if(typeof r[k]!=='string'||!/^[a-z]+$/.test(r[k]))throw Error('Invalid dogleg placement endpoints.');
 Object.freeze(r.words);Object.freeze(r);validated.add(r);return r;
}
export function placementListed(game,word,through=game.history.length){
 const r=game.dogleg_placement;
 return !!r&&game.stage===0&&through>=r.after&&r.words.includes(spellingIdentity(word));
}
export function placementDestination(game,word,native,through=game.history.length){
 return placementListed(game,word,through)&&game.nativeDoglegAimInside(word,native,through)?game.threshold-PLACEMENT_GAP:native;
}
export function applyDoglegPlacement(game,word,event){
 if(!event.success||!event.inside||!placementListed(game,word))return event;
 const native_destination=event.destination,destination=game.threshold-PLACEMENT_GAP,previous_progress=game.history.findLast(h=>h.success)?.destination??game.e.cosine(game.current,game.target);
 return {...event,destination,inside:false,won:false,outcome:event.backtrack?'backtrack':event.forward?'landed':'recovery',dogleg_placement:{version:PLACEMENT_VERSION,data:game.dogleg_placement.data,hole_id:game.dogleg_placement.hole_id,word:spellingIdentity(word),native_destination,native_inside:event.inside,previous_progress,actual_forward:destination+1e-7>=previous_progress,native_pair_arrival:event.pair_arrival??null}};
}

/** Preserve a missed shot's native evidence and its stable intended map lie. */
export function projectDoglegMiss(game,word,event){
 if(event.success||!placementListed(game,word)||!game.nativeDoglegAimInside(word,event.destination))return event;
 return {...event,dogleg_aim:{destination:game.threshold-PLACEMENT_GAP,inside:false,data:game.dogleg_placement.data}};
}
