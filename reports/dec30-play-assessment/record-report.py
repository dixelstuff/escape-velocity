from pathlib import Path
import json,copy,hashlib,collections,statistics,subprocess

W=Path('/Users/andrew/Documents/Codex/escape velocity');R=Path(__file__).resolve().parent
read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def write(p,v):Path(p).write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n')
a=read(R/'assessment.json');n=read(R/'native-replay.json');scores={s['id']:s for s in n['scored']}
notes={
1007:'4: HIT/ASSAULT is an accepted three-stroke journey. The route and rating survive in feedback, but neither supplied export retains this hole’s saved journey. Keep that provenance limitation separate from completion or enjoyment.',
1008:'1: JAM immediately suggests TRAFFIC and the repeated association is no longer fun. TRAFFIC/FLOW finishes in three strokes. TRAFFIC was an explicitly planned direct landing that authoring approved; the failure was the interest judgment, not an omitted mechanical probe.',
1009:'4: FINGER/POINT/RACE joins physical action, concern and a race/dash finish. POINT genuinely requires FINGER from JAR. The owner accepts a familiar four-stroke journey.',
1010:'4: CLOUD/PLANE/LIGHT is the selected route, improving the earlier CLOUD/FLY/LIGHT score from62 to76 at the same four strokes. The actual second landing matters; PLANE fails directly from DREAM.',
1011:'1: The owner finds both HORSE/FLY and SADDLE/LOCK borderline. HORSE–FLY has existing grade5 support, while SADDLE–LOCK has no recognised pair and finishes on ordinary range/contact. The99 score reproduces but is a useful scoring-calibration referral; it does not reverse the rejection.',
1012:'4, explicitly supplied in chat: ORGANIC/SALAD/MENU is kept. SALAD needs ORGANIC from MASS. The previous missing Cleverness report is now present at88 and reproduces.',
1013:'4: TENNIS/SHIRT/DARK is accepted in four strokes. SHIRT needs TENNIS from SERVE. The previous missing Cleverness report is now present at87 and reproduces; the limited plural rescue records SHIRTS as the destination identity.',
1014:'1, “Meh”: GAS/BREATHE/LIFE is an uninteresting journey despite14 recorded misses and16 attempts before the first finish. BREATHE requires GAS from ADDRESS. Mechanical setup dependence did not establish enjoyment; do not describe this as merely too open.',
1015:'4: WRITE/CHECK gives a compact writing/payment change of meaning. The three-stroke finish is explicitly accepted.',
1016:'1, “Meh”: SEND/PAPER/LIGHT produces a flat four-stroke journey. PAPER genuinely needs SEND. The authored SEAL/CANDLE branches and their former OFF finish did not establish the interest of the owner’s actual route; OFF is now globally excluded.',
1017:'4: PRACTICE/DANCE/EXERCISE is an accepted four-stroke progression. DANCE genuinely requires PRACTICE from DRAFT.',
1018:'4: LAST/WIN/BOXING is the selected route, using “last resort” before the sport/shadow-boxing turn. WIN needs LAST. The higher-scoring LAST/FAME/CAST route remains a separate result rather than replacing the owner’s choice.',
1019:'4: AWAY/SIDE/OUT is an accepted four-stroke route. SIDE needs AWAY from SHOVE. These short general words were acceptable in this particular journey; no global rejection is inferred.',
1020:'4: MISTAKE/STRIKE/MESSAGE is the owner-selected route. STRIKE needs MISTAKE. The owner searched substantially and accepted the result; the numerically stronger MISTAKE/FAULT/CODE route is kept separately.',
1021:'4: BILL/WATER/OCEAN gives a clear billing-to-water context change. WATER requires BILL from ACCOUNT and opens the onward dive route.',
1022:'4: CLOCK/FACE/WALL completes on the first attempt. FACE fails directly from DIAL. The familiar clock-face change of reading produces an accepted journey without requiring extra difficulty.',
1023:'4: “Heart is pretty obvious choice for pulse but still very good.” The selected HEART/ATTACK route scores88; the separate HEART/ARTERY best scores91. Fourteen second-leg misses across exploration show that an accessible HEART landing still supported onward searching.',
1024:'4: OXYGEN/BREATH is accepted on the first attempt in three strokes. The physical beginning turns into “draw breath”; do not reject it solely for being short.',
1025:'1, “Meh”: MOMENT/DRINK/LOUD is dull despite17 misses and13 attempts before the first finish. DRINK genuinely needs MOMENT from SILENCE. This is another case where additional friction would not by itself improve the journey.',
1026:'4: CLOSURE/CLOSE/OPEN is the selected route, changing from closing a port/gap to an open serve. CLOSE needs CLOSURE. The slightly higher-scoring alternative is preserved separately.',
1027:'4: DOOR/SHED is an accepted three-stroke physical journey with ordinary bolt/door and tin-shed connections.',
1028:'4: OFFER/MARKET is an accepted compact declaration/offer-to-market-bubble journey.',
1029:'4: BOOK/SET finishes on the first attempt in three strokes. A leaf/page reading turns into a set/pair reading; this short, familiar route is explicitly accepted.',
1030:'4: STYLE/FLAVOR/RESTAURANT changes poetic style to mint flavour and a restaurant/club finish. FLAVOR needs STYLE. The chosen route took exploration but produced an accepted journey.',
1031:'4: DIRT/PARK/CAR is an accepted four-stroke progression from ground to a parked vehicle. PARK needs DIRT from CRAWL.',
1032:'1: TREE is too obvious for HILL/ROOT, and BIG makes the onward finish too easy. TREE was a planned, knowingly accepted direct landing. The94 score reproduces; BIG receives existing TREE/BIG basic support and BIG–SHOT grade5 protection. This is a scoring-calibration and editorial follow-up, not a replay discrepancy.',
1033:'4, with reservation: “A bit easy but okay I guess.” LINE/THOUGHT is accepted in three strokes. Preserve the4 and the difficulty caveat together.',
1034:'4: DEEP/VISION/HOPE is an accepted four-stroke change of context. VISION needs DEEP from BORE. The owner took time to find the route but did not report restriction or weak connections.',
1035:'4: FABRIC/MATERIAL/IRON is the selected route. The owner notes the tee and flag share territory but still calls it a nice hole. MATERIAL needs FABRIC. Keep this clearer route rather than automatically choosing the equal-score route that repeats FABRIC.',
1036:'4: SOURCE/INVESTIGATE/DEATH is the selected route. INVESTIGATE needs SOURCE. The owner’s verb route scores72; the separate INVESTIGATION variant scores77. Preserve the selected wording for future example curation.'}
assert set(notes)=={h['number'] for h in a['holes']}
for h in a['holes']:
 h['assessment']=notes[h['number']]
 j=h.get('ownerRouteSavedFinish')
 h['ownerRouteCleverness']=scores[j['journeyId']]['currentScore'] if j else None
 if h['best']:h['best']['currentScore']=scores[h['best']['journeyId']]['currentScore']
