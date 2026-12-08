/** Keep the current public playtest first without changing permanent archive identity. */
import {certifiedDefinition} from './hybrid-arrival-collection.mjs?v=december-eight-second-thirty-v1';
export function adminHoleOrder(archive,publicCollection){
 const first=new Set(publicCollection.holes.map(h=>h.id));
 if(publicCollection.hybridPolicy){const rest=archive.holes.filter(h=>!first.has(h.id)).map(certifiedDefinition).filter(Boolean);return {...archive,hybridPolicy:publicCollection.hybridPolicy,entryHoleId:publicCollection.entryHoleId,holes:[...publicCollection.holes,...rest]};}
 return {...archive,entryHoleId:publicCollection.entryHoleId,holes:[...publicCollection.holes.map(h=>archive.holes.find(a=>a.id===h.id)).filter(Boolean),...archive.holes.filter(h=>!first.has(h.id))]};
}
