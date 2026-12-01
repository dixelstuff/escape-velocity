/** Exhaustive local authoring check, also run in the admin assessment worker. */
import {Game,waypointLegAccess} from './engine.mjs?v=hybrid-arrival-v2';
import {isBlockedPlayWord} from './playable-vocabulary.mjs?v=blocked-connectors-v1';
import {HYBRID_POLICY_VERSION,HYBRID_REJECT,hybridRule,hybridTriple,hybridSettings,hybridSettingsKey} from './hybrid-arrival-policy.mjs?v=hybrid-arrival-v2';
export {hybridSettings};
export function evaluateHybridArrival(e,settings,{verify=true}={}){
 const s=hybridSettings(settings),certificate={version:HYBRID_POLICY_VERSION,triple:hybridTriple(s),settingsKey:hybridSettingsKey(s),allowed:false,maximum:null,witness:null,arrivals:0};
 if([s.start,s.waypoint?.word,s.target].some(w=>!e.index.has(w)||isBlockedPlayWord(w)))return {...certificate,reason:'Unsupported or blocked endpoint'};
 const access=waypointLegAccess(e,s);if(!access.allowed)return {...certificate,reason:access.message};
 const make=options=>new Game(e,s.start,s.target,s.threshold,options??s),arrivals=[];
 for(const word of e.words){
  if(isBlockedPlayWord(word))continue;
  const g=make();if(g.sameWord(word,s.start))continue;
  const event=g.submit(word);if(!event.waypoint_reached)continue;
  const cosine=g.e.cosine(event.scoring_word??word,s.target);arrivals.push(word);
  if(certificate.maximum===null||cosine>certificate.maximum){certificate.maximum=cosine;certificate.witness=word;}
 }
 certificate.arrivals=arrivals.length;
 if(certificate.maximum!==null&&certificate.maximum+1e-7>=HYBRID_REJECT)return {...certificate,reason:'Direct dogleg arrival reaches the hard 0.50 flag-connection cutoff'};
 const rule=hybridRule(certificate.maximum);
 if(verify)for(const word of arrivals){const g=make({...s,dogleg_finish_rule:rule});g.submit(word);if(g.won)throw Error('Hybrid verification failed: direct albatross with '+word);}
 return {...certificate,allowed:true,threshold:rule.threshold,rule,reason:null};
}
