import {ARRIVAL_VERSION,ARRIVAL_DATA_ID} from './arrival-pairs.mjs?v=cc12-watched28-nr02-v11';
/** Exhaustive local authoring check, also run in the admin assessment worker. */
import {Game,waypointLegAccess} from './engine.mjs?v=cc12-authored-breadth-v1';
import {isBlockedPlayWord} from './playable-vocabulary.mjs?v=cc12-watched28-nr02-v11';
import {PAIR_HYBRID_POLICY_VERSION,HYBRID_POLICY_VERSION,HYBRID_REJECT,hybridRule,hybridTriple,hybridSettings,pairHybridSettings,hybridSettingsKey} from './hybrid-arrival-policy.mjs?v=cc12-watched28-nr02-v11';
export {hybridSettings};
export function evaluateHybridArrival(e,settings,{verify=true,legacy=false,accessCheck=waypointLegAccess}={}){
 const s=legacy?{...hybridSettings(settings),no_direct_completion:false,pair_arrival:null}:pairHybridSettings(settings),certificate={version:legacy?HYBRID_POLICY_VERSION:PAIR_HYBRID_POLICY_VERSION,...(legacy?{}:{arrival_version:ARRIVAL_VERSION,arrival_data:ARRIVAL_DATA_ID}),triple:hybridTriple(s),settingsKey:hybridSettingsKey(s),allowed:false,maximum:null,witness:null,arrivals:0};
 if([s.start,s.waypoint?.word,s.target].some(w=>!e.index.has(w)||isBlockedPlayWord(w)))return {...certificate,reason:'Unsupported or blocked endpoint'};
 const access=accessCheck(e,s);if(!access.allowed)return {...certificate,reason:access.message};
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