first=[h['firstFinish']['attempt'] for h in a['holes'] if h['firstFinish']]
a['summary']={'completed':30,'completionFromSavedState':29,'completionFromFeedbackOnly':1,'rated':30,'fours':24,'ones':6,'exportRatings':29,'ownerChatRatings':1,'uniqueBatchJourneys':len(n['verified']),'recordedFinishes':len(n['scored']),'actualSubmissions':sum(h['submitted'] for h in a['holes']),'misses':sum(h['misses'] for h in a['holes']),'ownerRouteStrokes':dict(collections.Counter(h['ownerRouteStrokes'] for h in a['holes'])),'medianFirstFinishAttempt':statistics.median(first),'directChecks':len(n['directComparisons']),'directShortcutArrivals':[x['number'] for x in n['directComparisons'] if x.get('direct',{}).get('arrived')],'openingFeedback':dict(collections.Counter(h['feedback'].get('opening') for h in a['holes'] if h.get('feedback'))),'transitionFeedback':dict(collections.Counter(h['feedback'].get('transitions') for h in a['holes'] if h.get('feedback')))}
a['followUps']={'scoring':[{'number':1011,'score':99,'finding':'Owner rejects both borderline connections; HORSE–FLY is published grade5, SADDLE–LOCK is unrecognised but passes ordinary range/contact. Score reproduces. Candidate calibration referral, not an inferred pair-grade change.'},{'number':1032,'score':94,'finding':'BIG is protected by incoming TREE/BIG recognition and active/onward BIG–SHOT5. Owner dislikes its predictable comparative route. Score reproduces; preserve the grading and shelved option-count decision.'}],'authoring':[{'numbers':[1008,1032],'finding':'TRAFFIC and TREE were named planned direct landings and explicitly approved. Mechanical probes ran; the subjective interest judgment was wrong.'},{'numbers':[1014,1016,1025],'finding':'Meh denotes dull journeys. Two took substantial exploration. Required setups and more difficulty are insufficient editorial criteria.'},{'numbers':[1023,1024,1029,1033,1035],'finding':'Preserve explicit acceptance of an obvious opening, fast completion, easy route or shared tee/flag territory when the whole journey is liked.'}],'loadFailure':'Both previously missing reports are now saved as current scorer21 at88 and87 and reproduce exactly. Four older reports remain scorer20 but also reproduce, and their current scorer21 values are unchanged.','coverage':'All270 batch journeys carry exact flag bindings;152 nonempty placement bindings and118 empty-list cases match. No submitted placement or flag-hold event occurs, so these exports add no observed held-shot recovery test.'}
write(R/'assessment.json',a)

