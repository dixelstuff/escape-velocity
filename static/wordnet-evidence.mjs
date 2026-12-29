import {isRemovedPair} from './off-removal.mjs?v=off-removed-dec29-v1';
import data from './wordnet-evidence-data.mjs?v=wg19-combined-v13';
import {lexicalRelation} from './lexical-relations.mjs?v=wg19-combined-v13';
const wordIds=new Map(data.words.map((w,i)=>[w,i]));
function lookup(a,b){
 const left=wordIds.get(a),right=wordIds.get(b);if(left===undefined||right===undefined)return [];
 const x=Math.min(left,right),y=Math.max(left,right);let lo=0,hi=data.entries.length-1;
 while(lo<=hi){const mid=(lo+hi)>>>1,row=data.entries[mid],order=row[0]-x||row[1]-y;if(order===0)return row[2].map(item=>item.map(i=>data.labels[i]));if(order<0)lo=mid+1;else hi=mid-1;}
 return [];
}
export const wordnetCoverage=data.coverage;
export function wordnetPairEvidence(a,b){
 if(isRemovedPair(a,b))return {matches:[],morphology:null,phrase_matches:[],dictionary_semantic:[],source_scope:'Word removed',frequency:null,pmi:null,npmi:null,uncertainty:'Word removed.'};
 const key=[a,b].sort().join('\0'),matches=(lookup(a,b)).map(([kind,label,url])=>({type:kind==='synonym'?'dictionary-supported semantic relationship':'dictionary multiword term',label,source:'Princeton WordNet 3.0',url:url??(kind==='synonym'?'https://wordnet.princeton.edu/':'https://wordnet.princeton.edu/'),synset:kind==='synonym'?label:null,kind}));
 const morphology=lexicalRelation(a,b);
 return {matches,morphology,phrase_matches:matches.filter(m=>m.kind!=='synonym'),dictionary_semantic:matches.filter(m=>m.kind==='synonym'),source_scope:'Full-vocabulary WordNet only',frequency:null,pmi:null,npmi:null,uncertainty:matches.length?'Dictionary evidence is attested, but intended sense is not determined.':'No match in this limited source coverage; this is not proof no expression exists.'};
}
