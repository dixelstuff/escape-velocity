/** Current offline authoring entry point. Frozen catalogue evidence is historical,
 * not a receipt from this validator. No player stores or hole files are written. */
import fs from 'node:fs';
import crypto from 'node:crypto';
import {Game} from '../static/engine.mjs';
import {dailyManifest} from '../static/daily-manifest.mjs';
import {evaluateHybridArrival} from '../static/hybrid-arrival-evaluator.mjs';
import {pairHybridSettings} from '../static/hybrid-arrival-policy.mjs';
import {newShortLegRecovery} from '../static/short-leg-recovery.mjs';
import {newDoglegEntry} from '../static/dogleg-entry.mjs';
import {requirePlayableWord} from '../static/playable-vocabulary.mjs';
import {spellingIdentity} from '../static/spelling-equivalence.mjs';
export const AUTHORING_VERSION='full-game-authoring-v7-water-watch';
export const LEGACY_WATCH_WORDS=Object.freeze(['light','money','love','long','short','high','low','big','large','small','good','bad','happy','sad']);
export const WATCH_WORDS=Object.freeze([...LEGACY_WATCH_WORDS.slice(0,3),'water','time','right','left',...LEGACY_WATCH_WORDS.slice(3)]);
export const BASIC_COLOURS=Object.freeze(['red','blue','green','yellow','black','white','brown','grey']);
const archiveTriples=dailyManifest.holes.map(h=>[h.settings.start,h.settings.waypoint.word,h.settings.target].map(spellingIdentity).join('|'));
const root=new URL('../',import.meta.url);
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const canonical=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
// The exhaustive evaluator first assigns the required certified threshold.
// Setup-earned entry is enabled below only after that assignment, never on its
// temporary strong-arrival enumeration settings (which cannot use this rule).
export const authoringSettings=s=>({...pairHybridSettings(s),short_leg_recovery:newShortLegRecovery(0),dogleg_entry:null});
export const authoringGame=(e,s)=>new Game(e,s.start,s.target,s.threshold,s);
function submit(g,word){try{requirePlayableWord(word);return {event:g.submit(word),won:g.won,strokes:g.state().attempts};}catch(error){return {error:error.message,won:g.won,strokes:g.state().attempts};}}
/** Screen both original endpoint connections independently in the full saved
 * dogleg context. The first leg is an actual tee submission. The second is an
 * explicitly hypothetical editorial lie at the literal dogleg, evaluated by
 * Game's shot physics before submit()'s flag-entry prohibition. This is not a
 * reachable-route claim, and neither an input guard nor completion guard can
 * waive the independent dogleg-to-flag connection screen. */
export function fullGameLegAccess(e,s){
 const firstGame=authoringGame(e,s),first=submit(firstGame,s.waypoint.word);
 const secondGame=authoringGame(e,s),start=secondGame.waypoint.word,target=secondGame.final_target;
 const baseline=secondGame.e.cosine(start,target);
 Object.assign(secondGame,{stage:1,current:start,leg_start:start,target,threshold:secondGame.final_threshold,baseline,best_progress:baseline});
 const event=secondGame.pluralShot(target);
 const legs=[
  {start:s.start,target:s.waypoint.word,direct:!!first.event?.success,screen:'tee-submission',...first},
  {start,target,direct:!!event.success,screen:'independent-endpoint-connection',hypothetical_lie:true,event}
 ];
 const invalid=legs.filter(l=>l.direct);
 return {allowed:!invalid.length,legs,message:invalid.map(l=>`${l.target.toUpperCase()} can be played directly from ${l.start.toUpperCase()}.`).join(' ')};
}
/** Fixed first-thought dogleg synonyms are nominated independently of the tee.
 * A direct arrival fails regardless of its onward prospects. No follow-ups. */
