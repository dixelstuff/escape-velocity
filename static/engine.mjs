import {isRemovedWord,hasRemovedWord} from './off-removal.mjs?v=off-removed-dec29-v1';
import {flagHoldSettings,flagListed,flagMarker,flagFinishDenied,recoverFlagFollowup,applyFlagHold} from './flag-finish-hold.mjs?v=compound-v3-dec28-v1';
import {currentFlagRule} from './flag-finish-catalogue.mjs?v=dec30-top400-thirty-v1';
import {followupSettings,recoverDoglegFollowup} from './dogleg-followup.mjs?v=compound-v3-dec28-v1';
import {currentDoglegRules} from './dogleg-placement-catalogue.mjs?v=dec30-top400-thirty-v1';
import {placementSettings,placementListed,placementDestination,applyDoglegPlacement,projectDoglegMiss} from './dogleg-placement.mjs?v=compound-v3-dec28-v1';
import {outgoingSupportForShot,OUTGOING_SUPPORT_CURVE_VERSION,STRONGER_OUTGOING_SUPPORT_CURVE_VERSION} from './outgoing-support-curve.mjs?v=outgoing-v2-dec29-v1';
import {applyBreadthEligibility,breadthEligibilityEligible,breadthEligibilitySettings,clearsBreadthDogleg,newBreadthEligibility} from './breadth-eligibility.mjs?v=off-removed-dec29-v1';
import {doglegEntrySettings,newDoglegEntry,doglegEntryEligible,doglegEntryThreshold,activeDoglegEntryRule,DOGLEG_ENTRY_VERSION,DOGLEG_ENTRY_DATA_ID} from './dogleg-entry.mjs?v=off-removed-dec29-v1';
import {arrivalSettings,newArrivalRule,arrivalEvidence,arrivalRuleForRetry,activeArrivalRule,arrivalPair,ARRIVAL_VERSION,ARRIVAL_DATA_ID} from './arrival-pairs.mjs?v=off-removed-dec29-v1';
import {shortLegRecoverySettings,newShortLegRecovery,shortLegRecoveryEligible,shortLegRecoveryEvidence} from './short-leg-recovery.mjs?v=off-removed-dec29-v1';
import {flagContactCurveSettings,newFlagContactCurve,flagContactCurveEligible,flagContactReduction} from './flag-contact-curve.mjs?v=off-removed-dec29-v1';
import {VOCABULARY_REFERENCE,EXPANDED_VOCABULARY} from './vocabulary-release.mjs?v=wg19-combined-v13';
import {bunkerSettings,bunkerCatch,bunkerActive} from './semantic-bunker.mjs?v=wg19-combined-v13';
import {checkLiveVocabulary,isBlockedPlayWord,isBlockedProofWord} from './playable-vocabulary.mjs?v=off-removed-dec29-v1';
import {SPELLING_EQUIVALENCE,spellingIdentity,spellingResolver} from './spelling-equivalence.mjs?v=compound-v3-dec28-v1';
import {familyVariants} from './word-families.mjs?v=wg19-combined-v13';
import {STROKE_PLAY,maximumStrokes,retryPrefix} from './stroke-play.mjs?v=wg19-combined-v13';
import {progressiveModel} from './progressive-model.mjs?v=wg19-combined-v13';
import {withHeadwind,headwindSettings} from './headwind.mjs?v=wg19-combined-v13';
import { chipRange } from './chip-range.mjs?v=wg19-combined-v13';
import { endpointHubs } from './hub-warning.mjs?v=wg19-combined-v13';
import {withWordModel} from './word-model.mjs?v=wg19-combined-v13';
import {localScalingModel} from './local-scaling.mjs?v=wg19-combined-v13';
import {isHybridRule,validHybridRule} from './hybrid-arrival-policy.mjs?v=off-removed-dec29-v1';
import {successSettings,parUnreachable,challengeFailure} from './success-mode.mjs?v=wg19-combined-v13';
import {contactAdjustmentSettings,contactAdjustmentTerms,submittedContact,standardContactEligible,newContactRule,CONTACT_ADJUSTMENT_VERSION,ACTIVE_OUTGOING_CONTACT_VERSION,STRONGER_OUTGOING_CONTACT_VERSION,SMOOTH_OUTGOING_CONTACT_VERSION,isSmoothOutgoingContactVersion,contactWithoutOutgoingCut,activeContactVersion,contactRuleForRetry,bindContactModel} from './contact-adjustments.mjs?v=off-removed-dec29-v1';
import {REACH_PROFILES} from './breadth-profiles-v1.mjs?v=wg19-combined-v13';
/** GloVe cosine scoring, independent of the map and animations. */
export class Embeddings {
  constructor(words, vectors, dimensions = 300, hubs = null) {
    if (vectors.length !== words.length * dimensions) throw Error('Incomplete word-vector download. Please reload.');
    if(hubs && hubs.length!==words.length)throw Error('Incomplete word breadth data. Please reload.');
    this.hubs=hubs;
    this.words = words;
    this.index = new Map(words.map((word, index) => [word, index]));
    this.vectors = vectors;
    this.dimensions = dimensions;
    bindContactModel(this);
    if(words.length===EXPANDED_VOCABULARY&&dimensions===300)this.referenceVocabulary=VOCABULARY_REFERENCE.base_vocabulary;
  }
  hub(word) { return (this.hubs?.[this.index.get(word)]??0)/255; }
  cosine(a, b) {
    const ai = this.index.get(a), bi = this.index.get(b);
    if (ai === undefined || bi === undefined) throw Error('Choose words in the supported vocabulary.');
    if(this.rowReady&&(!this.rowReady(ai)||!this.rowReady(bi)))throw Error('This word is still loading. Try again.');
    let dot = 0;
    for (let d = 0; d < this.dimensions; d++) {
      dot += this.vectors[ai * this.dimensions + d] * this.vectors[bi * this.dimensions + d];
    }
    return Math.max(-1, Math.min(1, dot));
  }
}

