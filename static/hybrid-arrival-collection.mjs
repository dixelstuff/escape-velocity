import {hybridCatalogue} from './hybrid-arrival-catalogue.mjs?v=december-eight-second-thirty-v1';
import {HYBRID_POLICY_VERSION,PAIR_HYBRID_POLICY_VERSION,hybridSettings,validHybridCertificate,validHybridRule} from './hybrid-arrival-policy.mjs?v=gentle-flag-contact-v1';
export {hybridCatalogue};
export function certifiedDefinition(h){
 const c=hybridCatalogue.holes[h.id];
 if(!validHybridCertificate(c,h.settings))return null;
 return {...h,settings:{...hybridSettings(h.settings),dogleg_finish_rule:{...c.rule}}};
}
export function certifiedCollection(manifest){
 if(![HYBRID_POLICY_VERSION,PAIR_HYBRID_POLICY_VERSION].includes(manifest.hybridPolicy))return manifest;
 const holes=manifest.holes.map(h=>{const c=certifiedDefinition(h);return c&&validHybridRule(h.settings.dogleg_finish_rule)&&h.settings.dogleg_finish_rule.threshold===c.settings.dogleg_finish_rule.threshold?c:null;}).filter(Boolean);
 return {...manifest,holes,entryHoleId:holes.some(h=>h.id===manifest.entryHoleId)?manifest.entryHoleId:holes[0]?.id};
}
