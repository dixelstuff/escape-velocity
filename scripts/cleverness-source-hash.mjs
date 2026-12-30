import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const dec30Imports=JSON.parse(readFileSync(new URL('./dec30-top400-cache-bindings.json',import.meta.url),'utf8'));
const restoreDec30=(bytes,file)=>bytes.toString('utf8').replace(/(['"])(\.{1,2}\/[\w./-]+\.(?:mjs|js))\?v=dec30-top400-thirty-v1(?=['"])/g,(match,quote,ref)=>dec30Imports[file]&&Object.hasOwn(dec30Imports[file],ref)?quote+ref+(dec30Imports[file][ref]?'?v='+dec30Imports[file][ref]:''):match);
const offImports=JSON.parse(readFileSync(new URL('./off-removal-cache-bindings.json',import.meta.url),'utf8'));
const restoreOff=(bytes,file)=>bytes.toString('utf8').replace(/(['"])(\.{1,2}\/[\w./-]+\.(?:mjs|js))\?v=off-removed-dec29-v1(?=['"])/g,(match,quote,ref)=>offImports[file]&&Object.hasOwn(offImports[file],ref)?quote+ref+(offImports[file][ref]?'?v='+offImports[file][ref]:''):match);
const strongerImports=JSON.parse(readFileSync(new URL('./stronger-outgoing-cache-bindings.json',import.meta.url),'utf8'));
const restoreStronger=(bytes,file)=>bytes.toString('utf8').replace(/(['"])(\.{1,2}\/[\w./-]+\.(?:mjs|js))\?v=outgoing-v2-dec29-v1(?=['"])/g,(match,quote,ref)=>strongerImports[file]&&Object.hasOwn(strongerImports[file],ref)?quote+ref+(strongerImports[file][ref]?'?v='+strongerImports[file][ref]:''):match);
const currentImports=JSON.parse(readFileSync(new URL('./dec28-top400-cache-bindings.json',import.meta.url),'utf8'));
const restoreCurrent=(bytes,file)=>bytes.toString('utf8').replace(/(['"])(\.{1,2}\/[\w./-]+\.(?:mjs|js))\?v=dec28-top400-nr05-v1(?=['"])/g,(match,quote,ref)=>currentImports[file]&&Object.hasOwn(currentImports[file],ref)?quote+ref+(currentImports[file][ref]?'?v='+currentImports[file][ref]:''):match);
const dec28Imports=JSON.parse(readFileSync(new URL('./dec28-top600-cache-bindings.json',import.meta.url),'utf8'));
export function authoringSourceBytes(bytes,file){return Buffer.from(restoreCurrent(Buffer.from(restoreStronger(Buffer.from(restoreOff(Buffer.from(restoreDec30(bytes,file)),file)),file)),file).replace(/(['"])(\.{1,2}\/[\w./-]+\.(?:mjs|js))\?v=dec28-top600-v1(?=['"])/g,(match,quote,ref)=>dec28Imports[file]&&Object.hasOwn(dec28Imports[file],ref)?quote+ref+(dec28Imports[file][ref]?'?v='+dec28Imports[file][ref]:''):match));}
const compoundImports=JSON.parse(readFileSync(new URL('./compound-v3-cache-bindings.json',import.meta.url),'utf8'));
const dec27Imports=JSON.parse(readFileSync(new URL('./dec27-top600-cache-bindings.json',import.meta.url),'utf8'));
const top600Imports=JSON.parse(readFileSync(new URL('./dec26-top600-cache-bindings.json',import.meta.url),'utf8'));
const flagFinishImports=JSON.parse(readFileSync(new URL('./flag-finish-cache-bindings.json',import.meta.url),'utf8'));
const currentAuthoringImports=JSON.parse(readFileSync(new URL('./dec26-top500-cache-bindings.json',import.meta.url),'utf8'));
const doglegPlacementImports=JSON.parse(readFileSync(new URL('./dogleg-placement-cache-bindings.json',import.meta.url),'utf8'));
const decemberCombinedImports=JSON.parse(readFileSync(new URL('./combined-dec23-cache-bindings.json',import.meta.url),'utf8'));
const combinedReleaseImports=JSON.parse(readFileSync(new URL('./approved-pair-cache-bindings.json',import.meta.url),'utf8'));

// These scorer imports were given a common cache key when gameplay and
// assessment stopped loading duplicate copies. Only restore these exact
// published dependency URLs for the source hash. File paths and logic still
// participate in the frozen scorer binding.
const startupImportVersions=new Map([
  ['../../../finishing-role.mjs','wg19-combined-v13'],
  ['../../engine.mjs','wg19-combined-v13'],
  ['../../finishing-role.mjs','wg19-combined-v13'],
  ['../../unified-pairs.mjs','wg19-combined-v13'],
  ['../cleverness-live-score.mjs','wg19-combined-v13'],
  ['../dogleg-continuation.mjs','wg19-combined-v13'],
  ['../engine.mjs','wg19-combined-v13'],
  ['../unified-pairs.mjs','wg19-combined-v13'],
  ['../vector-cleverness/index.mjs','wg19-combined-v13'],
  ['./candidate.mjs','wg19-combined-v13'],
  ['./common-pivot.mjs','wg19-common-pivot-v15'],
  ['./dogleg-continuation.mjs','wg19-combined-v13'],
  ['./dogleg-strategy-bonus.mjs','wg19-combined-v13'],
  ['./incoming-dogleg-credit.mjs','wg19-combined-v13'],
  ['./linguistic-plans.mjs','wg19-combined-v13'],
  ['./recognition/scoring.mjs','wg20-recognition-combined-v16'],
  ['./removable-ceiling.mjs','wg20-recognition-combined-v16'],
  ['./scorer/vector-cleverness/index.mjs','wg19-combined-v13'],
]);

// The mechanics release refreshes module URLs so replay and gameplay use the
// same engine. Keep the frozen scorer identity bound to its executable source.
export function clevernessSourceHash(bytes,file) {
  // Bind the combined build to the exact approved v17 scorer, while the
  // browser uses one fresh URL for each module shared with startup or play.
  const approvedImports=combinedReleaseImports[file];
  const decemberImports=decemberCombinedImports[file];
  const source=authoringSourceBytes(bytes,file).toString('utf8').replace(/(['\"])(\.{1,2}\/[\w./-]+\.(?:mjs|js))\?v=compound-v3-dec28-v1(?=['\"])/g,(match,quote,ref)=>compoundImports[file]&&Object.hasOwn(compoundImports[file],ref)?quote+ref+(compoundImports[file][ref]?'?v='+compoundImports[file][ref]:''):match).replace(
    /(['"])(\.{1,2}\/[\w./-]+\.mjs)\?v=dec27-top600-v1(?=['"])/g,
    (match,quote,path)=>dec27Imports[file]&&Object.hasOwn(dec27Imports[file],path)
      ? quote+path+(dec27Imports[file][path]?'?v='+dec27Imports[file][path]:'')
      : match,
  ).replace(
    /(['"])(\.{1,2}\/[\w./-]+\.mjs)\?v=dec26-top600-v1(?=['"])/g,
    (match,quote,path)=>top600Imports[file]&&Object.hasOwn(top600Imports[file],path)
      ? quote+path+(top600Imports[file][path]?'?v='+top600Imports[file][path]:'')
      : match,
  ).replace(
    /(['"])(\.{1,2}\/[\w./-]+\.mjs)\?v=flag-finish-dec26-v1(?=['"])/g,
    (match,quote,path)=>flagFinishImports[file]&&Object.hasOwn(flagFinishImports[file],path)
      ? quote+path+(flagFinishImports[file][path]?'?v='+flagFinishImports[file][path]:'')
      : match,
  ).replace(
    /(['"])(\.{1,2}\/[\w./-]+\.mjs)\?v=dec26-top500-v1(?=['"])/g,
    (match,quote,path)=>currentAuthoringImports[file]&&Object.hasOwn(currentAuthoringImports[file],path)
      ? quote+path+(currentAuthoringImports[file][path]?'?v='+currentAuthoringImports[file][path]:'')
      : match,
  ).replace(
    /(['"])(\.{1,2}\/[\w./-]+\.mjs)\?v=dogleg-placement-dec26-v1(?=['"])/g,
    (match,quote,path)=>doglegPlacementImports[file]&&Object.hasOwn(doglegPlacementImports[file],path)
      ? quote+path+(doglegPlacementImports[file][path]?'?v='+doglegPlacementImports[file][path]:'')
      : match,
  ).replace(
    /(['"])(\.{1,2}\/[\w./-]+\.mjs)\?v=combined-dec23-v1(?=['"])/g,
    (match,quote,path)=>decemberImports&&Object.hasOwn(decemberImports,path)
      ? quote+path+(decemberImports[path]?'?v='+decemberImports[path]:'')
      : match,
  ).replace(
    /(['"])(\.{1,2}\/[\w./-]+\.mjs)\?v=(?:wg22-player-pairs-v17|smooth-outgoing-v1)(?=['"])/g,
    (match,quote,path)=>approvedImports&&Object.hasOwn(approvedImports,path)
      ? quote+path+(approvedImports[path]?'?v='+approvedImports[path]:'')
      : match,
  ).replace(/(\.mjs\?v=)cc12-/g, '$1').replace(
    /(from ['"]\.{1,2}\/[\w./-]+\.mjs\?v=)(?:authored-breadth-v1|outgoing-contact-v1)(?=['"])/g,
    '$1watched28-nr02-v11',
  ).replace(
    /(from ['"])(\.{1,2}\/[\w./-]+\.mjs)\?v=wg20-faster-startup-v1(?=['"])/g,
    (specifier,prefix,path)=>{
      const version=startupImportVersions.get(path);
      return version?`${prefix}${path}?v=${version}`:specifier;
    },
  );
  return createHash('sha256').update(source).digest('hex');
}
