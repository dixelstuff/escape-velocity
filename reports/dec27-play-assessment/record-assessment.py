from pathlib import Path
import json,hashlib,collections,copy
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=W/'reports/dec27-play-assessment'
read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
a=read(R/'assessment.json');n=read(R/'native-replay.json');f=read(R/'focused-evidence.json');before=read(R/'catalogue-before.json');cat=read(W/'reports/hole-enjoyment/current-catalogue.json');assert cat==before
notes={
937:'SOFT/BAND earns4. Two finished alternatives, SHORT/BACK and SOFT/BAND, show the owner could improve an accessible opening. The final band/swing relationship is familiar.',
938:'LINES/WORDS/STATEMENT earns4 after18 attempts to first finish. The railway/written-language connection and warrant/statement finish are accepted despite effort.',
939:'NOTE/MONEY/BUSINESS earns4, but the comment diagnoses a wider problem: bland, overly open two-shot turns. Keep this hole while carrying that batch-level criticism. This is not a request simply to make openings harder.',
940:'BREAD/SPREAD earns4. “Spread alarm was nice work by me” identifies the rewarding discovery: a familiar food connection becomes spreading alarm.',
941:'NOTE/RECORD earns1. “Too many chord. Please retire it.” This repeats the previous CHORD tee and NOTE opening immediately; repetition is itself the stated objection.',
942:'BASEBALL/SCHOOL/KITCHEN earns1, with no written explanation. Many unrelated first guesses advance before the SCHOOL turn. The play supports concern about broad hub-to-hub drift; no more specific owner reason is invented.',
943:'ARRANGEMENT/VIOLIN/BOW earns1 and forced transitions. The owner explicitly says the tee–dogleg distance encourages random play. Several familiar musical guesses miss while less directed setups advance.',
944:'CITY/JOURNEY earns1: “Meh”. A two-stroke turn is mechanically earned, but the journey stays broad and does not provide a distinctive payoff. The authoring PORT/LOG story did not establish the played route’s appeal.',
945:'MONEY/LOSE earns4. A quick eagle is accepted; extra strokes are not needed to make every hole worthwhile.',
946:'PRICE/BAR/BOUNCER earns1: “Meh”. It eventually reaches the literal dogleg and a close word-family finish, without a rewarding overall journey.',
947:'SUIT/LOUNGE earns4; SUIT/BAR is another finish. The owner chooses ordinary clothing and venue links rather than the frozen ROBE/GLASS branch.',
948:'HOME/LOAN/AGREEMENT earns4 and99; HOME/LOAN/TIME also finishes at89. LODGE’s everyday housing/financial use worked, although first completion took22 attempts. Keep the positive trial evidence.',
949:'RUN/LEGS earns4 and98. A simple contextual opening and familiar body/furniture connection can still be enjoyable.',
950:'FUR/FARM/PRODUCE gives the highest-scored four-stroke route; the feedback route uses DOOR/FARM/PRODUCE. Both are accepted actual alternatives, not synthetic examples.',
951:'HAND/STEEL scores93; the owner prefers HAND/DOCUMENT, which scores88. Both reproduce. Record DOCUMENT as the preferred future example, separate from the numerical best. The scorer reverses the native/ingenuity anchor preference and deserves a bounded Cleverness review.',
952:'SAD/BLUE/PAINT earns4. The emotional-to-colour connection needs its actual setup and is accepted; this is not an automatic basic-colour opening shortcut.',
953:'SIGNAL/FLAG earns4 on the first attempt. The short communications route is explicitly accepted.',
954:'WEIGHT/SUPPORT/FLOCK/SHEPHERD earns1. “Crook needs to go. Too hard in the setting.” There are76 saved journeys and40 misses, including many later retries after the first finish at attempt24. Reaching SUPPORT is easy; useful onward contact into CROOK is the burden.',
955:'CANYON/RIVER/BOAT earns4 and97. The natural physical sequence gives a more grounded route than the frozen SOUND/WATER guess.',
956:'SHEPHERD/FLOCK/POPULAR/MAGIC earns1: “Crook too hard.” Thirteen misses? The exact submission count is recorded separately; repeated ordinary sick/ill and theft guesses fail. The completed opening needs three strokes and feels restricted.',
957:'THIN/SLIGHT earns4. Keep this explicit acceptance of an ordinary size/degree route; generic vocabulary alone does not establish dislike.',
958:'BOOK/COVER earns4 despite14 attempts before completion. The familiar publishing route works for the owner.',
959:'CHEST/BREAK/TELEVISION earns4. Physical furniture and breaking a television supply an accepted alternative to the frozen FILE/DROP/MENU story.',
960:'PRODUCTION/MONEY/BOOK gives the best86; the feedback route QUALITY/MONEY/BOOK scores81. The hole earns4, although the financial hub opening should be considered alongside the wider broad-opening complaint.',
961:'PLANT/TREE/WALK earns1: “Meh”. It completes quickly, but stays in a routine outdoors/travel journey. No hidden difficulty complaint is inferred.',
962:'AWAY/ASIDE/AWAY earns1: “Meh”. The cross-leg reuse of AWAY is legal and replays exactly; this is an uninteresting played loop, not an attempt-count or repeat-rule failure.',
963:'CHICKEN/EGGS/BIRTH earns4. The owner finds a concrete biological route, unlike the frozen BIRD/SPREAD branch. Preserve the accepted result rather than rejecting it from the authoring hypothesis alone.',
964:'FIRST/BOAT/FISH earns1: “Fleet needs to go”. REGISTER–CAR and REGISTER–VEHICLE both miss; a generic FIRST setup reaches BOAT instead. Familiar listed meanings did not create a convincing opening.',
965:'BAY/WINDOW/ENTRANCE/ENTER/WELCOME earns1: “Get rid of fleet”. Three opening strokes and six total strokes are circuitous rather than rewarding; the completed route confirms the weak FLEET–EXIT pairing.',
966:'BACK/OUT earns1: “Meh”. A short directional route after17 attempts is still rejected. The routine played chain matters more than the alternative LEAVE/POWER story.'}
notes[956]=notes[956].replace('Thirteen misses? The exact submission count is recorded separately; repeated','Twelve misses across14 saved journeys; repeated')
for h in a['holes']:h['assessment']=notes[h['number']]
ratings=collections.Counter(h['enjoyment'] for h in a['holes']);prefix={r['number']:r for r in f['actualPrefixes']}
a['summary']={'played':30,'completed':30,'rated':30,'keepers':18,'withdrawalCandidates':12,'awaitingRating':0,'currentBatchJourneys':333,'currentBatchFinishes':38,'actualSubmissions':sum(h['submitted'] for h in a['holes']),'misses':sum(h['misses'] for h in a['holes']),'bestStrokes':dict(collections.Counter(h['best']['strokes'] for h in a['holes'])),'bestOpeningStrokes':dict(collections.Counter(r['openingStrokes'] for r in f['actualPrefixes'])),'previousBatchKeepers':26,'previousBatchRated':30,'directActualLandingArrivals':sum(r['direct']['arrived'] for r in n['directComparisons'])}
a['rulesNote']='Exact saved-rule replay, without retroactive activation or scoring changes. Extra opening strokes do not establish editorial quality. No route searches or additional continuation probes.'
a['scope']='Assessment and exact owner-requested nomination retirements only; no app, selector, examples, design brief, gameplay, pair-grade or scorer change.'
preferred=[{'number':951,'id':next(h['id'] for h in a['holes'] if h['number']==951),'source':a['source'],'route':['muscle','hand','document','forge'],'score':88,'strokes':3,'basis':'Owner says HAND–STEEL is probably not as good as HAND–DOCUMENT; the feedback route is the DOCUMENT route. Preserve for later example curation; do not silently choose the higher score.'}]
a['preferredOwnerExamples']=preferred
write(R/'assessment.json',a)
rows={h['id']:h for h in cat['holes']};ids={h['id'] for h in a['holes']}
for h in a['holes']:
 row=rows[h['id']];fb=h['feedback'];assert row['words']==h['words']==fb['words'];row.update(enjoyment=h['enjoyment'],source=a['source'],played=True,completed=True,feedback_note=fb.get('note',''),review_decision='keep-candidate' if h['enjoyment']>=4 else 'withdrawal-candidate',review_source='reports/dec27-play-assessment/assessment.json',feedback_updated_at=fb['updated_at'])
 for k in ['opening','transitions']:
  if k in fb:row[k]=fb[k]
 if h['number']==951:row['preferred_example_route']=preferred[0]['route'];row['preferred_example_source']='reports/dec27-play-assessment/preferred-owner-examples.json'
