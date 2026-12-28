from pathlib import Path
import json,hashlib,copy
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=W/'reports/dec28-second-play-assessment'
read=lambda p:json.loads(Path(p).read_text())
def write(p,v):Path(p).write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n')
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
source='reports/dec28-second-play-assessment/owner-rating-decisions.json'
a=read(R/'assessment.json');cat=read(W/'reports/hole-enjoyment/current-catalogue.json');overrides=read(W/'reports/hole-enjoyment/user-overrides.json');old=read(R/'overrides-before.json');rows={h['id']:h for h in cat['holes']}
question='What enjoyment ratings (1–5) would you give #982 GUITAR → WEATHER → ADMISSION and #989 CARD → SHIP → HEARING? Both are completed but have no rating in the export.'
ratings=[]
for number in [982,989]:
 h=next(h for h in a['holes'] if h['number']==number)
 ratings.append({'hole_id':h['id'],'display_number_at_decision':number,'words':h['words'],'enjoyment':4,'owner_instruction':'Both 4','question_context':question,'recorded_date':'2026-12-28','source':source,'manual_override':True,'app_selection_changed':False})
write(R/'owner-rating-decisions.json',{'scope':'Explicit owner enjoyment ratings only. No curation, app, route, pool, design or scoring change.','owner_instruction':'Both 4','question_context':question,'ratings':ratings})
assert overrides['ratings'][:len(old['ratings'])]==old['ratings']
for record in ratings:
 prior=next((h for h in overrides['ratings'] if h['hole_id']==record['hole_id']),None)
 if prior:assert prior==record
 else:overrides['ratings'].append(record)
write(W/'reports/hole-enjoyment/user-overrides.json',overrides)
for h in a['holes']:
 if h['number'] not in [982,989]:continue
 h.update(exportedEnjoyment=None,enjoyment=4,ownerRating=next(r for r in ratings if r['hole_id']==h['id']))
 if h['number']==982:h['assessment']='4, explicitly supplied in chat: first PICK/HOT/TOPIC finishes in four strokes at89; AIR/SERVICE improves to three strokes at86. Different actual landings produce different onward routes. Export had no rating; owner says “Both 4”.'
 else:h['assessment']='4, explicitly supplied in chat: DECK/BOARD finishes in three strokes after seven second-leg misses. The approved direct opening still leaves onward exploration. Export had no rating; owner says “Both 4”.'
 row=rows[h['id']];row.update(enjoyment=4,source=source,export_source=a['source'],manual_override=True,review_decision='keep-candidate',review_source='reports/dec28-second-play-assessment/assessment.json')
a['ratings']={'4':27,'1':3};a['groups']['keepers']=[h['number'] for h in a['holes'] if h['enjoyment']>=4];a['groups']['awaitingRating']=[];a['summary'].update(rated=30,keepers=27,awaitingRating=0);a['ratingProvenance']={'exportRatings':28,'ownerChatRatings':2,'ownerDecisionSource':source,'rawExportUnchanged':True}
write(R/'assessment.json',a)
cat.update(user_overrides_sha256=sha(W/'reports/hole-enjoyment/user-overrides.json'),active_rated4or5=sum(h['active'] and (h['enjoyment'] or 0)>=4 for h in cat['holes']),active_latest_reviewed=30,active_latest_unreviewed=0,active_latest_missing_rating=0)
cat['latest_batch_review'].update(reviewed=30,keep_candidates=27,unreviewed=0,missing_completed_rating=0)
cat['latest_play_assessment'].update(sha256=sha(R/'assessment.json'),sources=[a['source'],source],reason='All30 completed/rated:27 fours,3 ones. Owner supplied missing ratings for982 and989 as4. Assessment only; no curation applied.')
write(W/'reports/hole-enjoyment/current-catalogue.json',cat)
c=read(R/'curation-candidates.json')
for h in a['holes']:
 if h['number'] not in [982,989]:continue
 record={'number':h['number'],'id':h['id'],'words':h['words'],'enjoyment':4,'route':h['best']['route'],'strokes':h['best']['strokes'],'score':h['best']['score'],'feedback':'Owner explicitly rated4 in chat; no exported comment.','ratingSource':source,'routeSource':'Fewest-strokes played route, highest-Cleverness tie-break; no exported feedback route.'}
 c['keepers']=[v for v in c['keepers'] if v['id']!=h['id']]+[record]
c['keepers'].sort(key=lambda h:h['number']);c['awaitingRating']=[];c['ownerRatingSource']=source
write(R/'curation-candidates.json',c)
p=R/'README.md';s=p.read_text()
s=s.replace('All 30 completed. The export contains 25 enjoyment 4s, three enjoyment 1s and two completed holes without ratings (#982,#989). The three withdrawal candidates are#988,#997,#1000. Ratings have been requested for the two missing cases; no enjoyment rating is inferred from completion or Cleverness.', 'All 30 completed and rated: 27 enjoyment 4s and three enjoyment 1s. The export supplied 28 ratings; the owner subsequently rated #982 and #989 both 4 in chat. The three withdrawal candidates are #988, #997 and #1000. No rating is inferred from completion or Cleverness.')
s=s.replace('This continues the previous batch’s strong acceptance: 25 of 28 rated holes earn 4, versus 27 of 30 in the previous batch. Those are similarly positive results; the two unrated cases prevent a final 30-hole comparison.','This matches the previous batch’s strong acceptance: 27 of 30 holes earn 4 in each batch.')
s=s.replace('The nine fixed owner-approved openings have six 4s, one 1 (#988), and two missing ratings.','The nine fixed owner-approved openings have eight 4s and one 1 (#988).')
s=s.replace('Missing ratings remain pending.','Both missing export ratings are resolved by the owner’s explicit chat response.')
for h in a['holes']:
 if h['number'] not in [982,989]:continue
 ls=s.splitlines();ls=[f"|{h['number']}|{h['id']}|4|{' → '.join(w.upper() for w in h['best']['route'])}|{h['best']['strokes']} / {h['best']['score']}|{h['assessment']}|" if line.startswith(f"|{h['number']}|") else line for line in ls];s='\n'.join(ls)+'\n'
if '[Owner rating decisions]' not in s:s+='\n[Owner rating decisions](owner-rating-decisions.json): “Both 4” for #982 and #989. Raw export, saved journeys and examples remain unchanged.\n'
p.write_text(s)
p=W/'reports/hole-enjoyment/README.md';marker='28 December owner-rating follow-up for #982 and #989:'
if marker not in p.read_text():
 with p.open('a') as f:f.write('\n'+marker+' both explicitly4 (“Both 4”). Latest batch now27 fours and3 ones, all30 completed/rated; no pending ratings. Keep candidates only; selection and app unchanged. [Decision](../dec28-second-play-assessment/owner-rating-decisions.json).\n')
print('Recorded both4;27 keep candidates,3 withdrawal candidates. No curation applied.')
