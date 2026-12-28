// The original146-case cleanup is historical; exercise its frozen v10 view on current readers.
/** Probe actual readers, every approved identity/order/mask, including historical replay. */
import assert from 'node:assert/strict';import fs from 'node:fs';
import{loadResearchModel}from'../scripts/cleverness-research-utils.mjs';
import{PREVIOUS_PAIR_EXCLUSION_KEYS as PAIR_EXCLUSION_KEYS,pairMembershipExcluded}from'../static/pair-membership-exclusions.mjs';
import{unifiedPair,V10_UNIFIED_PAIR_ID as UNIFIED_PAIR_ID,V9_UNIFIED_PAIR_ID}from'../static/unified-pairs.mjs';
import{contactAdjustmentTerms,bindContactModel,contactWithoutOutgoingCut,contactRuleForRetry,newContactRule,isSmoothOutgoingContactVersion,PREVIOUS_OUTGOING_CONTACT_VERSION}from'../static/contact-adjustments.mjs';
import{arrivalPair}from'../static/arrival-pairs.mjs';import{doglegEntryGrade}from'../static/dogleg-entry.mjs';
import oldEntry from'../static/dogleg-entry-data-v8.mjs';
import{breadthRecognisedPair}from'../static/breadth-eligibility.mjs';
import{SharedEvidenceStore}from'../static/combined-cleverness/catalogue.mjs';
import{loadRecognitionPredictions}from'../static/combined-cleverness/recognition/catalogue.mjs';
import{recognitionScoring}from'../static/combined-cleverness/recognition/scoring.mjs';
import{RELEASE}from'../static/combined-cleverness/release-v18.mjs';import{RELEASE as OLD}from'../static/combined-cleverness/release-v17.mjs';
const{e}=loadResearchModel(),index=bindContactModel(e),fetcher=async u=>new Response(fs.readFileSync(u)),base=new URL('../static/combined-cleverness/',import.meta.url);
const stores=await Promise.all([OLD,RELEASE].map(r=>new SharedEvidenceStore(new URL(r.catalogue.file,base),{fetcher,manifestSha:r.catalogue.sha256,pairVersion:r.pair_version,maxChunks:128}).init(e.words)));
const catalogues=await Promise.all([OLD,RELEASE].map(r=>loadRecognitionPredictions({fetcher,binding:r.recognition_experiment.binding,pairVersion:r.pair_version})));
const bases=await Promise.all(stores.map(s=>s.promotions())),expressions=[OLD,RELEASE].map((r,i)=>recognitionScoring({...r.recognition_experiment,base:bases[i],index:stores[i].index,pairVersion:r.pair_version,catalogue:catalogues[i]}));
assert.equal(PAIR_EXCLUSION_KEYS.length,146);assert.equal(PREVIOUS_OUTGOING_CONTACT_VERSION,'frequency-phrases-v14');
assert.equal(contactWithoutOutgoingCut('frequency-phrases-v15'),'frequency-phrases-v13');assert.equal(contactWithoutOutgoingCut('frequency-phrases-v17'),'frequency-phrases-v16');
for(const version of['frequency-phrases-v15','frequency-phrases-v17'])assert(isSmoothOutgoingContactVersion(version));
const oldRule=newContactRule(0,null,'frequency-phrases-v15'),newRule=newContactRule(2,oldRule,'frequency-phrases-v17');
assert.equal(contactRuleForRetry(oldRule,0).version,'frequency-phrases-v15');assert.equal(contactRuleForRetry(newRule,0).version,'frequency-phrases-v15');assert.equal(contactRuleForRetry(newRule,2).version,'frequency-phrases-v17');
const chain=newContactRule(4,newContactRule(2,newContactRule(0,null,'frequency-phrases-v14'),'frequency-phrases-v15'),'frequency-phrases-v17');
for(const [through,version]of[[0,'frequency-phrases-v14'],[1,'frequency-phrases-v14'],[2,'frequency-phrases-v15'],[3,'frequency-phrases-v15'],[4,'frequency-phrases-v17']])assert.equal(contactRuleForRetry(chain,through).version,version);
assert.equal(newContactRule(0,contactRuleForRetry(chain,0),'frequency-phrases-v17').version,'frequency-phrases-v17');
let probes=0;for(const key of PAIR_EXCLUSION_KEYS){const[a,b]=key.split('|');for(const[x,y]of[[a,b],[b,a]]){
 assert.equal(pairMembershipExcluded(x,y,'unified-pairs-v9'),false);assert(pairMembershipExcluded(x,y,'unified-pairs-v10'));
 const oldPair=unifiedPair(x,y,index,'unified-pairs-v9');assert(oldPair);assert.equal(arrivalPair(x,y,'graded-recognised-arrival-v10'),oldPair.high?oldPair.grade:null);assert.equal(doglegEntryGrade(x,y,'setup-earned-entry-v8'),new Map(oldEntry.pairs).get(key)??null);assert.equal(unifiedPair(x,y,index,'unified-pairs-v10'),null);
 assert.equal(arrivalPair(x,y,'graded-recognised-arrival-v11'),null);assert.equal(doglegEntryGrade(x,y,'setup-earned-entry-v9'),null);
 assert.equal(breadthRecognisedPair(x,y,index,{history:[],contact_adjustment:{version:'frequency-phrases-v17',data:UNIFIED_PAIR_ID,after:0}}),false);
 assert.equal(!!breadthRecognisedPair(x,y,index,{history:[],contact_adjustment:{version:'frequency-phrases-v15',data:V9_UNIFIED_PAIR_ID,after:0}}),!!unifiedPair(x,y,index,'unified-pairs-v7')?.basic);
 for(const version of['frequency-phrases-v16','frequency-phrases-v17'])for(const settings of[{}, {launch_max:1,plural_tolerance:1,mode:'custom'}])for(let mask=1;mask<=7;mask++){
  const incoming=contactAdjustmentTerms(e,x,y,'grass',mask,version,settings),outgoing=contactAdjustmentTerms(e,'grass',x,y,mask,version,settings),before=contactAdjustmentTerms(e,x,y,'grass',mask,'frequency-phrases-v15',settings);
  assert.equal(incoming.incoming,0);assert.equal(incoming.contact_floor,undefined);assert.equal(outgoing.outgoing,0);
  for(const property of['rawContact','frequency','rarity','frequencyPenalty'])assert.equal(incoming[property],before[property],key+':'+property);
  probes++;
 }
 assert.equal(contactAdjustmentTerms(e,x,y,'grass',7,'frequency-phrases-v15').incoming,.13);
 const [oldEvidence,evidence]=await Promise.all(stores.map(s=>s.pairEvidence(x,y)));
 assert.equal(evidence?.recognition,undefined);assert.equal(evidence?.promotion,undefined);assert.equal(evidence?.baseContactFlags,undefined);assert.equal(evidence?.supplementContactFlags,undefined);assert.deepEqual(evidence?.swow,oldEvidence?.swow);
 const feature=await stores[1].pairFeatures(x,y,e.cosine(x,y),.5);assert.equal(feature.dictionary_pair,0);assert.equal(feature.norm_available,0);
 assert.equal(catalogues[1].lookup(x,y),null);assert.equal(catalogues[1].lookup(x.toUpperCase(),y.toUpperCase()),null);assert.equal(expressions[1].expressions[key],undefined);assert.equal(expressions[1].overrides.get(key),undefined);
}}
const originalFetch=globalThis.fetch;globalThis.fetch=fetcher;
try{const active=await loadRecognitionPredictions({pairVersion:'unified-pairs-v10'}),historical=await loadRecognitionPredictions({pairVersion:'unified-pairs-v9'});assert.equal(active.lookup('film','movie'),null);assert(historical.lookup('film','movie'));}finally{globalThis.fetch=originalFetch;}
for(const key of['alternative|choice','student|university','chopped|onion']){const p=key.split('|');assert.deepEqual(unifiedPair(...p,index,'unified-pairs-v10'),unifiedPair(...p,index,'unified-pairs-v9'));assert.deepEqual(catalogues[1].lookup(...p),catalogues[0].lookup(...p));}
console.log(JSON.stringify({identities:146,orders:292,effective_contact_mask_context_probes:probes,raw_semantic_and_rarity_frequency_terms:'unchanged',predictionsBefore:catalogues[0].size,predictionsAfter:catalogues[1].size,promotionsBefore:Object.keys(bases[0]).length,promotionsAfter:Object.keys(bases[1]).length,positiveBefore:Object.values(bases[0]).filter(r=>r.weight>0).length,positiveAfter:Object.values(bases[1]).filter(r=>r.weight>0).length}));
