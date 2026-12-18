import {excludedFromHoleSelection} from './hole-selection-exclusions.mjs?v=cc12-watched28-nr02-v11';
import {hasActiveHoleSelection,activeHoleSelection} from './hole-selection-policy.mjs?v=cc12-top450-thirty-v1';
/** Keep the current public playtest first without changing permanent archive identity. */
import {certifiedDefinition} from './hybrid-arrival-collection.mjs?v=cc12-top450-thirty-v1';
export function adminHoleOrder(archive,publicCollection,{includeWithdrawn=false}={}){
 // The archive remains a reference library, never an extra active-selection cohort.
 if(hasActiveHoleSelection(publicCollection))return activeHoleSelection(publicCollection);
 if(publicCollection.hybridPolicy&&!includeWithdrawn){archive={...archive,holes:archive.holes.filter(h=>!excludedFromHoleSelection(h))};publicCollection={...publicCollection,holes:publicCollection.holes.filter(h=>!excludedFromHoleSelection(h))};}
 const first=new Set(publicCollection.holes.map(h=>h.id));
 if(publicCollection.hybridPolicy){const rest=archive.holes.filter(h=>!first.has(h.id)).map(certifiedDefinition).filter(Boolean);return {...archive,hybridPolicy:publicCollection.hybridPolicy,entryHoleId:publicCollection.entryHoleId,holes:[...publicCollection.holes,...rest]};}
 return {...archive,entryHoleId:publicCollection.entryHoleId,holes:[...publicCollection.holes.map(h=>archive.holes.find(a=>a.id===h.id)).filter(Boolean),...archive.holes.filter(h=>!first.has(h.id))]};
}
