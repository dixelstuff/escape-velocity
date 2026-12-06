import {loadResearchModel,researchSettings} from './cleverness-research-utils.mjs';
import {checkAuthoringHole} from './authoring-checks.mjs';
import {dailyManifest} from '../static/daily-manifest.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
const args=process.argv.slice(2),words=args.slice(0,3).map(w=>w.trim().toLowerCase()),ideas=args.slice(3).map(w=>w.trim().toLowerCase());
if(words.length!==3||ideas.length!==6){console.error('Usage: node scripts/check-hybrid-hole.mjs TEE DOGLEG FLAG IDEA1 IDEA2 IDEA3 IDEA4 IDEA5 IDEA6\nSix fixed independent tee ideas are required for the bounded check. Historical certificates are not current authoring approval.');process.exit(2);}
const {e}=loadResearchModel(),existingTriples=dailyManifest.holes.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));
const receipt=checkAuthoringHole(e,researchSettings(...words),ideas,{existingTriples});
console.log(JSON.stringify(receipt,null,2));if(!receipt.result.allowed)process.exitCode=1;
