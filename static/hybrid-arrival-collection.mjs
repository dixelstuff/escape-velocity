import {excludedFromHoleSelection} from './hole-selection-exclusions.mjs?v=cc12-watched28-nr02-v11';
import {hybridCatalogue} from './hybrid-arrival-catalogue.mjs?v=cc12-top450-thirty-v1';
import {HYBRID_POLICY_VERSION,PAIR_HYBRID_POLICY_VERSION,LEGACY_PAIR_HYBRID_POLICY_VERSION,hybridSettings,validHybridCertificate,validHybridRule} from './hybrid-arrival-policy.mjs?v=cc12-watched28-nr02-v11';
export {hybridCatalogue};
export function certifiedDefinition(h){
 const c=hybridCatalogue.holes[h.id];
 if(!validHybridCertificate(c,h.settings))return null;
 // New certificates bind their saved unified contact rule. Historical certificates
 // retain the original normalization; never replace saved new rules with v3.
 const settings=hybridSettings(h.settings);
 if(c.version===PAIR_HYBRID_POLICY_VERSION)settings.contact_adjustment={...h.settings.contact_adjustment};
 return {...h,settings:{...settings,dogleg_finish_rule:{...c.rule}}};
}
export function certifiedCollection(manifest,{includeWithdrawn=false}={}){
 if(![HYBRID_POLICY_VERSION,PAIR_HYBRID_POLICY_VERSION,LEGACY_PAIR_HYBRID_POLICY_VERSION].includes(manifest.hybridPolicy))return manifest;
 const holes=manifest.holes.filter(h=>includeWithdrawn||!excludedFromHoleSelection(h)).map(h=>{const c=certifiedDefinition(h);return c&&validHybridRule(h.settings.dogleg_finish_rule)&&h.settings.dogleg_finish_rule.threshold===c.settings.dogleg_finish_rule.threshold?c:null;}).filter(Boolean);
 return {...manifest,holes,entryHoleId:holes.some(h=>h.id===manifest.entryHoleId)?manifest.entryHoleId:holes[0]?.id};
}