# Align the local inventory to the already-published OFF release, without applying new curation.
catpath=W/'reports/hole-enjoyment/current-catalogue.json';before=read(R/'catalogue-before.json');current=read(catpath);assert current==before
cat=copy.deepcopy(before);selection=read(R/'published-selection.json');positions={h['id']:h['number'] for h in selection['holes']};old_active={h['id'] for h in before['holes'] if h['active']};new_active=set(positions)
assert old_active-new_active=={'daily-2032-04-26'} and not new_active-old_active
alignment=[]
for row in cat['holes']:
 old=(row['active'],row.get('current_number'),row.get('display_number'));num=positions.get(row['id'])
 row.update(active=num is not None,current_number=num,display_number=num)
 if old!=(row['active'],num,num):alignment.append({'id':row['id'],'before':old,'after':[row['active'],num,num]})
 if row['id']=='daily-2032-04-26':row.update(curation_decision='withdraw',curation_source='reports/off-complete-removal-2026-12-29/deployment/REPORT.md',retirement_reason='Explicit owner withdrawal in the published OFF/outgoing release; existing enjoyment rating preserved.')
lookup={h['id']:h for h in cat['holes']};owner=read(R/'owner-rating-decisions.json')['ratings'][0]
overrides_path=W/'reports/hole-enjoyment/user-overrides.json';old_overrides=read(R/'overrides-before.json');overrides=read(overrides_path);assert overrides==old_overrides
assert owner['hole_id'] not in {x['hole_id'] for x in overrides['ratings']}
override={**owner,'source':'reports/dec30-play-assessment/owner-rating-decisions.json'};overrides['ratings'].append(override);write(overrides_path,overrides)
for h in a['holes']:
 row=lookup[h['id']];assert row['words']==h['words'] and row['enjoyment'] is None;fb=h.get('feedback')
 row.update(enjoyment=h['enjoyment'],source='reports/dec30-play-assessment/owner-rating-decisions.json' if h['ratingSource']=='owner-chat' else 'data/play-exports/'+h['ratingSource'],played=True,completed=True,completion_evidence=h['completionEvidence'],review_status='reviewed',review_decision='keep-candidate' if h['enjoyment']>=4 else 'withdrawal-candidate',review_source='reports/dec30-play-assessment/assessment.json',assessment=h['assessment'],owner_route=h['ownerRoute'])
 if fb:
  row.update(feedback_note=fb.get('note',''),feedback_updated_at=fb['updated_at'])
  for key in ['opening','transitions']:
   if key in fb:row[key]=fb[key]