assert [h for h in before['holes'] if h['id'] not in ids]==[h for h in cat['holes'] if h['id'] not in ids]
assert [(h['id'],h['active'],h.get('current_number')) for h in before['holes']]==[(h['id'],h['active'],h.get('current_number')) for h in cat['holes']]
cat.update(active_rated4or5=951,active_below4_pending_curation=12,active_latest_reviewed=30,active_latest_played=30,active_latest_completed=30,active_latest_unreviewed=0,active_latest_unfinished=0,active_latest_unplayed=0,active_latest_missing_rating=0,latest_batch_review={'original_range':[937,966],'played':30,'completed':30,'reviewed':30,'keep_candidates':18,'withdrawal_candidates':12,'unreviewed':0,'unfinished':0,'unplayed':0,'missing_completed_rating':0,'curation_applied':False},latest_play_assessment={'path':'reports/dec27-play-assessment/assessment.json','sha256':sha(R/'assessment.json'),'sources':[a['source']],'reason':'All30 completed and rated:18 fours,12 ones. No curation applied.'})
assert cat['active_count']==966 and cat['public_approved_count']==936 and len(cat['holes'])==2316
write(W/'reports/hole-enjoyment/current-catalogue.json',cat)
write(R/'preferred-owner-examples.json',preferred)
write(R/'curation-candidates.json',{'applied':False,'keepers':[{'number':h['number'],'id':h['id'],'enjoyment':h['enjoyment'],'best':h['best'],'feedbackRoute':h['feedback']['route']} for h in a['holes'] if h['enjoyment']>=4],'withdrawalCandidates':[{'number':h['number'],'id':h['id'],'enjoyment':h['enjoyment'],'note':h['feedback'].get('note','')} for h in a['holes'] if h['enjoyment']<4],'unrated':[],'preferredOwnerExamples':preferred})
# Explicit commands in the supplied feedback are owner decisions, not inferred low-rating bans.
poolfile=W/'authoring/word-pool.json';pool=read(poolfile);oldpool=read(R/'pool-read.snapshot.json');assert pool==oldpool
retire={'chord':{'holes':[941],'quotes':['Too many chord. Please retire it.'],'basis':'Repeated CHORD/NOTE opening and explicit owner retirement; #939 remains an accepted4.'},'crook':{'holes':[954,956],'quotes':['Crook needs to go. Too hard in the setting.','Crook too hard.'],'basis':'Owner-requested retirement after two current failures. Earlier successful uses remain valid evidence.'},'fleet':{'holes':[964,965],'quotes':['Fleet needs to go','Get rid of fleet'],'basis':'Owner explicitly requests removal after both current uses.'}}
for w,d in retire.items():
 assert w in pool['pool'];pool['pool'].remove(w);pool['reserve']=sorted(set(pool['reserve'])|{w});pool['words'][w]['status']='reserve';pool['words'][w]['review']={'group':'owner-excluded','basis':d['basis']+' Do not nominate in any endpoint position or reintroduce without explicit owner direction. Existing holes, saved routes and gameplay vocabulary are preserved.','source':'reports/dec27-play-assessment/word-retirements.json'}