export function doglegSynonymChecks(e,s,words,{reuse=[]}={}){
 if(!Array.isArray(words)||words.length>3||words.some(w=>typeof w!=='string'||!w.trim())||new Set(words.map(spellingIdentity)).size!==words.length)throw Error('Supply an explicit list of up to three distinct first-thought dogleg synonyms.');
 const prior=new Map(reuse.map(shot=>[spellingIdentity(shot.word),shot]));
 const shots=words.map(word=>{
  if(spellingIdentity(word)===spellingIdentity(s.waypoint.word))throw Error('Use a synonym rather than the literal dogleg.');
  return prior.get(spellingIdentity(word))??{word,...submit(authoringGame(e,s),word)};
 });
 const arrivalWords=shots.filter(shot=>shot.event?.success&&shot.event.waypoint_reached).map(shot=>shot.word);
 return {enabled:true,words:[...words],shots,arrivalWords,allowed:arrivalWords.length===0,reasons:arrivalWords.length?['Obvious dogleg synonym reaches the dogleg directly: '+arrivalWords.join(', ')]:[]};
}
/** One tee submission per spelling identity; one literal-dogleg follow-up per
 * distinct actual arrival, plus the fixed other-colour follow-ups for basic
 * colour arrivals. No other continuation or route search is permitted. The
 * colourChecks:false and directionChecks:false options preserve historical fixture and legacy-watch scope only. */
export function boundedOpeningChecks(e,s,ideas,{colourChecks=true,directionChecks=true}={}){
 if(!Array.isArray(ideas)||ideas.length!==6||new Set(ideas.map(spellingIdentity)).size!==6)throw Error('Supply the six distinct, independently nominated tee ideas.');
 const probes=new Map(),followups=new Map(),watchWords=directionChecks?WATCH_WORDS:LEGACY_WATCH_WORDS;
 for(const word of [...ideas,...watchWords,...(colourChecks?BASIC_COLOURS:[])]){
  const identity=spellingIdentity(word);if(probes.has(identity))continue;
  const g=authoringGame(e,s),shot=submit(g,word);probes.set(identity,{word,...shot});
  if(!shot.event?.waypoint_reached)continue;
  const landing=spellingIdentity(g.current);if(followups.has(landing))continue;
  const followup=g.won?{error:'Already complete',won:true,strokes:g.state().attempts}:submit(g,s.waypoint.word);
  followups.set(landing,{word,landing:g.current,arrival:shot,...followup});
 }
 const colourShots=colourChecks?BASIC_COLOURS.map(w=>probes.get(spellingIdentity(w))):[],colourFollowups=[];
 for(const arrival of colourShots){
  if(!arrival.event?.waypoint_reached)continue;
  for(const word of BASIC_COLOURS){
   if(spellingIdentity(word)===spellingIdentity(arrival.word))continue;
   const reused=spellingIdentity(word)===spellingIdentity(s.waypoint.word)?followups.get(spellingIdentity(arrival.word)):null;
   let result;if(reused)result=reused;else{const g=authoringGame(e,s);submit(g,arrival.word);result=submit(g,word);}
   colourFollowups.push({...result,arrivalWord:arrival.word,word});
  }
 }
 const shots=ideas.map(w=>probes.get(spellingIdentity(w))),watchShots=watchWords.map(w=>probes.get(spellingIdentity(w)));
 const forwardHits=shots.filter(s=>s.event?.success&&s.event.destination>s.event.leg_baseline).length;
 const reasons=[];
 if(forwardHits<3)reasons.push('Fewer than three legal forward opening moves');
 if([...probes.values()].some(s=>s.won))reasons.push('Direct probe completion');
 if([...followups.values()].some(s=>s.event?.success&&s.won))reasons.push('Literal dogleg follow-up completes the hole');
 if(colourFollowups.some(s=>s.event?.success&&s.won))reasons.push('Basic-colour follow-up completes the hole');
 return {allowed:!reasons.length,reasons,forwardHits,shots,watchShots,followups:[...followups.values()],colours:{enabled:colourChecks,shots:colourShots,followups:colourFollowups,successfulWords:colourShots.filter(s=>s.event?.success).map(s=>s.word),arrivalWords:colourShots.filter(s=>s.event?.waypoint_reached).map(s=>s.word),interchangeabilityRequiresEditorialJudgment:true}};
}
/** Bind receipts to all executable browser dependencies and local checker code,
 * model bytes, full settings, fixed probes, duplicates and the current brief.
 * Conservative invalidation is intentional. Old unbound caches never qualify. */