export function launchRequirement(current, destination, baseline, arrival, minimum=.10, maximum=.21, capArrival=true) {
  const trip=capArrival?Math.abs(Math.min(destination,arrival)-Math.min(current,arrival)):Math.abs(destination-current);
  const fraction=Math.min(1,trip/Math.max(1e-6,arrival-baseline));
  return {required:minimum+(maximum-minimum)*fraction,trip_fraction:fraction};
}
export const SECOND_LEG_FINISH_SPAN=.12;
export const WAYPOINT_RESCUE_GEOMETRY='fixed-destination-v1';
export const DOGLEG_FINISH_RULE='strong-arrival-v1';
export const DOGLEG_FINISH_THRESHOLD=.32;
const entryDirectCaches=new WeakMap();
const activeSavedRule=(rule,through)=>!rule?null:through>=rule.after?rule:activeSavedRule(rule.previous,through);
const rebaseRule=rule=>{if(!rule)return null;const {previous,...active}=rule;return {...active,after:0};};
export class Game {
  constructor(embeddings,start,target,threshold=undefined,options={}) {
    const waypoint=options.waypoint;
    const rawEmbeddings=embeddings;
    threshold=options.final_threshold??threshold;
    const finalTarget=String(options.final_target??target).trim().toLowerCase();
    if(waypoint){
      if(typeof waypoint.word!=='string'||!Number.isFinite(waypoint.threshold??.265)||(waypoint.threshold??.265)<.1||(waypoint.threshold??.265)>.9)throw Error('Invalid waypoint settings.');
      target=waypoint.word.trim().toLowerCase();
    }
    const headwind=headwindSettings(options.headwind);embeddings=withHeadwind(withWordModel(embeddings,options.word_model),headwind);
    start=start.trim().toLowerCase();target=target.trim().toLowerCase();threshold=Number(threshold??(options.rules ? .28 : .27));
    const {mode='fixed',rules,finish_mode='green'}=options;
    if(!['green','range'].includes(finish_mode))throw Error('Unknown finish mode.');
    const legacy=['distance-v1','fixed-threshold-v1','fixed-threshold-v2'].includes(rules);
    const golf=!rules||rules.startsWith('golf-');
    const modern=!rules||['golf-distance-v2','golf-fixed-v2','golf-distance-v3','golf-fixed-v3'].includes(rules);
    const spelling=options.spelling_equivalence;
    if(spelling&&spelling!==SPELLING_EQUIVALENCE)throw Error('Unknown spelling equivalence rule.');
    if(spelling){embeddings=spellingResolver(embeddings).model;this.spelling_equivalence=spelling;}
    this.bunkerModel=spelling?spellingResolver(rawEmbeddings).model:rawEmbeddings;
    this.semantic_bunker=bunkerSettings(options.semantic_bunker,this.bunkerModel);
    this.bunker_hit_only_after=options.bunker_hit_only_after??(Array.isArray(options.history)?null:0);
    if(this.semantic_bunker&&this.bunker_hit_only_after!==null&&(!Number.isInteger(this.bunker_hit_only_after)||this.bunker_hit_only_after<0))throw Error('Invalid bunker hit-check activation.');
    if(this.semantic_bunker&&!waypoint)throw Error('A semantic bunker needs a dogleg hole.');
    if(options.bunker_experiment)this.bunker_experiment=structuredClone(options.bunker_experiment);
    const same=(a,b)=>embeddings.resolveSpelling?embeddings.resolveSpelling(a)===embeddings.resolveSpelling(b):a===b;
    const launch_min=options.launch_min??(legacy?.25:golf?(rules?.10:.095):.08),launch_max=options.launch_max??(legacy?.40:modern?(rules ? .21 : .215):golf?.20:.18);
    if([start,target,finalTarget].some(isRemovedWord))throw Error('Word not allowed. Try another.');
    if(!embeddings.index.has(start)||!embeddings.index.has(target))throw Error('Choose words in the supported vocabulary.');
    if(same(start,target))throw Error('Tee and hole words must differ.');
    if(!Number.isFinite(threshold)||threshold<.1||threshold>.9)throw Error('Green threshold must be between 0.1 and 0.9.');
    if(!['fixed','distance'].includes(mode))throw Error('Unknown shot mode.');
    if(!Number.isFinite(launch_min)||!Number.isFinite(launch_max)||launch_min<.01||launch_max>.9||launch_min>launch_max)throw Error('Shot requirements must be between 0.01 and 0.9, with short shots no harder than long shots.');
    const expected=mode==='distance'?'golf-distance-v3':'golf-fixed-v3';
    if(rules&&! [expected,...(mode==='distance'?['golf-distance-v2','golf-distance-v1','distance-v1','distance-v2','distance-v3']:['golf-fixed-v2','golf-fixed-v1','fixed-threshold-v1','fixed-threshold-v2','fixed-threshold-v3'])].includes(rules))throw Error('Unknown rule version.');
    if(rules==='fixed-threshold-v1'&&mode!=='fixed')throw Error('Historical rounds use fixed shot strength.');
    Object.assign(this,{word_model:embeddings.word_model,headwind,e:embeddings,start,current:start,target,threshold,mode,launch_min,launch_max,rules:rules||expected,modern,finish_mode,automatic_shots:[]});
    if(waypoint){
      if(!modern)throw Error('Waypoint holes need current golf rules.');
      if(waypoint.turn&&!['up','down'].includes(waypoint.turn))throw Error('Unknown dogleg direction.');
      if(!embeddings.index.has(finalTarget)||same(finalTarget,target)||same(finalTarget,start))throw Error('Choose three different supported words.');
      this.waypoint={word:target,threshold:waypoint.threshold??.265,...(waypoint.turn?{turn:waypoint.turn}:{})};
      this.final_target=finalTarget;this.final_threshold=threshold;this.threshold=this.waypoint.threshold;
      this.stage=0;this.leg_start=start;
      // New waypoint shots may borrow contact strength, never let contact choose a different lie.
      // The activation index preserves assumed prefixes of historical attempts.
      const rescue=options.waypoint_rescue??(Array.isArray(options.history)?null:{version:WAYPOINT_RESCUE_GEOMETRY,after:0});
      if(rescue&&(rescue.version!==WAYPOINT_RESCUE_GEOMETRY||!Number.isInteger(rescue.after)||rescue.after<0))throw Error('Unknown waypoint rescue rule.');
      this.waypoint_rescue=rescue?{...rescue}:null;
      const finishRule=options.dogleg_finish_rule;
      if(finishRule&&!(validHybridRule(finishRule)||finishRule.version===DOGLEG_FINISH_RULE&&Number.isInteger(finishRule.after)&&finishRule.after>=0))throw Error('Unknown dogleg finishing rule.');
      this.dogleg_finish_rule=finishRule?{...finishRule}:null;
      this.waypoint_auto_finish=options.waypoint_auto_finish??!Array.isArray(options.history);
      // Record this rule on new games; old saved histories retain their original finish.
      this.second_leg_finish_span=options.second_leg_finish_span??(Array.isArray(options.history)?0:SECOND_LEG_FINISH_SPAN);
      if(![0,SECOND_LEG_FINISH_SPAN].includes(this.second_leg_finish_span))throw Error('Unknown second-leg finish rule.');
      this.second_leg_finish_after=options.second_leg_finish_after??0;
      if(!Number.isInteger(this.second_leg_finish_after)||this.second_leg_finish_after<0)throw Error('Invalid second-leg finish activation.');
    }
    this.dogleg_placement=placementSettings(options.dogleg_placement);
    if(this.dogleg_placement){
      const r=this.dogleg_placement;
      this.hole_id=options.hole_id??options.challenge?.id;
      if(!doglegEntryEligible({...this,challenge:options.challenge})||this.word_model&&this.word_model!=='current'||r.words.some(w=>!(this.e.mechanicalEmbeddings??this.e).index.has(w))||this.hole_id!==r.hole_id||!this.sameWord(this.start,r.start)||!this.sameWord(this.waypoint.word,r.dogleg)||!this.sameWord(this.final_target,r.flag)||this.waypoint.threshold!==r.threshold)throw Error('Dogleg placement requires its exact standard hole.');
    }
    this.dogleg_followup=followupSettings(options.dogleg_followup);
    if(this.dogleg_followup&&(!this.dogleg_placement||this.dogleg_followup.hole_id!==this.hole_id||this.dogleg_followup.placement_data!==this.dogleg_placement.data))throw Error('Follow-up rule requires its exact saved placement rule.');
    this.flag_finish_hold=flagHoldSettings(options.flag_finish_hold);
    if(this.flag_finish_hold){
      const r=this.flag_finish_hold;this.hole_id=options.hole_id??options.challenge?.id;
      if(!doglegEntryEligible({...this,challenge:options.challenge})||this.word_model&&this.word_model!=='current'||r.words.some(w=>!(this.e.mechanicalEmbeddings??this.e).index.has(w))||this.hole_id!==r.hole_id||!this.sameWord(this.start,r.tee)||!this.sameWord(this.waypoint.word,r.dogleg)||!this.sameWord(this.final_target,r.flag)||this.final_threshold!==r.threshold)throw Error('Flag-finish rule requires its exact standard hole.');
    }
    this.dogleg_entry=doglegEntrySettings(options.dogleg_entry);
    this.breadth_eligibility=breadthEligibilitySettings(options.breadth_eligibility);
    if(this.breadth_eligibility&&!breadthEligibilityEligible({...this,challenge:options.challenge}))throw Error('Breadth eligibility requires standard certified Par 5 rules.');
    if(this.dogleg_entry&&!doglegEntryEligible({...this,challenge:options.challenge}))throw Error('Setup-earned entry requires standard certified Par 5 rules.');
    this.pair_arrival=arrivalSettings(options.pair_arrival);
    this.short_leg_recovery=shortLegRecoverySettings(options.short_leg_recovery);
    this.flag_contact_curve=flagContactCurveSettings(options.flag_contact_curve);
    if(this.flag_contact_curve&&!flagContactCurveEligible({...this,challenge:options.challenge}))throw Error('Flag contact curve requires standard Par 5 dogleg rules.');
    if(this.short_leg_recovery&&!shortLegRecoveryEligible({...this,challenge:options.challenge}))throw Error('Short-leg recovery requires standard Par 5 dogleg rules.');
    if(this.pair_arrival&&!standardContactEligible(this))throw Error('Pair arrival requires standard dogleg rules.');
    this.no_direct_completion=options.no_direct_completion??(standardContactEligible(this)&&(options.challenge?.par??5)===5&&!Array.isArray(options.history));
    this.no_direct_completion_after=options.no_direct_completion_after??0;
    if(options.no_direct_completion_version&&options.no_direct_completion_version!=='no-direct-completion-v1'||!Number.isInteger(this.no_direct_completion_after)||this.no_direct_completion_after<0)throw Error('Unknown direct completion rule.');
    this.allow_backtracking=options.allow_backtracking??Array.isArray(options.history);
    this.golden_paths=Array.isArray(options.golden_paths)?options.golden_paths.map(path=>path.map(w=>String(w).trim().toLowerCase())):[];
    this.resumed_from=options.resumed_from;
    this.challenge=successSettings(options.challenge);this.challenge_failed=false;
    this.baseline=embeddings.cosine(start,target);this.route=[start];this.history=[];this.won=false;this.best_progress=this.baseline;
    this.plural_rescue=['golf-distance-v3','golf-fixed-v3'].includes(this.rules)&&(options.plural_rescue??!Array.isArray(options.history));
    this.continuous_play=options.continuous_play??!Array.isArray(options.history);
    this.family_rescue=['golf-distance-v3','golf-fixed-v3'].includes(this.rules)&&(options.family_rescue??!Array.isArray(options.history));
    this.plural_tolerance=options.plural_tolerance??(Array.isArray(options.history)?.02:.025);
    this.backward_allowance=modern?.01:Math.max(0,Math.min(.01,.05*(this.threshold-this.baseline)));
    const contactRule=contactAdjustmentSettings(options.contact_adjustment);
    if(contactRule){if(!standardContactEligible(this))throw Error('Contact adjustments require standard dogleg rules.');this.contact_adjustment=contactRule;}
  }
  rescueCandidate(word,candidate){const n=this.e.referenceVocabulary;return !n||this.e.index.get(word)>=n||this.e.index.get(candidate)<n;}
  sameWord(a,b){return this.e.resolveSpelling?this.e.resolveSpelling(a)===this.e.resolveSpelling(b):a===b;}
  contactTerms(word){
    const through=this.history.length,version=activeContactVersion(this.contact_adjustment,through);
    const terms=contactAdjustmentTerms(this.e,this.current,word,this.target,7,version??undefined,this);
    if(version===contactWithoutOutgoingCut(version)||!terms.outgoing||!doglegEntryEligible(this))return terms;
    const cutoff=REACH_PROFILES[spellingIdentity(word)]?.[this.stage===0?'dogleg':'flag'];
    const arrival=activeArrivalRule(this.pair_arrival,through);
    const selective=Number.isFinite(cutoff)&&this.e.cosine(word,this.target)<=cutoff+1e-7&&!(arrival&&arrivalPair(word,this.target,arrival.version)>=4);
    let outgoing=terms.outgoing*(selective ? .75 : 1);
    if(isSmoothOutgoingContactVersion(version))outgoing*=outgoingSupportForShot(this,word,version===STRONGER_OUTGOING_CONTACT_VERSION?STRONGER_OUTGOING_SUPPORT_CURVE_VERSION:OUTGOING_SUPPORT_CURVE_VERSION);
    if(outgoing===terms.outgoing)return terms;
    return {...terms,outgoing,net:terms.net-terms.outgoing+outgoing};
  }
  requirement(origin,word,current=this.e.cosine(origin,this.target),destination=this.e.cosine(word,this.target)) {
    const launch=launchRequirement(current,destination,this.baseline,this.threshold,this.launch_min,this.launch_max,
      ['distance-v3','golf-distance-v1','golf-distance-v2','golf-distance-v3'].includes(this.rules));
    if(this.mode==='fixed')launch.required=this.threshold;
    if(['golf-distance-v3','golf-fixed-v3'].includes(this.rules)){
      const forward=Math.min(1,Math.max(0,Math.min(destination,this.threshold)-Math.min(current,this.threshold))/Math.max(1e-6,this.threshold-this.baseline));
      const hub=Math.max(this.e.hub?.(origin)??0,this.e.hub?.(word)??0);
      launch.hub_surcharge=.035*hub*forward**2;
      launch.required+=launch.hub_surcharge;
    }
    return launch;
  }
  /** Submitted shots alone receive the saved curve; finishing stays ordinary. */
  submittedRequirement(origin,word,current=this.e.cosine(origin,this.target),destination=this.e.cosine(word,this.target)){
    const launch=this.requirement(origin,word,current,destination);
    const reduction=flagContactReduction(this,launch,current,destination);
    return reduction?{...launch,required:launch.required-reduction}:launch;
  }
  /** Direct submitted-contact estimate for bounded assessment filters; exact
   * legality (including rescue and fixed destination) still uses pluralShot. */
  contactRequirement(origin,word,current=undefined,destination=undefined){
    const launch=this.submittedRequirement(origin,word,current,destination);
    const version=activeContactVersion(this.contact_adjustment,this.history.length);
    if(!version)return launch;
    const terms=contactAdjustmentTerms(this.e,origin,word,this.target,7,version,this);
    if(terms.contact_floor!=null){
      const contact=submittedContact(this.e.cosine(origin,word),launch.required,terms);
      // Assessment callers compare raw cosine to this cutoff. A sufficient
      // floor admits any raw cosine; otherwise the incoming credit counts once.
      return {...launch,required:terms.contact_floor+1e-7>=contact.required?-1:contact.required-terms.incoming};
    }
    return {...launch,required:Math.max(0,launch.required-terms.net)};
  }
  finishRequirement(word,destination=this.e.cosine(word,this.target),atDoglegEntry=undefined) {
    const entry=this.history?.at(-1);
    atDoglegEntry??=!!entry?.waypoint_reached&&(this.sameWord(word,this.current)||this.sameWord(word,entry.scoring_word));
    const span=this.second_leg_finish_span??0;
    const target=this.e.cosine(this.target,this.target);
    if(!(span>0&&this.waypoint&&this.stage===1&&this.history.length>=(this.second_leg_finish_after??0)&&this.rules==='golf-distance-v3'&&this.mode==='distance'&&this.finish_mode==='range'&&!atDoglegEntry&&this.threshold-this.baseline<span))
      return this.requirement(word,this.target,destination,target);
    // Only the automatic finishing association uses the floor. Ordinary swings
    // retain the exact leg baseline, including shots played directly at the flag.
    const probe=Object.create(this);probe.baseline=this.threshold-span;
    return probe.requirement(word,this.target,destination,target);
  }
  doglegFinishActive(atEntry=false){return !!this.dogleg_finish_rule&&this.history.length-(atEntry?1:0)>=this.dogleg_finish_rule.after;}
  legacyDoglegFinishThreshold(){return isHybridRule(this.dogleg_finish_rule)?this.dogleg_finish_rule.threshold:DOGLEG_FINISH_THRESHOLD;}
  /** Direct-access proof uses the landing shot's active policies, rebased to the tee.
   * Full vocabulary is required: another entered form may share its scoring lie. */
  entryDirectOptions(){
    const through=this.history.length-1;
    let contact=rebaseRule(activeSavedRule(this.contact_adjustment,through));
    // Entry rewards keep their certified direct-access benchmark. The contact cut
    // must not make a previously direct-accessible landing eligible for a reward.
    if(contact)contact={...contact,version:contactWithoutOutgoingCut(contact.version)};
    return {rules:this.rules,mode:this.mode,finish_mode:this.finish_mode,waypoint:{...this.waypoint},
      launch_min:this.launch_min,launch_max:this.launch_max,plural_rescue:this.plural_rescue,family_rescue:this.family_rescue,plural_tolerance:this.plural_tolerance,
      spelling_equivalence:this.spelling_equivalence,allow_backtracking:false,continuous_play:true,waypoint_auto_finish:false,
      waypoint_rescue:this.waypoint_rescue&&through>=this.waypoint_rescue.after?{...this.waypoint_rescue,after:0}:null,
      ...(this.dogleg_placement&&through>=this.dogleg_placement.after?{hole_id:this.hole_id,dogleg_placement:{...this.dogleg_placement,after:0}}:{}),
      ...(this.dogleg_followup&&through>=this.dogleg_followup.after?{dogleg_followup:{...this.dogleg_followup,after:0}}:{}),
      contact_adjustment:contact,pair_arrival:rebaseRule(activeArrivalRule(this.pair_arrival,through)),
      no_direct_completion:true,no_direct_completion_after:0,dogleg_finish_rule:{...this.dogleg_finish_rule,after:0},dogleg_entry:null,history:[]};
  }
  directArrivalIdentities(options=this.entryDirectOptions()){
    const mechanical=this.e.mechanicalEmbeddings??this.e,model=this.spelling_equivalence?spellingResolver(mechanical).model:mechanical;
    let cache=entryDirectCaches.get(model);if(!cache)entryDirectCaches.set(model,cache=new Map());
    const key=JSON.stringify([this.start,this.final_target,this.final_threshold,options]);
    if(cache.has(key))return cache.get(key);
    const base=new Game(model,this.start,this.final_target,this.final_threshold,options),identities=new Set(),resolve=w=>base.e.resolveSpelling?.(w)??w;
    for(const word of base.e.words){
      if(isBlockedProofWord(word)||base.sameWord(word,base.start))continue;
      const destination=base.waypointDestination(word).destination;
      // Exact fixed-destination filter; all possible rescued/pair arrivals still submit.
      if(base.waypoint_rescue?.version===WAYPOINT_RESCUE_GEOMETRY&&destination+1e-7<base.threshold&&!base.pairArrivalEvidence(word,'dogleg',false))continue;
      const probe=Object.assign(Object.create(Game.prototype),base,{history:[],route:[base.start],automatic_shots:[]});
      const event=probe.submit(word);
      if(event.waypoint_reached){identities.add(resolve(word));identities.add(resolve(event.scoring_word??word));}
    }
    if(cache.size>=64)cache.delete(cache.keys().next().value);cache.set(key,identities);return identities;
  }
  doglegEntryEvidence(word){
    const last=this.history.at(-1),through=this.history.length-1,rule=activeDoglegEntryRule(this.dogleg_entry,through);
    if(this._entryPreflight||!rule||through<rule.after||this.stage!==1||!last?.waypoint_reached||!doglegEntryEligible(this))return null;
    const setupShots=this.history.filter(h=>h.stage===0&&h.success).length;
    if(setupShots<2)return null;
    const options=this.entryDirectOptions(),scoring=word??last.scoring_word??last.word,resolve=w=>this.e.resolveSpelling?.(w)??w;
    const key=JSON.stringify([rule,this.start,this.final_target,this.final_threshold,options,last.word,scoring,setupShots]);
    // UI probes reuse replay-bound evidence. Engine restores rebuild it from submissions.
    if(last.dogleg_entry_finish?.key===key)return last.dogleg_entry_finish;
    const identities=this.directArrivalIdentities(options),direct=identities.has(resolve(last.word))||identities.has(resolve(scoring));
    const existing=this.legacyDoglegFinishThreshold(),policy=doglegEntryThreshold(last.word,scoring,this.final_target,existing,rule.version);
    return {version:rule.version,data:rule.data,after:rule.after,key,setup_shots:setupShots,entered:last.word,scoring_word:scoring,flag:this.final_target,
      direct_equivalent:direct,listed:policy.listed,grade:policy.grade,threshold:direct?existing:policy.threshold,existing_threshold:existing};
  }
  doglegFinishThreshold(){return this.doglegEntryEvidence()?.threshold??this.legacyDoglegFinishThreshold();}
  isDoglegEntryWord(word){const last=this.history.at(-1);return !!last?.waypoint_reached&&(this.sameWord(word,this.current)||this.sameWord(word,last.scoring_word));}
  deferredDoglegFollowup(){return this.stage===1&&this.doglegFinishActive()&&!!this.history.at(-1)?.dogleg_finish_deferred;}
  directCompletionBlocked(entry){return !!this.no_direct_completion&&!!this.waypoint&&this.stage===1&&entry&&this.history.length-1>=this.no_direct_completion_after&&this.route.length===2;}
  pairArrivalEvidence(word,kind,atDoglegEntry=false,through=this.history.length){
    if(kind==='finish'&&(this.stage!==1||atDoglegEntry||this.finish_mode!=='range'||this.sameWord(word,this.start)))return null;
    if(kind==='dogleg'&&this.stage!==0)return null;
    const raw=this.e.cosine(word,this.target),boundary=kind==='dogleg'?this.threshold:Math.min(this.threshold,this.finishRequirement(word,raw,false).required);
    return arrivalEvidence(this.pair_arrival,through,word,this.target,raw,boundary,kind);
  }
  /** Where a first-leg word would land if contact succeeded. */
  doglegAimInside(word,destination,through=this.history.length){
    if(placementListed(this,word,through)&&this.nativeDoglegAimInside(word,this.waypointDestination(word,through).destination,through))return false;
    return this.nativeDoglegAimInside(word,destination,through);
  }
  placementDestination(word,native,through=this.history.length){return placementDestination(this,word,native,through);}
  nativeDoglegAimInside(word,destination,through=this.history.length){
    const inside=destination+1e-7>=this.threshold||!!this.pairArrivalEvidence(word,'dogleg',false,through);
    return inside&&clearsBreadthDogleg(this,word,destination,through);
  }
  finishesFrom(word,destination=this.e.cosine(word,this.target),atDoglegEntry=undefined) {
    if(!this._nativeFlagFinish&&flagFinishDenied(this,word))return false;
    return this.nativeFinishesFrom(word,destination,atDoglegEntry);
  }
  nativeFinishesFrom(word,destination=this.e.cosine(word,this.target),atDoglegEntry=undefined) {
    const entry=atDoglegEntry??this.isDoglegEntryWord(word);
    if(this.directCompletionBlocked(entry))return false;
    if(this.waypoint&&this.stage===1&&entry&&this.doglegFinishActive(true)&&destination+1e-7<this.doglegFinishThreshold())return false;
    return this.normalFinishesFrom(word,destination,entry)||!this._unassistedArrival&&!!this.pairArrivalEvidence(word,'finish',entry);
  }
  normalFinishesFrom(word,destination=this.e.cosine(word,this.target),atDoglegEntry=undefined) {
    if(destination+1e-7>=this.threshold)return true;
    if(this.waypoint&&this.stage===0)return false;
    if(!this.modern||this.finish_mode!=='range'||this.sameWord(word,this.start))return false;
    return destination+1e-7>=this.finishRequirement(word,destination,atDoglegEntry).required;
  }
  finishShortfall(word,destination,atDoglegEntry=undefined) {
    if(this.finishesFrom(word,destination,atDoglegEntry))return 0;
    // Completion can also be withheld by a route rule, independent of a semantic gap.
    if(this.directCompletionBlocked(atDoglegEntry??this.isDoglegEntryWord(word)))return Math.max(0,this.doglegFinishThreshold()-destination);
    let required=this.threshold;
    if(!(this.waypoint&&this.stage===0)&&this.modern&&this.finish_mode==='range'&&!this.sameWord(word,this.start))
      required=Math.min(required,this.finishRequirement(word,destination,atDoglegEntry).required);
    if(this.waypoint&&this.stage===1&&(atDoglegEntry??this.isDoglegEntryWord(word))&&this.doglegFinishActive(true))required=Math.max(required,this.doglegFinishThreshold());
    return required-destination;
  }
  /** Existing near-zone word-form allowance, resolved without the incoming lie. */
  waypointDestination(word,through=this.history.length) {
    const destination=this.e.cosine(word,this.target);
    if(!(this.waypoint&&this.stage===0&&this.waypoint_rescue?.version===WAYPOINT_RESCUE_GEOMETRY&&through>=this.waypoint_rescue.after)||destination+1e-7>=this.threshold)return {destination};
    const semanticWord=this.e.resolveSpelling?.(word)??word;
    const plurals=new Set([semanticWord+'s',semanticWord+'es',...(semanticWord.endsWith('s')?[semanticWord.slice(0,-1)]:[]),...(semanticWord.endsWith('es')?[semanticWord.slice(0,-2)]:[])]);
    const groups=[...(this.plural_rescue&&this.threshold-destination<=this.plural_tolerance+1e-7?[plurals]:[]),...(this.family_rescue&&this.threshold-destination<=.025+1e-7?[familyVariants(semanticWord)]:[])];
    for(const variants of groups){
      const choices=[];
      for(const candidate of variants){
        if(this.sameWord(candidate,word)||this.sameWord(candidate,this.target)||!this.e.index.has(candidate)||!this.rescueCandidate(word,candidate))continue;
        const similarity=this.e.cosine(word,candidate);if(similarity<=.65)continue;
        const value=this.e.cosine(candidate,this.target);if(value+1e-7>=this.threshold)choices.push({candidate,similarity,destination:value});
      }
      choices.sort((a,b)=>b.similarity-a.similarity||a.candidate.localeCompare(b.candidate));
      if(choices.length)return {destination:choices[0].destination,destination_word:choices[0].candidate};
    }
    return {destination};
  }
  shotResult(word,displayWord=word) {
    const launch=this.e.cosine(this.current,word),{destination,destination_word}=this.waypointDestination(word);
    const ordinary=this.submittedRequirement(this.current,word,undefined,destination);
    // Only submitted contact changes. Finishing calls to requirement() stay ordinary.
    const terms=this._contactAdjustment;
    const {trip_fraction,hub_surcharge}=ordinary,contact=submittedContact(launch,ordinary.required,terms),{required}=contact;
    const boundary=destination+1e-7>=this.baseline;
    const forward=destination+1e-7>=this.e.cosine(this.current,this.target);
    const forwardOnly=['distance-v2','distance-v3','fixed-threshold-v3'].includes(this.rules);
    const isGolf=this.rules.startsWith('golf-'),connected=(contact.effective_contact??launch)+1e-7>=required;
    const backtrack=this.modern&&this.allow_backtracking!==false&&!forward&&this.route.some(w=>this.sameWord(w,displayWord));
    const ordinarySafe=backtrack||destination+1e-7>=this.best_progress-this.backward_allowance;
    // Only a qualifying finish may step slightly behind a deferred entry. Never
    // open ordinary backwards exploration or ignore the normal contact check.
    const finishRecovery=this.deferredDoglegFollowup()&&this.finishesFrom(word,destination,false)&&destination+1e-7>=Math.min(this.best_progress,this.threshold)-this.backward_allowance;
    const shortRecovery=!ordinarySafe&&!finishRecovery&&shortLegRecoveryEvidence(this,word,destination,connected);
    const safe=!!(ordinarySafe||finishRecovery||shortRecovery);
    const success=isGolf?connected&&safe:boundary&&(!forwardOnly||forward)&&connected,inside=destination+1e-7>=this.threshold;
    const result={word:displayWord,origin:this.current,launch,destination,required,trip_fraction,boundary,success,inside,won:success&&this.finishesFrom(word,destination,false),attempt:this.history.length+1};
    if(contact.effective_contact!=null)Object.assign(result,{effective_contact:contact.effective_contact,contact_floor:contact.contact_floor});
    if(hub_surcharge!==undefined)result.hub_surcharge=hub_surcharge;
    if(forwardOnly||isGolf)result.forward=forward;
    if(isGolf)Object.assign(result,{connected,safe,outcome:result.won?'green':!connected?'miss':!safe?'water':backtrack?'backtrack':!forward?'recovery':'landed'});
    if(this.modern)result.backtrack=backtrack;
    if(success&&finishRecovery&&!ordinarySafe)result.backward_finish_rescue=true;
    if(success&&shortRecovery)Object.assign(result,{backward_finish_rescue:true,short_leg_finish_recovery:shortRecovery});
    if(word!==displayWord)result.scoring_word=word;else if(destination_word)Object.assign(result,{scoring_word:destination_word,destination_word});
    return result;
  }
  isGolden(word){return this.challenge?.version===STROKE_PLAY&&this.challenge.par<=4&&this.golden_paths.some(path=>path.length===this.challenge.par-2&&path.length===this.history.length&&path.every((w,i)=>this.sameWord(w,this.history[i].word))&&this.sameWord(path.at(-1),word))&&(!this.waypoint||this.history.at(-1)?.stage===1);}
  /** Keep first-leg destination, distance, safety and zone fixed for the entered word. */
  rescueShotResult(candidate,word) {
    if(!(this.waypoint&&this.stage===0&&this.waypoint_rescue?.version===WAYPOINT_RESCUE_GEOMETRY&&this.history.length>=this.waypoint_rescue.after))return this.shotResult(candidate,word);
    const original=this.shotResult(word),launch=this.e.cosine(this.current,candidate);
    const effective_contact=original.contact_floor!=null?Math.max(launch+this._contactAdjustment.incoming,original.contact_floor):undefined;
    const connected=(effective_contact??launch)+1e-7>=original.required,success=connected&&original.safe;
    const won=success&&this.finishesFrom(word,original.destination,false);
    return {...original,launch,...(effective_contact!=null?{effective_contact}:{}),connected,success,won,contact_word:candidate,outcome:won?'green':!connected?'miss':!original.safe?'water':original.backtrack?'backtrack':!original.forward?'recovery':'landed'};
  }
  pluralResult(word) {
    const original=this.shotResult(word);
    if(!this.plural_rescue||this.sameWord(word,this.target)||original.won)return original;
    const hitNear=!original.connected&&original.required-(original.effective_contact??original.launch)<=this.plural_tolerance+1e-7;
    const finishNear=original.success&&this.finishShortfall(word,original.destination,false)<=this.plural_tolerance+1e-7;
    if(!hitNear&&!finishNear)return original;
    const semanticWord=this.e.resolveSpelling?.(word)??word;
    const variants=new Set([semanticWord+'s',semanticWord+'es',...(semanticWord.endsWith('s')?[semanticWord.slice(0,-1)]:[]),...(semanticWord.endsWith('es')?[semanticWord.slice(0,-2)]:[])]);
    const choices=[];
    for(const candidate of variants){
      if(this.sameWord(candidate,this.current)||this.sameWord(candidate,this.target)||!this.e.index.has(candidate)||!this.rescueCandidate(word,candidate)||this.e.cosine(word,candidate)<=.65)continue;
      const result=this.rescueShotResult(candidate,word);
      // Rescue contact or finishing only; never rescue a backward/water hit.
      if(!original.safe||!result.success)continue;
      if(hitNear||finishNear&&result.won)choices.push(result);
    }
    choices.sort((a,b)=>Number(b.won)-Number(a.won)||this.e.cosine(word,b.contact_word??b.scoring_word)-this.e.cosine(word,a.contact_word??a.scoring_word)||(a.contact_word??a.scoring_word).localeCompare(b.contact_word??b.scoring_word));
    return choices[0]??original;
  }
  /** Existing plural rescue wins first. New saves explicitly retain the family rule. */
  pluralShot(word) {
    if(!this.flag_finish_hold||!this.flag_finish_hold.words.length||this.history.length<this.flag_finish_hold.after)return this.nativePluralShot(word);
    const prior=this._nativeFlagFinish;this._nativeFlagFinish=true;let event;
    try{event=this.nativePluralShot(word);}finally{if(prior===undefined)delete this._nativeFlagFinish;else this._nativeFlagFinish=prior;}
    return applyFlagHold(this,word,recoverFlagFollowup(this,word,event));
  }
  nativePluralShot(word) {
    let event;this._unassistedArrival=true;
    try{event=this.unassistedPluralShot(word);}finally{delete this._unassistedArrival;}
    event=recoverDoglegFollowup(this,word,event);
    if(!event.success)return projectDoglegMiss(this,word,event);
    const kind=this.stage===0?'dogleg':'finish';
    const evidence=this.pairArrivalEvidence(word,kind,false);
    // Existing word-form arrival wins, with no stacked boundary allowance.
    if(evidence&&(kind==='dogleg'?!event.inside:!this.normalFinishesFrom(event.scoring_word??word,event.destination,false))){
      if(kind==='dogleg')event.inside=true;
      else {event.won=true;event.outcome='green';}
      event.pair_arrival=evidence;
    }
    return applyDoglegPlacement(this,word,applyBreadthEligibility(this,word,event));
  }
  unassistedPluralShot(word) {
    if(!activeContactVersion(this.contact_adjustment,this.history.length))return this.ordinaryPluralShot(word);
    const prior=this._contactAdjustment;
    try{
      // The ordinary representation fixes semantic destination before contact is adjusted.
      this._contactAdjustment=null;
      const original=this.ordinaryPluralShot(word);
      this._contactAdjustment=this.contactTerms(word);
      const adjusted=this.ordinaryPluralShot(word);
      if(Math.abs(adjusted.destination-original.destination)<1e-7)return adjusted;
      const direct=this.shotResult(word);
      return Math.abs(direct.destination-original.destination)<1e-7?direct:original;
    }finally{this._contactAdjustment=prior;}
  }
  ordinaryPluralShot(word) {
    const original=this.pluralResult(word);
    if(!this.family_rescue||original.won||(original.scoring_word&&!original.destination_word)||original.contact_word||this.sameWord(word,this.target)||!original.safe)return original;
    const hitNear=!original.connected&&original.required-(original.effective_contact??original.launch)<=.025+1e-7;
    const finishNear=original.success&&this.finishShortfall(word,original.destination,false)<=.025+1e-7;
    if(!hitNear&&!finishNear)return original;
    const choices=[];
    for(const candidate of familyVariants(this.e.resolveSpelling?.(word)??word)){
      if(this.sameWord(candidate,this.current)||this.sameWord(candidate,this.target)||!this.e.index.has(candidate)||!this.rescueCandidate(word,candidate))continue;
      const similarity=this.e.cosine(word,candidate);if(similarity<=.65)continue;
      const result=this.rescueShotResult(candidate,word);
      if(result.success&&(hitNear||finishNear&&result.won))choices.push({result,similarity});
    }
    choices.sort((a,b)=>Number(b.result.won)-Number(a.result.won)||b.similarity-a.similarity||(a.result.contact_word??a.result.scoring_word).localeCompare(b.result.contact_word??b.result.scoring_word));
    return choices[0]?.result??original;
  }
  submit(word) {
    word=word.trim().toLowerCase();
    if(this.won)throw Error('Hole complete. Start a new hole.');
    if(this.challenge_failed)throw Error(challengeFailure({challenge:this.challenge,challenge_failed:true,history:this.history})+' Start the next attempt.');
    if(this.waypoint&&this.stage===1&&this.doglegFinishActive()&&this.sameWord(word,this.target))throw Error('Play another word to reach the flag.');
    if(this.waypoint&&this.stage===1&&this.sameWord(word,this.waypoint.word)&&this.history.some(h=>h.success&&this.sameWord(h.word,word)))throw Error('That waypoint word has already been played. Try another word.');
    if(isRemovedWord(word))throw Error('Word not allowed. Try another.');
    if(!this.e.index.has(word))throw Error('That word is outside the supported vocabulary. No shot used.');
    if(this.rules==='fixed-threshold-v1') {
      if(this.sameWord(word,this.start)||this.history.some(e=>e.word===word))throw Error('That word has already been played. No shot used.');
    } else if(this.sameWord(word,this.current))throw Error('The ball is already on that word. No shot used.');
    if(this.spelling_equivalence&&this.history.some(h=>h.success&&h.stage===this.stage&&h.word!==word&&this.sameWord(h.word,word)))throw Error('That spelling is the same word already played on this leg. Try another word.');
    const result=this.pluralShot(word);
    const hitRequired=this.bunker_hit_only_after!=null&&this.history.length>=this.bunker_hit_only_after;
    const caught=bunkerActive(this.semantic_bunker,this.stage)&&(!hitRequired||result.success)?bunkerCatch(this.semantic_bunker,word,this.bunkerModel):null;
    if(caught)Object.assign(result,{success:false,won:false,outcome:'miss',bunker:caught});
    const {success,destination,inside,backtrack}=result;
    if(success&&result.won&&(this.deferredDoglegFollowup()||result.short_leg_finish_recovery))result.dogleg_finish_followup=true;
    const scoringWord=result.scoring_word??word;
    let finishDestination=destination,finishInside=inside;
    if(this.resumed_from&&result.attempt<=this.resumed_from.through)result.assumed=true;
    if(this.waypoint)Object.assign(result,{stage:this.stage,leg_target:this.target,leg_baseline:this.baseline,leg_threshold:this.threshold});
    this.history.push(result);if(success){this.current=word;this.route.push(word);this.best_progress=backtrack?destination:Math.max(this.best_progress,destination);}
    if(this.waypoint&&this.stage===0&&success&&inside){
      result.won=false;result.outcome='waypoint';result.waypoint_reached=true;
      this.stage=1;this.target=this.final_target;this.threshold=this.final_threshold;this.leg_start=word;
      this.baseline=this.e.cosine(word,this.target);this.best_progress=this.baseline;
      if(this.waypoint_auto_finish){
        finishDestination=this.e.cosine(scoringWord,this.target);finishInside=finishDestination+1e-7>=this.threshold;
        result.won=this.nativeFinishesFrom(scoringWord,finishDestination,true);
        if(result.won&&flagListed(this,word,this.history.length-1)){result.won=false;result.flag_finish_held=flagMarker(this,'dogleg-entry');}
        if(!result.won&&this.doglegFinishActive(true)&&this.normalFinishesFrom(scoringWord,finishDestination,true))result.dogleg_finish_deferred=true;
        const entryEvidence=this.doglegEntryEvidence(scoringWord);if(entryEvidence)result.dogleg_entry_finish=entryEvidence;
        if(result.won)result.waypoint_finish=true;
      }
    }
    if((!this.continuous_play||this.challenge?.version!==STROKE_PLAY)&&this.challenge&&this.challenge.version!=='waypoint-trial-v1'&&result.won&&!this.sameWord(word,this.target)&&this.history.length+1>(this.challenge.version===STROKE_PLAY?(this.replay_stroke_cap??maximumStrokes(this.challenge.par)):this.challenge.par)&&!this.isGolden(word)){result.won=false;result.outcome='landed';delete result.waypoint_finish;}
    if(result.won&&this.isGolden(word)){result.golden_holed=true;result.finish_reason='golden';this.current=this.target;this.route.push(this.target);}
    if(this.modern&&result.won&&!this.sameWord(word,this.target)&&!result.golden_holed){
      const automatic={word:this.target,origin:word,automatic:true,outcome:result.waypoint_reached?'chip':finishInside?'putt':'chip',attempt:this.history.length+1,success:true,inside:true,won:true};
      if(this.finish_mode==='range'){result.finish_reason=finishInside?'green':'range';automatic.finish_reason=result.finish_reason;Object.assign(automatic,this.finishRequirement(scoringWord,finishDestination,!!result.waypoint_reached),{launch:finishDestination,destination:this.e.cosine(this.target,this.target)});}
      this.automatic_shots.push(automatic);result.automatic_shot=automatic;this.current=this.target;this.route.push(this.target);
    }
    this.won=result.won;
    this.challenge_failed=parUnreachable(this);
    return result;
  }
  state() {
    return structuredClone({start:this.start,current:this.current,target:this.target,threshold:this.threshold,mode:this.mode,rules:this.rules,
      launch_min:this.launch_min,launch_max:this.launch_max,baseline:this.baseline,progress:this.stage===0&&this.history.findLast(h=>h.success)?.dogleg_placement?this.history.findLast(h=>h.success).destination:this.e.cosine(this.current,this.target),
      attempts:this.history.length+this.automatic_shots.length,route:this.route,history:this.history,won:this.won,
      ...(this.semantic_bunker?{semantic_bunker:this.semantic_bunker,...(this.bunker_hit_only_after!=null?{bunker_hit_only_after:this.bunker_hit_only_after}:{})}:{}),
      ...(this.bunker_experiment?{bunker_experiment:this.bunker_experiment}:{}),
      ...(this.spelling_equivalence?{spelling_equivalence:this.spelling_equivalence}:{}),
      ...(this.dogleg_placement?{hole_id:this.hole_id,dogleg_placement:this.dogleg_placement}:{}),
      ...(this.dogleg_followup?{dogleg_followup:this.dogleg_followup}:{}),
      ...(this.flag_finish_hold?{hole_id:this.hole_id,flag_finish_hold:this.flag_finish_hold}:{}),
      ...(this.pair_arrival?{pair_arrival:arrivalSettings(this.pair_arrival)}:{}),
      ...(this.short_leg_recovery?{short_leg_recovery:shortLegRecoverySettings(this.short_leg_recovery)}:{}),
      ...(this.flag_contact_curve?{flag_contact_curve:flagContactCurveSettings(this.flag_contact_curve)}:{}),
      ...(this.dogleg_entry?{dogleg_entry:this.dogleg_entry}:{}),
      ...(this.breadth_eligibility?{breadth_eligibility:this.breadth_eligibility}:{}),
      ...(this.no_direct_completion?{no_direct_completion:true,no_direct_completion_version:'no-direct-completion-v1',no_direct_completion_after:this.no_direct_completion_after}:{}),
      ...(this.contact_adjustment?{contact_adjustment:contactAdjustmentSettings(this.contact_adjustment)}:{}),
      ...(this.abandoned?{abandoned:true}:{}),
      ...(this.golden_paths.length?{golden_paths:this.golden_paths}:{}),
      ...(this.resumed_from?{resumed_from:this.resumed_from}:{}),
      ...(this.waypoint?{waypoint:this.waypoint,final_target:this.final_target,final_threshold:this.final_threshold,stage:this.stage,leg_start:this.leg_start,...(this.waypoint_rescue?{waypoint_rescue:this.waypoint_rescue}:{}),...(this.dogleg_finish_rule?{dogleg_finish_rule:this.dogleg_finish_rule}:{}),second_leg_finish_span:this.second_leg_finish_span,second_leg_finish_after:this.second_leg_finish_after,...(this.waypoint_auto_finish?{waypoint_auto_finish:true}:{})}:{}),
      ...(this.modern?{plural_rescue:this.plural_rescue,family_rescue:this.family_rescue,continuous_play:this.continuous_play,plural_tolerance:this.plural_tolerance,...(this.allow_backtracking===false?{allow_backtracking:false}:{})}:{}),
      ...(this.word_model?{word_model:this.word_model}:{}),...(this.finish_mode==='range'?{finish_mode:this.finish_mode}:{}),...(this.headwind?{headwind:this.headwind}:{}),
      ...(this.challenge?{challenge:this.challenge,challenge_failed:this.challenge_failed}:{}),
      ...(this.modern?{automatic_shots:this.automatic_shots}:{}),
      ...(this.rules.startsWith('golf-')?{best_progress:this.best_progress,backward_allowance:this.backward_allowance}:{})});
  }
}
/** Check the actual target-word shot on each leg, independently of the estimate. */
export function waypointLegAccess(embeddings,settings){
 const initial=new Game(embeddings,settings.start,settings.target,settings.threshold??.27,settings);
 if(!initial.waypoint)throw Error('Choose a waypoint word.');
 const legs=[[initial.start,initial.waypoint.word,initial.waypoint.threshold],[initial.waypoint.word,initial.final_target,initial.final_threshold]].map(([start,target,threshold])=>{
  const game=new Game(initial.e,start,target,threshold,{mode:initial.mode,launch_min:initial.launch_min,launch_max:initial.launch_max,rules:initial.rules,finish_mode:'range',spelling_equivalence:initial.spelling_equivalence}),shot=game.submit(target);
  return {start,target,direct:shot.success,contact:shot.launch,required:shot.required};
 });
 const invalid=legs.filter(leg=>leg.direct);
 return {allowed:!invalid.length,legs,message:invalid.map(leg=>`${leg.target.toUpperCase()} can be played directly from ${leg.start.toUpperCase()}.`).join(' ')};
}

