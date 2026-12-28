from pathlib import Path
import json,hashlib,collections,subprocess
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=W/'reports/dec28-second-play-assessment';C=Path('/private/tmp/wg-dec28-top600-thirty')
read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
a=read(R/'assessment.json');n=read(R/'native-replay.json');f=read(R/'focused-evidence.json');idx=read(W/'data/play-exports/index.json');oldidx=read(R/'index-before.json');before=read(R/'catalogue-before.json');cat=read(W/'reports/hole-enjoyment/current-catalogue.json');batch=read(W/'reports/dec28-top600-thirty/new-holes.json');package=read(W/'reports/dec28-top600-thirty/placement-package-final.json');rules={i['id']:i['rules'] for i in package['items']};x=read(W/a['source']);ids={h['id'] for h in a['holes']};rows={h['id']:h for h in cat['holes']};files=read(R/'unchanged-before.json');checks={}
assert idx['exports'][:-1]==oldidx['exports'];assert len(idx['exports'])==len(oldidx['exports'])+1==84
for entry in idx['exports']:
 p=W/'data/play-exports'/entry['file'];assert p.stat().st_size==entry['bytes'];assert sha(p)==entry['sha256']
entry=idx['exports'][-1];assert sha(entry['source_path'])==sha(W/a['source'])==a['sourceSha256']==entry['sha256'];checks['unchanged_archived_exports']=84
assert len(ids)==30 and [h['id'] for h in a['holes']]==[h['id'] for h in batch]
feedback={h['hole_id']:h for h in x['play']['holeFeedback']}
owner=read(R/'owner-rating-decisions.json');owner_by_id={h['hole_id']:h for h in owner['ratings']};assert set(owner_by_id)=={'daily-2033-03-24','daily-2033-03-31'};assert all(h['enjoyment']==4 for h in owner['ratings'])
for h,definition in zip(a['holes'],batch):
 s=definition['settings'];assert h['words']==[s['start'],s['waypoint']['word'],s['target']]==rows[h['id']]['words'];assert h['number']==rows[h['id']]['current_number'];assert h['completed'] and rows[h['id']]['completed'];fb=feedback.get(h['id']);exported_rating=int(fb['enjoyment']) if fb and fb.get('enjoyment') else None;rating=owner_by_id[h['id']]['enjoyment'] if h['id'] in owner_by_id else exported_rating;assert rating==h['enjoyment']==rows[h['id']]['enjoyment'];assert not fb or fb['route']==h['best']['route'];assert rows[h['id']]['active']
assert [h for h in before['holes'] if h['id'] not in ids]==[h for h in cat['holes'] if h['id'] not in ids]
assert [(h['id'],h['active'],h.get('current_number'),h.get('display_number')) for h in before['holes']]==[(h['id'],h['active'],h.get('current_number'),h.get('display_number')) for h in cat['holes']]
assert len(cat['holes'])==2376 and sum(h['active'] for h in cat['holes'])==1010 and cat['public_approved_count']==980
assert a['groups']['withdrawalCandidates']==[988,997,1000] and a['groups']['awaitingRating']==[]
assert cat['active_rated4or5']==sum(h['active'] and (h['enjoyment'] or 0)>=4 for h in cat['holes'])==1004
assert cat['latest_play_assessment']['sha256']==sha(R/'assessment.json');checks['catalogue']={'definitions':2376,'active':1010,'public':980,'latest_completed':30,'latest_fours':27,'latest_ones':3,'latest_pending_ratings':0,'owner_chat_ratings':2,'unrelated_rows_and_order_exact':True}
assert not n['errors'] and n['verifiedJourneys']==257 and n['newBatchJourneys']==256 and n['verifiedFinishes']==n['newBatchFinishes']==42
assert len(n['scored'])==30
for score in n['scored']:
 assert score['stored']==score['reproduced'];assert abs(score['unrounded']-score['exportedUnrounded'])<1e-9
assert len(n['directComparisons'])==17 and [q['number'] for q in n['directComparisons'] if q['direct']['arrived']]==[1007]
checks['native_replay']={'journeys':257,'finishes':42,'errors':0,'best_route_score_matches':30,'actual_two_shot_landings_checked_directly':17,'direct_arrivals':[1007]}
coverage=collections.Counter()
for j in x['play']['journeys']:
 s=j['state'];id=s['challenge']['id']
 if id not in ids:continue
 rule=rules[id];p=s.get('dogleg_placement');flag=s.get('flag_finish_hold');assert flag==rule['flag_finish_hold'];coverage['flag_bindings']+=1
 if rule.get('dogleg_placement',{}).get('words'):
  assert p==rule['dogleg_placement'];coverage['nonempty_placement_bindings']+=1
 else:assert p is None;coverage['empty_placement_bindings']+=1
assert coverage=={'flag_bindings':256,'nonempty_placement_bindings':172,'empty_placement_bindings':84}
assert len([q for q in package['items'] if q['words']])==18 and sum(len(q['words']) for q in package['items'])==175
checks['saved_rules']=dict(coverage)
assert all(sha(W/file)==value for file,value in files.items() if file!='reports/hole-enjoyment/user-overrides.json');checks['brief_pool_agents_unchanged']=True
old_overrides=read(R/'overrides-before.json');overrides=read(W/'reports/hole-enjoyment/user-overrides.json');assert overrides['ratings']==old_overrides['ratings']+owner['ratings'];assert cat['user_overrides_sha256']==sha(W/'reports/hole-enjoyment/user-overrides.json');checks['owner_overrides']={'prior_records_exact':True,'new_explicit_fours':2}
candidates=read(R/'curation-candidates.json');assert len(candidates['keepers'])==27 and len(candidates['withdrawals'])==3 and not candidates['awaitingRating'];assert cat['latest_batch_review']['reviewed']==30 and cat['latest_batch_review']['keep_candidates']==27 and cat['active_latest_missing_rating']==0
scope=read(W/'reports/dec28-top600-thirty/runtime-scope.json');count=0
for file,binding in scope['scopes'].items():
 if file.startswith('static/'):
  assert sha(C/file)==binding['after'],file;count+=1
assert subprocess.check_output(['git','rev-parse','HEAD'],cwd=C,text=True).strip()==a['productionBase']==cat['active_release']=='d6eb74ece385770126bd6eecaabcc4cf5b957654'
checks['published_runtime_unchanged']={'files_checked':count,'commit':a['productionBase'],'no_deployment':True}
(R/'verification.json').write_text(json.dumps({'status':'passed','scope':a['scope'],'checks':checks},indent=2)+'\n');print(json.dumps(checks,indent=2))
