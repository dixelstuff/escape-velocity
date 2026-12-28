/** Use recorded examples or bounded authoring probes; never search new routes. */
export function flagWitnessPrefixes(example,receipt){
 if(example)return [example.route.slice(1,-1)];
 const prefixes=[...receipt.plan.branches.map(b=>b.slice(0,2).filter(Boolean)),
  ...(receipt.editorial.directBranches??[]).map(b=>[b.setup])];
 const seen=new Set();return prefixes.filter(p=>{const k=JSON.stringify(p);if(seen.has(k))return false;seen.add(k);return true;});
}