export function restoreGame(embeddings,saved) {
  if(hasRemovedWord(saved))throw Error('This route contains a removed word. Start a new route.');
  const options={...saved,rules:saved.rules||'fixed-threshold-v1',mode:saved.mode||'fixed'};
  const restored=new Game(embeddings,saved.start,saved.target,saved.final_threshold??saved.threshold,options);
  if(!Array.isArray(saved.history))throw Error('Saved scorecard is invalid.');
  if(!saved.continuous_play&&saved.challenge?.version===STROKE_PLAY&&Math.max(saved.history.length,saved.attempts??0)>maximumStrokes(saved.challenge.par))restored.replay_stroke_cap=saved.history.length+(saved.automatic_shots?.length??0)+1;
  for(const event of saved.history)restored.submit(event.word);
  if(restored.replay_stroke_cap){delete restored.replay_stroke_cap;if(!restored.won)restored.challenge_failed=true;}
  if(saved.abandoned){restored.challenge_failed=true;restored.abandoned=true;}
  return restored;
}

/** Trial-only retry: replay an intact successful prefix, preserving its counted shots. */
export function resumeWaypoint(embeddings,source,through,challenge,sourceId=null){
  if(!source.waypoint||source.challenge?.version!=='waypoint-trial-v1'||!source.challenge_failed||challenge?.id!==source.challenge.id||challenge.version!=='waypoint-trial-v1'||challenge.par!==source.challenge.par||challenge.attempt<=source.challenge.attempt)throw Error('Choose a word from the previous waypoint attempt.');
  if(!Number.isInteger(through)||through<0||through>source.history.length||source.history.slice(0,through).some(h=>!h.success||h.automatic))throw Error('Only successful shots can be carried forward.');
  const restored=new Game(embeddings,source.start,source.final_target,source.final_threshold,{...source,challenge,resumed_from:{attempt:source.challenge.attempt,through,...(sourceId?{journey_id:sourceId}:{})}});
  for(const event of source.history.slice(0,through)){
    const actual=restored.submit(event.word);
    if(!actual.success||restored.won||restored.challenge_failed)throw Error('That position cannot be resumed.');
  }
  return restored;
}

