/** Freeze all native module dependencies and the complete vocabulary/vector inputs. */
import fs from'node:fs';import{createHash}from'node:crypto';
export const certificationSha=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
export function certificationBindings(extra=[]){
 const paths=[];const visit=dir=>{for(const row of fs.readdirSync(dir,{withFileTypes:true})){const p=dir+'/'+row.name;if(row.isDirectory())visit(p);else if(p.endsWith('.mjs')&&p!=='static/example-routes.mjs')paths.push(p);}};visit('static');
 // Examples are final editorial witnesses, not inputs to exhaustive native arrival enumeration.
 const config=JSON.parse(fs.readFileSync('static/model/config.json'));
 paths.push('static/model/config.json',...['vector_fallback','words_file','hub_file'].map(k=>'static/model/'+config[k]),'scripts/release-certification-bindings.mjs',...extra);
 return Object.fromEntries([...new Set(paths)].sort().map(p=>[p,certificationSha(p)]));
}
export function verifyCertificationBindings(bindings){for(const[p,h]of Object.entries(bindings))if(certificationSha(p)!==h)throw Error('Certification input changed: '+p);}