pool['updated']='2026-12-27';assert all(pool['words'][w]==v for w,v in oldpool['words'].items() if w not in retire);assert len(pool['pool'])==1047 and len(pool['reserve'])==235
write(R/'word-retirements.json',{'source':a['source'],'appliedToAuthoringPool':True,'reintroductionRequiresOwnerDirection':True,'words':retire,'poolBeforeSha256':sha(R/'pool-read.snapshot.json'),'activeBefore':1050,'activeAfter':1047,'reserveBefore':232,'reserveAfter':235,'gameplayVocabularyChanged':False,'historicalDefinitionsChanged':False})
write(poolfile,pool)
idx=read(W/'data/play-exports/index.json')
for item in idx['exports']:
 p=W/'data/play-exports'/item['file'];assert sha(p)==item['sha256'] and p.stat().st_size==item['bytes']
assert sha(W/'reports/hole-enjoyment/user-overrides.json')==sha(R/'user-overrides-before.json')
write(R/'verification.json',{'sourceSha256':a['sourceSha256'],'indexedExports':len(idx['exports']),'allArchivedHashesMatch':True,'ratings':{'4':18,'1':12},'completed':30,'nativeJourneysVerified':334,'nativeFinishesVerified':38,'newBatchJourneys':333,'outsideBatchJourneys':1,'outsideBatchFinishes':0,'nativeReplayErrors':n['errors'],'bestRouteScoresReproduced':30,'additionalScoresReproduced':2,'multiShotTurnDirectComparisons':19,'directTurnArrivals':0,'actualPlacementEvents':0,'actualFlagHoldEvents':0,'actualFlagRecoveryEvents':0,'activeSelectionUnchanged':966,'publicApprovalsUnchanged':936,'permanentCatalogueRecords':2316,'outsideBatchCatalogueRowsUnchanged':True,'manualOverridesSha256':sha(W/'reports/hole-enjoyment/user-overrides.json'),'catalogueSha256':sha(W/'reports/hole-enjoyment/current-catalogue.json'),'designUnchanged':sha(W/'LEVEL_DESIGN.md')==sha(R/'design-read.snapshot.md'),'poolOnlyExplicitRetirements':['chord','crook','fleet'],'poolSha256':sha(poolfile),'appChanges':False})
print('Recorded18 keeps,12 withdrawal candidates; archived82 exports;334 exact replays;30 best scores +2 additional scores. Retired CHORD/CROOK/FLEET from future nomination only.')
