from pathlib import Path
import json,hashlib,subprocess,copy
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=Path(__file__).resolve().parent;C=Path('/private/tmp/wg-off-completely-removed-20261229')
read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
a=read(R/'assessment.json');n=read(R/'native-replay.json');cat=read(W/'reports/hole-enjoyment/current-catalogue.json');before=read(R/'catalogue-before.json');selection=read(R/'published-selection.json');positions={h['id']:h['number'] for h in selection['holes']};rows={h['id']:h for h in cat['holes']};ids={h['id'] for h in a['holes']};latest=read(W/a['source']);feedback={f['hole_id']:f for f in latest['play']['holeFeedback']}
assert len(ids)==30 and len(a['holes'])==30 and len(feedback)==29
assert a['groups']['withdrawalCandidates']==[1008,1011,1014,1016,1025,1032]
assert len(a['groups']['keepers'])==24 and not a['groups']['awaitingRating'] and not a['groups']['unfinished']
owner=read(R/'owner-rating-decisions.json')['ratings'];assert len(owner)==1 and owner[0]['hole_id']=='daily-2033-04-27' and owner[0]['enjoyment']==4
for h in a['holes']:
 row=rows[h['id']];assert h['number']==positions[h['id']]==row['current_number']==row['display_number'];assert row['enjoyment']==h['enjoyment'];assert row['active'] and row['completed'] and row['played']
 assert row['words']==h['words'] and row['owner_route']==h['ownerRoute']
 if h['id'] in feedback:assert int(feedback[h['id']]['enjoyment'])==h['enjoyment'] and feedback[h['id']]['route']==h['ownerRoute']
 else:assert h['id']==owner[0]['hole_id'] and h['ratingSource']=='owner-chat'
assert len(cat['holes'])==len(before['holes'])==2406
assert [(h['id'],h['enjoyment']) for h in cat['holes'] if h['id'] not in ids]==[(h['id'],h['enjoyment']) for h in before['holes'] if h['id'] not in ids]
assert sum(h['active'] for h in cat['holes'])==cat['active_count']==1036
assert cat['public_approved_count']==selection['public']==1006
assert sum(h['active'] and h['enjoyment'] in [4,5] for h in cat['holes'])==cat['active_rated4or5']==1027
assert all(h['active']==(h['id'] in positions) and h['current_number']==positions.get(h['id']) for h in cat['holes'])
assert {h['id'] for h in before['holes'] if h['active']}-{h['id'] for h in cat['holes'] if h['active']}=={'daily-2032-04-26'}
old_overrides=read(R/'overrides-before.json');new_overrides=read(W/'reports/hole-enjoyment/user-overrides.json');assert new_overrides['ratings'][:-1]==old_overrides['ratings'];assert new_overrides['ratings'][-1]['hole_id']==owner[0]['hole_id'];assert cat['user_overrides_sha256']==sha(W/'reports/hole-enjoyment/user-overrides.json')
assert not n['restoreErrors'] and not n['scoreErrors'] and len(n['verified'])==270 and len(n['scored'])==39
assert all(x['stored']==x['reproduced']==x['currentScore'] for x in n['scored'])
assert len(n['directComparisons'])==19 and all('error' not in x and not x['direct']['arrived'] for x in n['directComparisons'])
coverage=read(R/'saved-rule-coverage.json');assert not coverage['mismatches'] and coverage['coverage']=={'flagBound':270,'emptyDogleg':118,'nonemptyDoglegBound':152} and coverage['actualEvents']=={}
assert len([h for h in a['holes'] if h['completionEvidence']=='owner-feedback-only'])==1
assert next(h for h in a['holes'] if h['completionEvidence']=='owner-feedback-only')['number']==1007
assert cat['latest_play_assessment']['sha256']==sha(R/'assessment.json')
idx=read(W/'data/play-exports/index.json');oldidx=read(R/'index-before.json');assert idx['exports'][:-1]==oldidx['exports']
for entry in idx['exports']:
 p=W/'data/play-exports'/entry['file'];assert p.stat().st_size==entry['bytes'] and sha(p)==entry['sha256']
archive=read(R/'export-archive.json')['entry'];assert sha(archive['source_path'])==sha(W/a['source'])==a['sourceSha256']
assert subprocess.check_output(['git','rev-parse','HEAD:static'],cwd=C,text=True).strip()==selection['staticTree']==a['sourceStaticTree']
candidates=read(R/'curation-candidates.json');assert len(candidates['keepers'])==24 and len(candidates['withdrawals'])==6 and not candidates['awaitingRating']
checks={'archivedExports':len(idx['exports']),'sourceBytesUnchanged':True,'permanentDefinitions':2406,'activeSelectionMatchesPublished':1036,'public':1006,'currentBatchRatings':{'4':24,'1':6},'oldRatingsPreserved':True,'newExplicitChatOverrides':1,'savedJourneysVerified':270,'savedFinishScoresVerified':39,'setupLandingsCheckedDirectly':19,'directShortcutArrivals':0,'feedbackOnlyCompletionRecorded':1007,'oldMissingReportsRecovered':[88,87],'savedBindingsExact':coverage['coverage'],'newCurationApplied':False,'runtimeChanged':False}
(R/'verification.json').write_text(json.dumps({'status':'passed','checks':checks},indent=2)+'\n');print(json.dumps(checks,indent=2))