export function authoringBinding(settings,ideas,{existingTriples=archiveTriples,colourChecks=true,directionChecks=true,synonymChecks=true,doglegSynonyms=null,designFile=new URL('../LEVEL_DESIGN.md',import.meta.url)}={}){
 const files=[];
 function walk(dir){for(const entry of fs.readdirSync(new URL(dir,root),{withFileTypes:true})){const p=dir+'/'+entry.name;if(entry.isDirectory())walk(p);else if(p.endsWith('.mjs'))files.push(p);}}
 walk('static');
 files.push('scripts/authoring-checks.mjs','scripts/check-hybrid-hole.mjs');
 const config=JSON.parse(fs.readFileSync(new URL('static/model/config.json',root)));
 files.push('static/model/config.json',...['vector_fallback','words_file','hub_file'].map(k=>'static/model/'+config[k]));
 const bindings=Object.fromEntries(files.sort().map(p=>[p,sha(fs.readFileSync(new URL(p,root)))]));
 if(bindings['static/model/'+config.vector_fallback]!==config.vector_sha256||bindings['static/model/'+config.hub_file]!==config.hub_sha256)throw Error('Model bytes do not match declared hashes');
 return {version:AUTHORING_VERSION,colourChecks,directionChecks,synonymChecks,doglegSynonyms,bindings,designSha256:sha(fs.readFileSync(designFile)),settings,ideas,existingTriples:[...existingTriples].sort()};
}
export const receiptIsCurrent=(receipt,binding)=>!!receipt?.binding&&receipt.version===AUTHORING_VERSION&&canonical(receipt.binding)===canonical(binding)&&receipt.bindingHash===sha(canonical(binding))&&receipt.resultHash===sha(canonical(receipt.result));
export function checkAuthoringHole(e,settings,ideas,options={}){
 const s=authoringSettings(settings),binding=authoringBinding(s,ideas,options);
 if(receiptIsCurrent(options.cached,binding))return options.cached;
 const result={allowed:false,editorialReviewRequired:true,access:null,certificate:null,opening:null,synonyms:null,reasons:[]};
 try{
  for(const word of [s.start,s.waypoint.word,s.target]){requirePlayableWord(word);if(!e.index.has(word))throw Error('Unsupported endpoint: '+word);}
  const triple=[s.start,s.waypoint.word,s.target].map(spellingIdentity).join('|');
  if(new Set(triple.split('|')).size!==3)throw Error('Choose three different words');
  if((options.existingTriples??archiveTriples).includes(triple))throw Error('Existing duplicate triple');
  // Missing nominations must not silently become approval under the new brief.
  if(options.synonymChecks!==false&&!Array.isArray(options.doglegSynonyms))throw Error('Supply an explicit list of up to three distinct first-thought dogleg synonyms.');
  result.access=fullGameLegAccess(e,s);if(!result.access.allowed)result.reasons.push(result.access.message);
  // Exhaustive gate is independent of the bounded checks. It never grants
  // editorial approval, nor replaces any retained historical certificate.
  result.certificate=evaluateHybridArrival(e,s,{accessCheck:fullGameLegAccess});
  if(!result.certificate.allowed)result.reasons.push(result.certificate.reason);
  if(result.certificate.allowed){
   const certified={...s,dogleg_finish_rule:result.certificate.rule,dogleg_entry:newDoglegEntry(0)};
   result.settings=certified;
   result.opening=boundedOpeningChecks(e,certified,ideas,{colourChecks:options.colourChecks??true,directionChecks:options.directionChecks??true});
   result.reasons.push(...result.opening.reasons);
   if(options.synonymChecks!==false){
    result.synonyms=doglegSynonymChecks(e,certified,options.doglegSynonyms,{reuse:[...result.opening.shots,...result.opening.watchShots,...result.opening.colours.shots]});
    result.reasons.push(...result.synonyms.reasons);
   }
  }
  result.allowed=result.reasons.length===0;
 }catch(error){result.reasons.push(error.message);}
 return {version:AUTHORING_VERSION,binding,bindingHash:sha(canonical(binding)),result,resultHash:sha(canonical(result))};
}