async function loadFile(path, binary = false, cache = 'default') {
  const response = await fetch(new URL(path, import.meta.url),{cache});
  if (!response.ok) throw Error(`Unable to load ${path}. Please reload to try again.`);
  return binary ? response.arrayBuffer() : response.json();
}

export function decodeHalf(buffer) {
  if(buffer.byteLength%2)throw Error('Incomplete word-vector download.');
  const view=new DataView(buffer), values=new Float32Array(buffer.byteLength/2);
  for(let i=0;i<values.length;i++){
    const bits=view.getUint16(i*2,true),sign=bits&0x8000?-1:1,exponent=(bits>>10)&31,fraction=bits&1023;
    if(exponent===31)throw Error('Invalid word-vector download.');
    values[i]=sign*(exponent===0?fraction*2**-24:(1+fraction/1024)*2**(exponent-15));
  }
  return values;
}
async function loadPackedModel(config) {
  const compressed=typeof DecompressionStream==='function';
  const url=new URL('./model/'+(compressed?config.vector_file:config.vector_fallback),import.meta.url);
  let cache,response;
  try{cache=await caches.open('word-golf-model-v1');response=await cache.match(url);}catch{}
  const cached=!!response;
  response??=await fetch(url,{cache:'force-cache'});
  if(!response.ok)throw Error('The word model could not load. Please reload.');
  const copy=response.clone();
  const buffer=compressed?await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():await response.arrayBuffer();
  if(buffer.byteLength!==config.vector_bytes)throw Error('Incomplete word-vector download. Please reload.');
  if(globalThis.crypto?.subtle){
    const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))].map(b=>b.toString(16).padStart(2,'0')).join('');
    if(digest!==config.vector_sha256){try{await cache?.delete(url);}catch{}throw Error('The downloaded word model is damaged. Please reload.');}
  }
  const vectors=decodeHalf(buffer);
  if(!cached)try{await cache?.put(url,copy);}catch{}
  return vectors;
}

