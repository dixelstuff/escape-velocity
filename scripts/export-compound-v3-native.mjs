/** Complete native permission export. Inputs come from runtime assets/readers, not the packet. */
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]??'.'),out=process.argv[3],imp=p=>import(pathToFileURL(path.join(root,p))),read=p=>JSON.parse(fs.readFileSync(path.join(root,p))),fetcher=async u=>new Response(fs.readFileSync(new URL(u)));
const {RELEASE}=await imp('static/combined-cleverness/release.mjs'),U=await imp('static/unified-pairs.mjs'),C=await imp('static/contact-adjustments.mjs'),A=await imp('static/arrival-pairs.mjs'),E=await imp('static/dogleg-entry.mjs'),S=await imp('static/spelling-equivalence.mjs'),G=await imp('static/combined-cleverness/generic-word-policy.mjs'),{SharedEvidenceStore}=await imp('static/combined-cleverness/catalogue.mjs'),{loadRecognitionPredictions}=await imp('static/combined-cleverness/recognition/catalogue.mjs'),{recognitionScoring}=await imp('static/combined-cleverness/recognition/scoring.mjs');
const words=read('static/model/words.json'),e={words,cosine:()=>.25};const index=C.bindContactModel(e),key=(a,b)=>[a,b].map(S.spellingIdentity).sort().join('|'),keys=new Set(),decode=(bytes,n,base)=>{let at=0,k=0;for(let i=0;i<n;i++){let d=0,m=1,b;do{b=bytes[at++];d+=(b&127)*m;m*=128;}while(b&128);k+=d;keys.add(key(words[Math.floor(k/base)],words[k%base]));}};
const data=(await imp('static/unified-pair-data.mjs')).default;decode(Buffer.from(data.keys,'base64'),data.pairs,65536);
const primaryKeys=[...keys],rows=Object.fromEntries(primaryKeys.map(k=>[k,U.unifiedPair(...k.split('|'),index)]));
const table=(await imp('static/contact-pair-table.mjs')).default;decode(Buffer.from(table.keys,'base64'),Buffer.from(table.flags,'base64').length,65536);
const recognized=(await imp('static/contact-recognized-pairs.mjs')).default;for(const k of recognized.keys)keys.add(key(words[Math.floor(k/65536)],words[k%65536]));
const store=await new SharedEvidenceStore(pathToFileURL(path.join(root,'static/combined-cleverness/'+RELEASE.catalogue.file)),{fetcher,manifestSha:RELEASE.catalogue.sha256,pairVersion:RELEASE.pair_version}).init(words);
const base=await store.promotions(),catalogue=await loadRecognitionPredictions({fetcher,binding:RELEASE.recognition_experiment.binding,base:pathToFileURL(path.join(root,'static/combined-cleverness/recognition/')),pairVersion:RELEASE.pair_version});
for(const k of Object.keys(base))keys.add(k);for(const[k]of catalogue.entries())keys.add(k);
const normEvidence=new Map();let enumeratedRichPairs=0;
for(const asset of store.manifest.assets){
 const bytes=fs.readFileSync(path.join(root,'static/combined-cleverness/data/'+asset.file)),n=bytes.readUInt32LE(8),np=bytes.readUInt32LE(4),ib=bytes.readUInt32LE(12),wb=bytes.readUInt32LE(16),kb=bytes.readUInt32LE(20),start=44+20*np+ib+wb,maskAt=start+kb,chunk=await store.chunk(asset.id);let at=start,k=0;
 for(let i=0;i<n;i++){let d=0,m=1,b;do{b=bytes[at++];d+=(b&127)*m;m*=128;}while(b&128);k+=d;enumeratedRichPairs++;if(!(bytes[maskAt+i]&26))continue;const pair=key(words[Math.floor(k/words.length)],words[k%words.length]);keys.add(pair);const actual=chunk.pairs.get(k),x={};for(const f of ['recognition','baseContactFlags','supplementContactFlags'])if(actual?.[f]!==undefined)x[f]=actual[f];if(Object.keys(x).length)normEvidence.set(pair,x);}
}
const expressions=recognitionScoring({...RELEASE.recognition_experiment,base,index,pairVersion:RELEASE.pair_version,catalogue}).expressions;
for(const k of Object.keys(expressions))keys.add(k);
const entryData=(await imp('static/dogleg-entry-data.mjs')).default;for(const[k]of entryData.pairs)keys.add(k);
const maps=Object.fromEntries(['contact_incoming','contact_outgoing','arrival','cleverness','generic_word_pair_exemptions','recognition_predictions'].map(k=>[k,{}])),entry={};let done=0;
for(const k of [...keys].sort()){
 const [a,b]=k.split('|'),input=C.contactAdjustmentTerms(e,a,b,b,7,C.ACTIVE_OUTGOING_CONTACT_VERSION),output=C.contactAdjustmentTerms(e,a,a,b,7,C.ACTIVE_OUTGOING_CONTACT_VERSION),fallbackIncoming=[],fallbackOutgoing=[];
 for(let mask=1;mask<=6;mask++){const settings={launch_max:.3,plural_tolerance:.1,mode:'fixed'};if(C.contactAdjustmentTerms(e,a,b,b,mask,C.ACTIVE_OUTGOING_CONTACT_VERSION,settings).incoming)fallbackIncoming.push(mask);if(C.contactAdjustmentTerms(e,a,a,b,mask,C.ACTIVE_OUTGOING_CONTACT_VERSION,settings).outgoing)fallbackOutgoing.push(mask);}
 if(input.incoming||fallbackIncoming.length)maps.contact_incoming[k]={allowance:input.incoming,floor:input.contact_floor??null,fallbackMasks:fallbackIncoming};
 if(output.outgoing||fallbackOutgoing.length)maps.contact_outgoing[k]={allowance:output.outgoing,fullTier:!!U.unifiedPair(a,b,index)?.high,fallbackMasks:fallbackOutgoing};
 const arrival=A.arrivalPair(a,b);if(arrival!==null)maps.arrival[k]={grade:arrival,allowance:A.ARRIVAL_ALLOWANCE};
 const evidence={...normEvidence.get(k)};if(expressions[k])evidence.expression=expressions[k];if(Object.keys(evidence).length)maps.cleverness[k]=evidence;
 const watched=[a,b].find(x=>G.WATCHED_WORDS.includes(x));if(watched){const other=a===watched?b:a,plan=G.watchedOccurrences({route:[other,watched,'abacus'],history:[{},{}],target:'abacus'},{identity:S.spellingIdentity,pairLookup:(a,b)=>U.unifiedPair(a,b,index)}),match=plan.occurrences[0]?.recognised_pairs.find(x=>x.role==='incoming');if(match)maps.generic_word_pair_exemptions[k]={grade:match.grade};}
 const p=catalogue.lookup(a,b);if(p)maps.recognition_predictions[k]=p;
 const eg=E.doglegEntryGrade(a,b);if(eg!==null)entry[k]=eg;
 if(++done%20000===0)console.log('Exported',done,'native pair keys');
}
const approved=JSON.parse(fs.readFileSync(new URL('../reports/compound-v3-app-release-2026-12-28/intake/approved-pair-delta.json',import.meta.url))).numerical_updates;
const support={};for(const k of Object.keys(approved)){const p=catalogue.lookup(...k.split('|'));if(p)support[k]={grade:p.grade,predicted_support:p.predictedSupport,measured_support:p.measuredSupport,editorial_flag:p.editorialFlag};}
const result={schema:'word-golf-active-pair-export-v2',rows,permission_surfaces:maps,approved_recognition_support:support,dogleg_entry:entry,coverage:{runtimeRoot:root,pairVersion:RELEASE.pair_version,contact:C.ACTIVE_OUTGOING_CONTACT_VERSION,arrival:A.ARRIVAL_VERSION,entry:E.DOGLEG_ENTRY_VERSION,scoreVersion:RELEASE.score_version,nativePrimaryKeys:primaryKeys.length,completeUnionKeys:keys.size,enumeratedRichPairs,predictionRows:catalogue.size,promotionRows:Object.keys(base).length,effectiveExpressionRows:Object.keys(expressions).length,contactSourceMasks:[1,2,3,4,5,6,7],historicalRules:'Retained readers are checked separately. Active maps include legacy dictionary fallback under the current rule, never historical permissions as fresh grants.'}};
fs.writeFileSync(out,JSON.stringify(result)+'\n');console.log(JSON.stringify(result.coverage));
