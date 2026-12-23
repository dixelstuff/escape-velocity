/** Complete finite permission-table export; raw semantic/SWOW associations are not pair permissions. */
import fs from 'node:fs';import path from 'node:path';import{pathToFileURL}from'node:url';
const root=path.resolve(process.argv[2]??'.'),output=process.argv[3],url=p=>pathToFileURL(path.join(root,p)),imp=p=>import(url(p));
const [{loadResearchModel},contact,unified,arrival,entry,{SharedEvidenceStore},{recognitionScoring},{loadRecognitionPredictions},{RELEASE}]=await Promise.all(['scripts/cleverness-research-utils.mjs','static/contact-adjustments.mjs','static/unified-pairs.mjs','static/arrival-pairs.mjs','static/dogleg-entry.mjs','static/combined-cleverness/catalogue.mjs','static/combined-cleverness/recognition/scoring.mjs','static/combined-cleverness/recognition/catalogue.mjs','static/combined-cleverness/release.mjs'].map(imp));
const {e}=loadResearchModel(),index=contact.bindContactModel(e),probe=Object.assign(Object.create(e),{cosine:()=>.25});
const {spellingIdentity}=await imp('static/spelling-equivalence.mjs'),keyFor=(a,b)=>[a,b].map(spellingIdentity).sort().join('|'),keys=new Set();
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p))),mod=async p=>(await imp(p)).default;
function numericKeys(data){const bytes=Buffer.from(data.keys,'base64'),out=[];let at=0,k=0;for(let i=0;i<(data.pairs??Buffer.from(data.flags,'base64').length);i++){let d=0,m=1,b;do{b=bytes[at++];d+=(b&127)*m;m*=128;}while(b&128);k+=d;out.push(k);}return out;}
function addPacked(data){for(const k of numericKeys(data))keys.add(keyFor(e.words[Math.floor(k/65536)],e.words[k%65536]));}
addPacked(await mod('static/unified-pair-data.mjs'));addPacked(await mod('static/contact-pair-table.mjs'));
for(const [k]of(await mod('static/dogleg-entry-data.mjs')).pairs)keys.add(k);
// Frozen breadth policy uses its own finite v7 membership table.
addPacked(await mod('static/unified-pair-data-v7.mjs'));
const fetcher=async u=>{try{return new Response(fs.readFileSync(u));}catch{return new Response('',{status:404});}};
const base=url('static/combined-cleverness/'),store=await new SharedEvidenceStore(new URL(RELEASE.catalogue.file,base),{fetcher,manifestSha:RELEASE.catalogue.sha256,pairVersion:RELEASE.pair_version,maxChunks:128}).init(e.words);
const predictions=await loadRecognitionPredictions({fetcher,binding:RELEASE.recognition_experiment.binding,pairVersion:RELEASE.pair_version,base:url('static/combined-cleverness/recognition/catalogue.mjs')});
const rawPredictions=read('static/combined-cleverness/recognition/'+RELEASE.recognition_experiment.binding.file);
for(const[k]of rawPredictions.rows)keys.add(k);
const expressionsBase=await store.promotions(),scored=recognitionScoring({...RELEASE.recognition_experiment,base:expressionsBase,index:store.index,pairVersion:RELEASE.pair_version,catalogue:predictions});
for(const k of Object.keys(scored.expressions))keys.add(k);
// Enumerate all finite non-SWOW evidence records from the frozen shard masks.
// Read actual effective values later through store.pairEvidence, never by post-filtering exports.
for(let id=0;id<store.manifest.shards;id++){
 const bytes=await store.inflate(store.manifest.assets[id]),v=new DataView(bytes),np=v.getUint32(4,true),n=v.getUint32(8,true),ib=v.getUint32(12,true),wb=v.getUint32(16,true),kb=v.getUint32(20,true),ks=44+20*np+ib+wb,ms=ks+kb;let at=ks,k=0;
 for(let i=0;i<n;i++){let d=0,m=1,b;do{b=v.getUint8(at++);d+=(b&127)*m;m*=128;}while(b&128);k+=d;if(v.getUint8(ms+i)&30)keys.add(keyFor(store.words[Math.floor(k/store.manifest.vocabulary)],store.words[k%store.manifest.vocabulary]));}
}
const surfaces=Object.fromEntries(['contact_incoming','contact_outgoing','arrival','cleverness','generic_word_pair_exemptions','recognition_predictions'].map(s=>[s,{}])),rows={};
const breadth=await imp('static/breadth-eligibility.mjs'),game={history:[],contact_adjustment:{version:contact.ACTIVE_OUTGOING_CONTACT_VERSION,after:0,data:unified.UNIFIED_PAIR_ID}};
for(const key of [...keys].sort()){
 const [a,b]=key.split('|'),row=unified.unifiedPair(a,b,index);if(row)rows[key]=row;
 const incoming=[],outgoing=[];
 for(const [x,y]of[[a,b],[b,a]])for(const wide of[false,true])for(let mask=1;mask<=7;mask++){
  const settings=wide?{launch_max:1,plural_tolerance:1}:{};
  const i=contact.contactAdjustmentTerms(probe,x,y,'_absent_',mask,contact.ACTIVE_OUTGOING_CONTACT_VERSION,settings),o=contact.contactAdjustmentTerms(probe,'_absent_',x,y,mask,contact.ACTIVE_OUTGOING_CONTACT_VERSION,settings);
  incoming.push([i.incoming,i.contact_floor??null]);outgoing.push(o.outgoing);
 }
 if(incoming.some(([credit,floor])=>credit||floor))surfaces.contact_incoming[key]=incoming;
 if(outgoing.some(Boolean))surfaces.contact_outgoing[key]=outgoing;
 const ar=arrival.arrivalPair(a,b),en=entry.doglegEntryGrade(a,b);if(ar!==null||en!==null)surfaces.arrival[key]={arrival:ar,entry:en};
 const evidence=await store.pairEvidence(a,b),norm=evidence?.recognition,expression=scored.expressions[key],dictionary=evidence?.baseContactFlags,supplement=evidence?.supplementContactFlags;
 if(norm||expression||dictionary!==undefined||supplement!==undefined)surfaces.cleverness[key]={...(norm?{recognition:norm}:{}),...(expression?{expression}:{}),...(dictionary!==undefined?{dictionary}:{}),...(supplement!==undefined?{supplement}:{})};
 const generic=row?.basic||row?.high||false,broad=breadth.breadthRecognisedPair?!!breadth.breadthRecognisedPair(a,b,index,game):!!unified.unifiedPair(a,b,index,'unified-pairs-v7')?.basic;
 if(generic||broad)surfaces.generic_word_pair_exemptions[key]={recognised:generic,breadth:broad};
 const prediction=predictions.lookup(a,b);if(prediction)surfaces.recognition_predictions[key]=prediction;
}
const result={schema:'word-golf-active-pair-export-v1',release:{pair:unified.UNIFIED_PAIR_VERSION,id:unified.UNIFIED_PAIR_ID,contact:contact.ACTIVE_OUTGOING_CONTACT_VERSION,arrival:arrival.ARRIVAL_VERSION,entry:entry.DOGLEG_ENTRY_VERSION,score:RELEASE.score_version},coverage:{finite_keys:keys.size,prediction_source_rows:rawPredictions.rows.length,source:'Union of all packed runtime membership/contact/breadth/entry keys, complete static prediction rows, expression rows and every non-SWOW evidence shard mask. Raw SWOW-only semantic evidence is deliberately not a recognised-pair permission.'},rows,permission_surfaces:surfaces};
fs.writeFileSync(output,JSON.stringify(result));console.log(JSON.stringify({output,release:result.release,keys:keys.size,rows:Object.keys(rows).length,surfaces:Object.fromEntries(Object.entries(surfaces).map(([k,v])=>[k,Object.keys(v).length]))}));