cat.update(active_release='e004aac0228f6e7493efe91b4571c4d0f3121b27',active_count=1036,public_approved_count=1006,user_overrides_sha256=sha(overrides_path),active_rated4or5=sum(h['active'] and h['enjoyment'] in [4,5] for h in cat['holes']),active_below4_pending_curation=6,active_latest_reviewed=30,active_latest_played=30,active_latest_completed=30,active_latest_unreviewed=0,active_latest_unfinished=0,active_latest_unplayed=0,active_latest_missing_rating=0,latest_batch_review={'original_range':[1008,1037],'current_range':[1007,1036],'played':30,'completed':30,'reviewed':30,'keep_candidates':24,'withdrawal_candidates':6,'unreviewed':0,'unfinished':0,'unplayed':0,'missing_completed_rating':0,'curation_applied':False},latest_play_assessment={'path':'reports/dec30-play-assessment/assessment.json','sha256':sha(R/'assessment.json'),'sources':[a['source'],'data/play-exports/word-golf-play-2026-12-29T07-20-38-717Z.json'],'reason':'All30 completed and rated:24 fours and6 ones, including explicit chat4 for MASS/TOSS/ANSWER. Assessment only; the latest batch remains active pending curation.'})
assert len(cat['holes'])==2406 and cat['active_rated4or5']==1027
write(catpath,cat)
write(R/'catalogue-selection-alignment.json',{'scope':'Record the already-published #348 withdrawal and consequent renumbering; no new selection change.','publication':'e004aac0228f6e7493efe91b4571c4d0f3121b27','newBatchCurationApplied':False,'changes':alignment,'public':1006,'active':1036})
write(R/'curation-candidates.json',{'scope':'Recorded decisions for later curation; no reorder, withdrawal or publication performed by this assessment.','keepers':[{'number':h['number'],'originalNumber':h['originalBatchNumber'],'id':h['id'],'words':h['words'],'enjoyment':4,'route':h['ownerRoute'],'strokes':h['ownerRouteStrokes'],'score':h['ownerRouteCleverness'],'routeEvidence':h['completionEvidence'],'comment':h.get('feedback',{}).get('note','') if h.get('feedback') else 'Explicit chat: 4 — keep'} for h in a['holes'] if h['enjoyment']==4],'withdrawals':[{'number':h['number'],'originalNumber':h['originalBatchNumber'],'id':h['id'],'words':h['words'],'enjoyment':1,'comment':h['feedback']['note']} for h in a['holes'] if h['enjoyment']==1],'awaitingRating':[]})

headline='30 December assessment of current#1007–1036:'
p=W/'reports/hole-enjoyment/README.md';text=p.read_text();assert headline not in text
p.write_text(text.rstrip()+'\n\n'+headline+' all30 completed/rated:24 fours,6 ones (#1008,#1011,#1014,#1016,#1025,#1032). MASS/TOSS/ANSWER explicitly4 in chat. All270 batch histories and39 recorded scores reproduce;19 actual two-shot dogleg landings fail directly from the tee. #1007 retains feedback-only completion evidence. The local inventory is aligned to the previously published #348 withdrawal; no new curation is applied. Borderline FLY/HORSE/SADDLE99 and predictable HILL/TREE/BIG94 are scoring-calibration follow-ups. [Assessment](../dec30-play-assessment/README.md).\n')

rows=[]
for h in a['holes']:
 score=h['ownerRouteCleverness'];value='— (feedback only)' if score is None else str(score)
 rows.append('|'+ '|'.join([str(h['number']),h['id'],str(h['enjoyment']),' → '.join(w.upper() for w in h['ownerRoute']),str(h['ownerRouteStrokes'])+' / '+value,h['assessment']])+'|')