/** Read-only UI hint: use a normal submission on an isolated copy of the lie. */
export function canPlayDogleg(game) {
  if(!game?.waypoint||game.stage!==0||game.won||game.challenge_failed||isBlockedPlayWord(game.waypoint.word))return false;
  try {
    const copy=Object.assign(Object.create(Object.getPrototypeOf(game)),game,{
      history:game.history.slice(),route:game.route.slice(),automatic_shots:game.automatic_shots.slice()
    });
    const result=copy.submit(game.waypoint.word);
    return !!(result.success&&result.waypoint_reached);
  } catch { return false; }
}

function liveContactVersion(state){
  // Gameplay activation belongs to the saved contact policy. The frozen
  // Cleverness release keeps its existing identity for unchanged histories.
  return doglegEntryEligible(state)?ACTIVE_OUTGOING_CONTACT_VERSION:CONTACT_ADJUSTMENT_VERSION;
}
function needsArrivalRule(state,through){
  return standardContactEligible(state)&&(state.pair_arrival?.version!==ARRIVAL_VERSION||state.pair_arrival?.data!==ARRIVAL_DATA_ID||through<state.pair_arrival.after);
}
function needsBreadthRule(state,through){
  return breadthEligibilityEligible(state)&&(!state.breadth_eligibility||through<state.breadth_eligibility.after);
}

