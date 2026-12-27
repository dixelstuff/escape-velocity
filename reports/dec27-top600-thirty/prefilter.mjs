import fs from 'node:fs';
import {dailyManifest as archive} from '../../static/daily-manifest.mjs';
import {loadResearchModel} from '../../scripts/cleverness-research-utils.mjs';
import {isBlockedPlayWord} from '../../static/playable-vocabulary.mjs';
import {boundedOpeningChecks,doglegSynonymChecks,fullGameLegAccess} from '../../scripts/authoring-checks.mjs';
import {contextSettings} from './context.mjs';
import {holeWords,tripleKey,read} from './screen.mjs';
const [first,last]=process.argv.slice(2).map(Number);
const {e}=loadResearchModel();
const archiveTriples=new Set(archive.holes.map(h=>tripleKey(holeWords(h))));
const {associations}=read('pool.json');
const rows=read('nominations.json').nominations.slice(first-1,last).map(([number,words])=>{
 const key=tripleKey(words);
 if(new Set(key.split('|')).size!==3||words.some(w=>['ramble','pluck','elbow'].includes(w)||!e.index.has(w)||isBlockedPlayWord(w))) return {number,words,reason:'Invalid endpoint'};
 if(archiveTriples.has(key))return {number,words,reason:'Duplicate archive triple'};
 const s=contextSettings(words);
 const access=fullGameLegAccess(e,s);
 if(!access.allowed)return {number,words,reason:access.message};
 const opening=boundedOpeningChecks(e,s,associations[words[0]].ideas);
 // This temporary threshold is only safe for rejecting failures independent of it.
 if(opening.forwardHits<3)return {number,words,reason:'Fewer than three legal forward opening moves'};
 const synonyms=doglegSynonymChecks(e,s,associations[words[1]].synonyms,{reuse:[...opening.shots,...opening.watchShots,...opening.colours.shots]});
 return {number,words,reason:synonyms.allowed?null:synonyms.reasons.join('; ')};
});
fs.writeFileSync(new URL(`prefilter-${first}-${last}.json`,import.meta.url),JSON.stringify(rows)+'\n',{flag:'wx'});
console.log(rows.length,rows.filter(r=>!r.reason).length);