report=f'''# 30 December play assessment — current holes1007–1036

All30 completed and rated:24 enjoyment4s and6 enjoyment1s. The owner supplied the missing MASS/TOSS/ANSWER rating as4 in chat. Withdrawal candidates are **#1008,#1011,#1014,#1016,#1025,#1032**. Numbers use the current published OFF-free selection: the original playtest range1008–1037 shifted down by one after the separate #348 withdrawal. Every result is matched by permanent ID.

Assessment, archival and local enjoyment records only. No latest-batch curation, app, public/admin reorder, examples, word pool, design brief, pair grade, model, formula or deployment change is made. The local catalogue records the already-published #348 withdrawal so its positions match the app; all historical numerical ratings remain preserved.

## What worked

The clearest lesson is to judge the full journey. #1023 explicitly accepts HEART as an obvious PULSE landing because the hole is still very good. Its onward exploration includes14 second-leg misses. #1024 and#1029 are first-attempt three-stroke keeps. #1033 is easy but accepted with a caveat; #1035 is liked despite shared tee/flag territory. These are explicit exceptions to any blanket rule against accessible openings, short routes or endpoint proximity.

Several accepted routes give useful changes of reading: #1021 BILL→WATER→OCEAN moves from account/bill to water; #1022 CLOCK→FACE→WALL turns the clock reading into a physical wall; #1030 STYLE→FLAVOR→RESTAURANT joins poem style to mint flavour and club/restaurant; #1029 BOOK→SET gives the leaf/page and pair/set readings. The current stats include11 three-stroke and19 four-stroke owner-selected routes.

Owner-selected routes are kept separately from numerical bests. #1018 prefers WIN/BOXING over its higher-scoring FAME/CAST route; #1020 selects STRIKE/MESSAGE rather than FAULT/CODE; #1023 selects ATTACK (88) rather than ARTERY (91); #1035 selects IRON rather than the equal-score repeat of FABRIC; #1036 selects INVESTIGATE (72) rather than INVESTIGATION (77). Future example curation should preserve the selected routes, with native validation at that time.

## Why the six failed

#1008 is repetitive rather than obscure: JAM automatically prompts TRAFFIC. #1032 similarly exposes TREE for HILL/ROOT and a generic BIG→SHOT finish. Both direct landings were explicitly planned and approved in authoring. The mechanical probes were present; the editorial decision to call those discoveries interesting was wrong.

#1011 is rejected for borderline connections at both ends. A recognised compound at the tee does not establish that the journey feels convincing. #1014,#1016 and#1025 are “Meh”, which the owner has defined as dull or uninteresting journeys. #1014 records14 misses and#1025 records17, so additional friction alone would not address those rejections. Preserve useful breadth while choosing more rewarding meaning changes.

## Gameplay and scoring follow-ups

- **#1011 scores99:** HORSE–FLY is published grade5. SADDLE–LOCK is not recognised; raw contact0.192699 passes its automatic range-finish requirement0.155771. The score reproduces exactly. This is a calibration referral because the owner finds both connections borderline; no pair regrade is inferred.
- **#1032 scores94:** BIG is protected by incoming TREE/BIG basic recognition and active/onward BIG–SHOT5. The existing generic-word treatment therefore leaves it protected. The owner finds the journey obvious. This is another calibration referral, with no scoring or permission change here and no reopening of shelved option-count scoring.
- **Previous load failures are resolved in this export:** MASS/TOSS/ANSWER and SERVE/GEAR/SPACE now have current reports88 and87. Four older reports remain at scorer20; all reproduce and their scorer21 values are unchanged.

## Evidence and limits

The new export is archived unchanged and indexed by SHA256. All87 indexed exports were checked for matching permanent IDs; only the two29December exports contain this batch. They share28 journey IDs. Selecting the later version yields270 unique batch journeys, plus one unrelated unfinished DRIVE hole in the latest export. No retry or carried-forward event is counted twice.

All270 batch histories restore exactly under saved rules; all39 recorded finishes reproduce their stored scores, including35 scorer21 and4 scorer20 reports. All19 actual second-shot dogleg landings checked from the tee fail directly, using their original settings and fixed thresholds. These are one-shot counterfactuals of played words, not a route search.

The saved rule bindings match for all270 flag rows,152 nonempty dogleg rows and118 empty-list cases. No actual dogleg-placement, flag-hold or follow-up recovery event occurs in the deduplicated submissions. These plays therefore verify carried bindings, not a fresh observed held-shot recovery. There are323 actual nonautomatic submissions and174 misses; first-finish attempt median is{a['summary']['medianFirstFinishAttempt']:g}. These counts describe exploration, not enjoyment.

Current#1007 SHOT/PLATE/COMPLAINT survives only in owner feedback as HIT/ASSAULT,3strokes and rating4. No supplied indexed export retains its full journey or Cleverness report, so none is invented. The other29 holes have native saved finishes. Export headline player stats are not used as the completeness inventory because stats describe retained/current-scored achievements and exports omit older-batch route states.

## Hole records

The routes and Cleverness below are the owner's selected feedback routes, not automatic replacements with higher-scoring alternatives. All ratings are explicit.

| Current hole | Permanent ID | Rating | Owner route | Strokes / Cleverness | Assessment |
|---|---|---|---|---|---|
'''+ '\n'.join(rows)+'\n'
# Derive indexed count rather than freezing it in narrative.
report=report.replace('All87 indexed exports',f"All{a['indexedExportsChecked']} indexed exports")
(R/'README.md').write_text(report)
print(json.dumps(a['summary'],indent=2))