export async function createBrowserClient({progressive=true,onProgress}={}) {
  const config=await loadFile('./model/config.json',false,'no-cache');
  const [words,hubBuffer]=await Promise.all([loadFile('./model/'+config.words_file),loadFile('./model/'+config.hub_file,true)]);
  const loader=progressive&&config.progressive?await progressiveModel(config,words,decodeHalf,onProgress):null;
  const vectors=loader?.vectors??await loadPackedModel(config);
  if(globalThis.crypto?.subtle){
    const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',hubBuffer))].map(v=>v.toString(16).padStart(2,'0')).join('');
    if(hash!==config.hub_sha256)throw Error('Word breadth data is damaged. Please reload.');
  }
  const hubs=new Uint8Array(hubBuffer),embeddings=new Embeddings(words,vectors,config.dimensions,hubs);
  if(loader)embeddings.rowReady=i=>!!loader.ready[i];
  function variants(word){if(typeof word!=='string')return [];word=word.trim().toLowerCase();return [word,...familyVariants(word),word+'s',word+'es',...(word.endsWith('s')?[word.slice(0,-1)]:[]),...(word.endsWith('es')?[word.slice(0,-2)]:[])].flatMap(w=>[w,spellingResolver(embeddings).resolve(w)]);}
  async function prepare(value){
    if(!loader)return;
    if((value?.state??value)?.headwind){await loader.whenComplete();return;}
    const needed=[];
    function visit(v,key='word'){if(typeof v==='string'){if(['word','start','current','target','final_target','origin','scoring_word','contact_word','destination_word','route','words'].includes(key))needed.push(...variants(v));}else if(Array.isArray(v))v.forEach(item=>visit(item,key));else if(v&&typeof v==='object')for(const [k,item] of Object.entries(v))visit(item,k);}
    visit(value);await loader.ensureWords(needed);
  }
  function probe(saved){return Object.assign(Object.create(Game.prototype),saved,{bunkerModel:saved.spelling_equivalence?spellingResolver(embeddings).model:embeddings,e:withHeadwind(withWordModel(embeddings,saved.word_model),saved.headwind),modern:['golf-distance-v2','golf-fixed-v2','golf-distance-v3','golf-fixed-v3'].includes(saved.rules)});}
  const models=new Map([['',embeddings]]),loading=new Map();embeddings.wordModels=models;
  async function ensureModel(id=''){
    if(!id)return embeddings;
    if(models.has(id))return models.get(id);
    if(!config.word_models?.[id])throw Error('Unknown word model.');
    if(!loading.has(id))loading.set(id,(async()=>{
      const profile=config.word_models[id];let model;
      if(profile.algorithm==='ls15-v1'){
        await loader?.whenComplete();
        if(profile.base_vector_sha256!==config.vector_sha256)throw Error('Local-scaling data does not match this word model.');
        const buffer=await loadFile('./model/'+profile.radius_file,true,'force-cache');
        if(buffer.byteLength!==profile.radius_bytes)throw Error('Incomplete local-scaling data. Please reload.');
        if(globalThis.crypto?.subtle){const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))].map(v=>v.toString(16).padStart(2,'0')).join('');if(hash!==profile.radius_sha256)throw Error('Local-scaling data is damaged. Please reload.');}
        const view=new DataView(buffer),radii=Float32Array.from({length:words.length},(_,i)=>view.getFloat32(i*4,true));
        model=localScalingModel(embeddings,radii,profile.scaling,id);
      }else model=new Embeddings(words,await loadPackedModel(profile),config.dimensions,hubs);
      model.word_model=id;model.wordModels=models;models.set(id,model);return model;
    })().catch(error=>{loading.delete(id);throw error;}));
    return loading.get(id);
  }
  let game,historical,worker,sequence=0,semanticFallback,clevernessFallback,associationFallback,v4Fallback,v5Fallback;const workerModels=new Set();
  // Previously played words and their variants are already loaded. Keep retry
  // selection synchronous so mobile focus stays in the native tap gesture.
  function retryNow(saved,through,attempt){
    const settings=retryPrefix(saved,through,attempt);
    if(saved.semantic_bunker)settings.bunker_hit_only_after=Math.min(saved.bunker_hit_only_after??through,through);
    if(through===0&&['golf-distance-v3','golf-fixed-v3'].includes(saved.rules))settings.spelling_equivalence=SPELLING_EQUIVALENCE;
    if(saved.waypoint&&saved.rules==='golf-distance-v3'){
      settings.dogleg_finish_rule=isHybridRule(saved.dogleg_finish_rule)?{...saved.dogleg_finish_rule}:{version:DOGLEG_FINISH_RULE,after:Math.min(saved.dogleg_finish_rule?.after??through,through)};
      settings.waypoint_rescue={version:WAYPOINT_RESCUE_GEOMETRY,after:Math.min(saved.waypoint_rescue?.after??through,through)};
      settings.second_leg_finish_span=SECOND_LEG_FINISH_SPAN;
      // Adopt the rule for new exploration without reinterpreting assumed shots.
      settings.second_leg_finish_after=saved.second_leg_finish_span?Math.min(saved.second_leg_finish_after??0,through):through;
    }
    // Retry selection preserves rules; adoption happens only on a committed suffix.
    if(standardContactEligible(saved))settings.contact_adjustment=contactRuleForRetry(saved.contact_adjustment,through);
    if(standardContactEligible(saved))settings.pair_arrival=arrivalRuleForRetry(saved.pair_arrival,through);
    const candidate=new Game(embeddings,saved.start,saved.final_target??saved.target,saved.final_threshold??saved.threshold,settings);
    for(const event of saved.history.slice(0,through))candidate.submit(event.word);
    game=candidate;return {state:game.state()};
  }
  function restoreRetry(saved){const candidate=restoreGame(embeddings,saved);game=candidate;return {state:game.state()};}
  const pending=new Map();
  async function assess(body,operation='assess'){
    if(['cleverness-vector','cleverness-warm'].includes(operation)&&typeof Worker==='undefined')throw Error('Vector scoring needs a browser worker; gameplay remains available.');
    await loader?.whenComplete();
    const model=await ensureModel((body.state??body).word_model);
    if(typeof Worker==='undefined'){
      if(operation==='hybrid-eligibility'||operation==='hybrid-legacy-eligibility')return (await import('./hybrid-arrival-evaluator.mjs?v=off-removed-dec29-v1')).evaluateHybridArrival(model,body,{legacy:operation==='hybrid-legacy-eligibility'});
      if(operation==='assess-waypoint')return (await import('./waypoint-assessment.mjs?v=off-removed-dec29-v1')).assessWaypointHole(model,body);
      if(operation==='cleverness-v4'||operation==='cleverness-v5'){semanticFallback??=new (await import('./semantic-analysis.mjs?v=off-removed-dec29-v1')).SemanticAnalyser(embeddings);clevernessFallback??=new (await import('./cleverness.mjs?v=off-removed-dec29-v1')).ClevernessAnalyser(embeddings,semanticFallback);v4Fallback??=new (await import('./cleverness-v4.mjs?v=off-removed-dec29-v1')).ClevernessV4Analyser(embeddings,semanticFallback,clevernessFallback,{modelSha:config.vector_sha256});if(operation==='cleverness-v5'){v5Fallback??=new (await import('./cleverness-v5.mjs?v=off-removed-dec29-v1')).ClevernessV5Analyser(embeddings,semanticFallback,clevernessFallback,{v4:v4Fallback});return v5Fallback.analyse(body.state);}return v4Fallback.analyse(body.state);}
      if(operation==='association-analysis'){semanticFallback??=new (await import('./semantic-analysis.mjs?v=off-removed-dec29-v1')).SemanticAnalyser(embeddings);clevernessFallback??=new (await import('./cleverness.mjs?v=off-removed-dec29-v1')).ClevernessAnalyser(embeddings,semanticFallback);associationFallback??=new (await import('./association.mjs?v=off-removed-dec29-v1')).AssociationAnalyser(embeddings,semanticFallback,clevernessFallback);return associationFallback.analyse(body.state);}
      if(operation==='cleverness-analysis'){semanticFallback??=new (await import('./semantic-analysis.mjs?v=off-removed-dec29-v1')).SemanticAnalyser(embeddings);clevernessFallback??=new (await import('./cleverness.mjs?v=off-removed-dec29-v1')).ClevernessAnalyser(embeddings,semanticFallback);return clevernessFallback.analyse(body.state);}
      if(operation==='semantic-analysis'){semanticFallback??=new (await import('./semantic-analysis.mjs?v=off-removed-dec29-v1')).SemanticAnalyser(embeddings);return semanticFallback.analyse(body.state);}
      if(operation==='skill')return new (await import('./skill.mjs?v=off-removed-dec29-v1')).SkillAnalyser(model).analyse(body.state);
      return (await import('./assessment.mjs?v=off-removed-dec29-v1')).assessHole(model,body);
    }
    if(!worker){
      worker=new Worker(new URL('./assessment-worker.mjs?v=dec30-top400-thirty-v1',import.meta.url),{type:'module'});
      worker.onmessage=({data})=>{const p=pending.get(data.id);if(!p)return;pending.delete(data.id);data.error?p.reject(Error(data.error)):p.resolve(data.result);};
      worker.onerror=()=>{for(const p of pending.values())p.reject(Error('Hole assessment could not load. You can still choose a hole.'));pending.clear();worker.terminate();worker=null;workerModels.clear();};

    }
    const profile=model.word_model??'';
    if(!workerModels.has(profile)){worker.postMessage({init:true,profile,modelSha:config.vector_sha256,words,vectors:model.vectors,dimensions:config.dimensions,hubs,localScaling:model.localScaling});workerModels.add(profile);}
    return new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});worker.postMessage({id,body,operation});});
  }
  // Existing active policies are saved with their exact list. A new suffix
  // adopts only where its retained prefix predates activation; a tee retry can
  // use the current list without reinterpreting any earlier shot.
  function pendingDoglegRules(saved,through){
    const active=saved.dogleg_placement;
    if(active&&through>=active.after&&through!==0)return null;
    const latest=currentDoglegRules(saved,through,config.vector_sha256);
    return latest&&(!active||active.data!==latest.dogleg_placement.data||active.after!==through)?latest:null;
  }
  function pendingFlagRule(saved,through){
    const active=saved.flag_finish_hold;if(active&&through>=active.after&&through!==0)return null;
    const latest=currentFlagRule(saved,through,config.vector_sha256);
    return latest&&(!active||active.data!==latest.data||active.after!==through)?latest:null;
  }
  // View-only projection. Keep the shot and saved scorecard untouched.
  function doglegProjection(saved,event,next=false){
    if(standardContactEligible(saved)&&!event.bunker&&!event.automatic&&(event.stage??(event.leg_target===saved.final_target?1:0))===1&&Number.isFinite(event.destination)){
      if(!next&&event.success)return;
      const through=next?saved.history.length:event.attempt-1;if(!Number.isInteger(through)||through<0)return;
      const e=saved.spelling_equivalence?spellingResolver(embeddings).model:embeddings;
      const projection=Object.assign(Object.create(Game.prototype),saved,{e,modern:true,target:saved.final_target,threshold:event.leg_threshold??saved.final_threshold??saved.threshold,baseline:event.leg_baseline??saved.baseline,stage:1});
      if(next){projection.flag_finish_hold=pendingFlagRule(saved,through)??saved.flag_finish_hold;if(needsArrivalRule(saved,through))projection.pair_arrival=newArrivalRule(through,saved.pair_arrival);}
      try{const marker=flagListed(projection,event.word,through)&&projection.nativeFinishesFrom(event.scoring_word??event.word,event.destination,false)?flagMarker(projection,'second-leg'):null;return {destination:event.destination,inside:event.inside,flag_finish_aim:marker};}catch(error){if(error.message==='This word is still loading. Try again.')return null;throw error;}
    }
    if(!standardContactEligible(saved)||event.bunker||event.automatic||(!next&&event.success&&!event.dogleg_placement))return;
    if((event.stage??(event.leg_target===saved.final_target?1:0))!==0||!Number.isFinite(event.destination))return;
    const through=next?saved.history.length:event.attempt-1;
    if(!Number.isInteger(through)||through<0)return;
    const e=saved.spelling_equivalence?spellingResolver(embeddings).model:embeddings;
    const target=saved.waypoint.word,threshold=next?saved.waypoint.threshold??.265:event.leg_threshold??saved.waypoint.threshold??.265;
    const projection=Object.assign(Object.create(Game.prototype),saved,{e,target,threshold,stage:0});
    if(next){
      if(needsArrivalRule(saved,through))projection.pair_arrival=newArrivalRule(through,saved.pair_arrival);
      if(needsBreadthRule(saved,through))projection.breadth_eligibility=newBreadthEligibility(through);
      projection.waypoint_rescue??={version:WAYPOINT_RESCUE_GEOMETRY,after:through};
      Object.assign(projection,pendingDoglegRules(saved,through)??{});
    }
    try{
      const native=next?projection.waypointDestination(event.word,through).destination:event.destination;
      const destination=projection.placementDestination(event.word,native,through);
      return {destination,inside:projection.doglegAimInside(event.word,destination,through)};
    }catch(error){
      if(error.message==='This word is still loading. Try again.')return null;
      throw error;
    }
  }
  return { config,retryNow,restoreRetry,doglegProjection, prefetch(word){return prepare(word);},startBackground(){return loader?.startBackground()??Promise.resolve();},canPlayDogleg(state){return canPlayDogleg(probe(state));},canFinish(state){return probe(state).finishesFrom(state.current,state.progress);},chipRange(state){return chipRange(probe(state));}, async request(path, body) {
    checkLiveVocabulary(path,body);
    if(path==='display'){const saved=body.state;game=null;return {state:structuredClone(saved)};}
    if(path==='breadth')return endpointHubs(embeddings,body);
    await ensureModel((body.state??body).word_model);
    if(path==='route-review'){await loader?.whenComplete();return (await import('./route-review.mjs?v=off-removed-dec29-v1')).reviewRoute(embeddings,body.state);}
    if(path==='hybrid-eligibility'||path==='hybrid-legacy-eligibility')return assess(body,path);
    if(path==='assess'||path==='assess-waypoint'||path==='skill'||path==='semantic-analysis'||path==='cleverness-analysis'||path==='association-analysis'||path==='cleverness-v4'||path==='cleverness-v5'||path==='cleverness-vector'||path==='cleverness-warm')return assess(body,path);
    if(!['assess','skill'].includes(path))await prepare(path==='submit'?{...game?.state(),word:body.word}:body);
    if(path==='bunker-check'){if(isBlockedPlayWord(body.semantic_bunker?.word))throw Error('Word not allowed. Try another.');return {bunker:bunkerSettings(body.semantic_bunker,embeddings)};}
    if(path==='hybrid-replay'){
      const saved=body.state,settings={...body.settings,challenge:saved.challenge};
      try{
        const candidate=new Game(embeddings,settings.start,settings.target,settings.threshold,settings);
        const inputs=saved.history?.length?saved.history.map(h=>h.word):(saved.route??[]).slice(1,-1);
        for(const [i,word]of inputs.entries()){
          if(isBlockedProofWord(word)||candidate.won)return {valid:false};
          const event=candidate.submit(word);if(saved.history?.[i]&&!!event.success!==!!saved.history[i].success)return {valid:false};
        }
        const state=candidate.state();
        return {valid:!!state.won===!!saved.won&&state.attempts===saved.attempts&&JSON.stringify(state.route)===JSON.stringify(saved.route),state};
      }catch{return {valid:false};}
    }
    if(path==='waypoint-access')return waypointLegAccess(embeddings,body);
    if (path === 'new') {
      if(body.validate_waypoint){const validation=waypointLegAccess(embeddings,body);if(!validation.allowed)throw Error(validation.message+' Choose a less directly connected pair.');}
      const settings={...body,...(body.waypoint?{dogleg_finish_rule:body.dogleg_finish_rule??{version:DOGLEG_FINISH_RULE,after:0}}:{})};
      const eligibility={...settings,rules:settings.rules??'golf-distance-v3'};
      if(standardContactEligible(eligibility)){settings.contact_adjustment=newContactRule(0,null,liveContactVersion(eligibility));settings.pair_arrival=newArrivalRule(0);settings.no_direct_completion=true;settings.no_direct_completion_after=0;}
      if(shortLegRecoveryEligible({...settings,rules:settings.rules??'golf-distance-v3'}))settings.short_leg_recovery=newShortLegRecovery(0);
      if(flagContactCurveEligible({...settings,rules:settings.rules??'golf-distance-v3'}))settings.flag_contact_curve=newFlagContactCurve(0);
      if(doglegEntryEligible(settings))settings.dogleg_entry=newDoglegEntry(0);
      if(breadthEligibilityEligible({...settings,rules:settings.rules??'golf-distance-v3'}))settings.breadth_eligibility=newBreadthEligibility(0);
      Object.assign(settings,currentDoglegRules(settings,0,config.vector_sha256)??{});
      const flagRule=currentFlagRule(settings,0,config.vector_sha256);if(flagRule)Object.assign(settings,{hole_id:flagRule.hole_id,flag_finish_hold:flagRule});
      const candidate=new Game(embeddings,body.start,body.target,body.threshold,settings);
      if(body.validate_direct){
        const check=new Game(embeddings,body.start,body.target,body.threshold,body);
        if(check.submit(check.target).won)throw Error('These words allow a direct hole in one. Choose a more distant pair.');
      }
      game=candidate;return {state:game.state()};
    }
    if (path === 'restore') {
      if(body.state.dogleg_entry&&body.state.history?.some((h,i)=>h.waypoint_reached&&i>=1&&i>=body.state.dogleg_entry.after))await loader?.whenComplete();
      let model=embeddings;
      if(!['golf-distance-v2','golf-fixed-v2','golf-distance-v3','golf-fixed-v3'].includes(body.state.rules)){
        if(!historical){
          const buffer=await loadFile('./model/vectors.f32',true,'force-cache');
          const view=new DataView(buffer);
          const exact=Float32Array.from({length:buffer.byteLength/4},(_,i)=>view.getFloat32(i*4,true));
          historical=new Embeddings(words.slice(0,config.historical_vocabulary),exact,config.dimensions);
        }
        model=historical;
      }
      game=restoreGame(model,body.state);return {state:game.state()};
    }
    if(path==='retry-prefix')return retryNow(body.state,body.through,body.attempt);
    if(path==='resume-waypoint'){
      if(!game?.waypoint||game.history.length||game.challenge_failed||game.won)throw Error('Start the next attempt before choosing a word.');
      const candidate=resumeWaypoint(embeddings,body.state,body.through,game.challenge,body.source_id);
      if(candidate.start!==game.start||candidate.final_target!==game.final_target||candidate.waypoint.word!==game.waypoint.word||candidate.word_model!==game.word_model)throw Error('Choose a word from this hole and model.');
      game=candidate;return {state:game.state()};
    }
    if (path === 'submit') {
      if (!game) throw Error('Start a new hole first.');
      // Adopt the correction on the next new shot, without replaying old shots
      // differently or changing the live game on an invalid input.
      const contactVersion=liveContactVersion(game);
      const adoptContact=standardContactEligible(game)&&(game.contact_adjustment?.version!==contactVersion||game.history.length<game.contact_adjustment.after);
      const adoptArrival=needsArrivalRule(game,game.history.length);
      const adoptDirect=standardContactEligible(game)&&(game.challenge?.par??5)===5&&(!game.no_direct_completion||game.history.length<game.no_direct_completion_after);
      const adoptRecovery=shortLegRecoveryEligible(game)&&(!game.short_leg_recovery||game.history.length<game.short_leg_recovery.after);
      const adoptEntry=doglegEntryEligible(game)&&(game.dogleg_entry?.version!==DOGLEG_ENTRY_VERSION||game.dogleg_entry?.data!==DOGLEG_ENTRY_DATA_ID||game.history.length<game.dogleg_entry.after);
      const adoptCurve=flagContactCurveEligible(game)&&(!game.flag_contact_curve||game.history.length<game.flag_contact_curve.after);
      const adoptBreadth=needsBreadthRule(game,game.history.length);
      const adoptPlacement=game.stage===0?pendingDoglegRules(game,game.history.length):null;
      const adoptFlag=pendingFlagRule(game,game.history.length);
      const adopt=!!adoptFlag||!!adoptPlacement||adoptBreadth||adoptEntry||adoptCurve||adoptRecovery||adoptArrival||adoptDirect||adoptContact||game.waypoint&&(!game.dogleg_finish_rule||game.stage===0&&!game.waypoint_rescue||game.semantic_bunker&&game.bunker_hit_only_after==null);
      const isolate=adopt||!!game.dogleg_entry&&game.stage===0;
      const candidate=isolate?Object.assign(Object.create(Game.prototype),game,{...(game.semantic_bunker&&game.bunker_hit_only_after==null?{bunker_hit_only_after:game.history.length}:{}),history:game.history.slice(),route:game.route.slice(),automatic_shots:game.automatic_shots.slice(),dogleg_finish_rule:game.dogleg_finish_rule??{version:DOGLEG_FINISH_RULE,after:game.history.length},...(game.stage===0&&!game.waypoint_rescue?{waypoint_rescue:{version:WAYPOINT_RESCUE_GEOMETRY,after:game.history.length}}:{})}):game;
      if(adoptArrival)candidate.pair_arrival=newArrivalRule(game.history.length,game.pair_arrival);
      if(adoptDirect){candidate.no_direct_completion=true;candidate.no_direct_completion_after=game.history.length;}
      if(adoptContact)candidate.contact_adjustment=newContactRule(game.history.length,game.contact_adjustment,contactVersion);
      if(adoptRecovery)candidate.short_leg_recovery=newShortLegRecovery(game.history.length);
      if(adoptCurve)candidate.flag_contact_curve=newFlagContactCurve(game.history.length);
      if(adoptEntry)candidate.dogleg_entry=newDoglegEntry(game.history.length,game.dogleg_entry);
      if(adoptBreadth)candidate.breadth_eligibility=newBreadthEligibility(game.history.length);
      if(adoptPlacement)Object.assign(candidate,adoptPlacement);
      if(adoptFlag)Object.assign(candidate,{hole_id:adoptFlag.hole_id,flag_finish_hold:adoptFlag});
      // Only an actual setup entry needs complete direct-access evidence. The hole
      // and ordinary shots remain progressive; prepare before committing any state.
      if(loader&&candidate.dogleg_entry&&candidate.stage===0){
        const preview=Object.assign(Object.create(Game.prototype),candidate,{_entryPreflight:true,history:candidate.history.slice(),route:candidate.route.slice(),automatic_shots:candidate.automatic_shots.slice()});
        const probe=preview.submit(body.word);
        if(probe.waypoint_reached&&preview.history.filter(h=>h.stage===0&&h.success).length>=2)await loader.whenComplete();
      }
      const event=candidate.submit(body.word);game=candidate;return {event,state:game.state()};
    }
    throw Error('Unknown game operation.');
  }};
}
