import {loadResearchModel,researchSettings} from './cleverness-research-utils.mjs';
import {checkAuthoringHole} from './authoring-checks.mjs';
import {dailyManifest} from '../static/daily-manifest.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
const args=process.argv.slice(2),at=args.indexOf('--synonyms'),fixed=at<0?args:args.slice(0,at),words=fixed.slice(0,3).map(w=>w.trim().toLowerCase()),ideas=fixed.slice(3).map(w=>w.trim().toLowerCase()),doglegSynonyms=at<0?null:args.slice(at+1).map(w=>w.trim().toLowerCase());
if(words.length!==3||ideas.length!==6||!doglegSynonyms||doglegSynonyms.length>3){console.error('Usage: node scripts/check-hybrid-hole.mjs TEE DOGLEG FLAG IDEA1 IDEA2 IDEA3 IDEA4 IDEA5 IDEA6 --synonyms [SYNONYM1 SYNONYM2 SYNONYM3]\nSupply six independent tee ideas and up to three independently chosen dogleg synonyms; an explicit empty list is allowed when no natural synonym exists. Historical certificates are not current authoring approval.');process.exit(2);}
const {e}=loadResearchModel(),existingTriples=dailyManifest.holes.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));
const receipt=checkAuthoringHole(e,researchSettings(...words),ideas,{existingTriples,doglegSynonyms});
console.log(JSON.stringify(receipt,null,2));if(!receipt.result.allowed)process.exitCode=1;
