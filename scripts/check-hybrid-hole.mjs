import {loadResearchModel,researchSettings} from './cleverness-research-utils.mjs';
import {evaluateHybridArrival} from '../static/hybrid-arrival-evaluator.mjs';
const words=process.argv.slice(2).map(w=>w.trim().toLowerCase());
if(words.length!==3){console.error('Usage: node scripts/check-hybrid-hole.mjs TEE DOGLEG FLAG');process.exit(2);}
const {e}=loadResearchModel(),certificate=evaluateHybridArrival(e,researchSettings(...words));
console.log(JSON.stringify(certificate,null,2));if(!certificate.allowed)process.exitCode=1;
