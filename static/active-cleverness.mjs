/** Application score identity. The native v9 kernel remains available for historical/experimental play. */
import {BAND_FREE_VERSION} from './cleverness-score-config.mjs?v=cc12-watched28-nr02-v11';
import {PLAYTEST_VERSION,playtestKey} from './cleverness-playtest-data.mjs?v=cc12-authored-breadth-v1';
import {RELEASE} from './combined-cleverness/release.mjs?v=cc12-watched28-nr02-v11';
export const ACTIVE_CLEVERNESS_VERSION=RELEASE.score_version;
export function usesCombinedCleverness(state){
 return !!state?.waypoint&&!state.headwind&&!state.semantic_bunker&&!state.bunker_experiment&&
  (!state.word_model||state.word_model==='current')&&(!state.rules||state.rules==='golf-distance-v3')&&(!state.mode||state.mode==='distance');
}
export const scoreVersionFor=state=>state==null||usesCombinedCleverness(state)?ACTIVE_CLEVERNESS_VERSION:BAND_FREE_VERSION;
export const reportVersionFor=state=>usesCombinedCleverness(state)?RELEASE.report_version:PLAYTEST_VERSION;
export function activeClevernessKey(state,modelSha){
 const nativeKey=playtestKey(state,modelSha);if(!usesCombinedCleverness(state))return nativeKey;
 const [,sha,canonicalState]=JSON.parse(nativeKey);return JSON.stringify([RELEASE.report_version,RELEASE.release_sha256,sha,canonicalState]);
}
export function matchesClevernessReport(state,report,modelSha=report?.model_sha){return report?.key===activeClevernessKey(state,modelSha)&&report?.version===reportVersionFor(state)&&report?.band_free?.version===scoreVersionFor(state);}
