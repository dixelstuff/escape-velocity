from pathlib import Path
import json,hashlib,collections
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=W/'reports/dec26-second-play-assessment';read=lambda p:json.loads(p.read_text());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
a=read(R/'assessment.json');b=read(R/'catalogue-before.json');c=read(W/'reports/hole-enjoyment/current-catalogue.json');source=read(W/a['source']);native=read(R/'native-replay.json');focus=read(R/'focused-evidence.json');ids={h['id'] for h in a['holes']};fb={h['hole_id']:h for h in source['play']['holeFeedback']};owner={h['hole_id']:h for h in read(R/'owner-rating-decisions.json')['decisions']};rows={h['id']:h for h in c['holes']}
assert len(ids)==30 and len(a['holes'])==30
assert {h['number'] for h in a['holes']}==set(range(911,941))
for h in a['holes']:
 f=fb.get(h['id']);rating=owner[h['id']]['enjoyment'] if h['id'] in owner else int(f['enjoyment']) if f and f.get('enjoyment') else None
 assert h['enjoyment']==rows[h['id']]['enjoyment']==rating
 assert not f or f['words']==h['words']
 assert any(j['id']==h['best']['journeyId'] and j['state']['challenge']['id']==h['id'] and j['state']['won'] for j in source['play']['journeys'])
assert [h for h in b['holes'] if h['id'] not in ids]==[h for h in c['holes'] if h['id'] not in ids]
assert [(h['id'],h['active'],h.get('current_number')) for h in b['holes']]==[(h['id'],h['active'],h.get('current_number')) for h in c['holes']]
assert c['active_count']==940 and c['public_approved_count']==910 and len(c['holes'])==2286
assert a['groups']['withdrawalCandidates']==[916,923,924,928] and a['groups']['awaitingRating']==[]
assert len(a['groups']['keepers'])==26 and a['groups']['unfinished']==a['groups']['unplayed']==[]
over=read(W/'reports/hole-enjoyment/user-overrides.json');prior=read(R/'user-overrides-before.json');assert over['ratings'][:-2]==prior['ratings'];assert {h['hole_id'] for h in over['ratings'][-2:]}==set(owner);assert sha(W/'reports/hole-enjoyment/user-overrides.json')==c['user_overrides_sha256']
assert native['verifiedJourneys']==len(source['play']['journeys'])==326 and native['errors']==[] and native['verifiedFinishes']==35 and native['newBatchFinishes']==34
assert len(native['directComparisons'])==17 and all(not p['direct']['arrived'] for p in native['directComparisons'])
x=next(v for v in focus['cases'] if v['number']==921);assert x['terms']['outgoing']>0 and x['withoutOutgoing']['success'] and x['withoutOutgoing']['won'] and x['withoutOutgoing']['required']>x['actual']['required']
assert focus['savedRuleCoverage']['flagHoldEvents'][0]['number']==926 and len(focus['savedRuleCoverage']['flagHoldEvents'])==1
assert focus['savedRuleCoverage']['flagRecoveryEvents']==[] and all(v['number'] is None for v in focus['savedRuleCoverage']['placementEvents'])
index=read(W/'data/play-exports/index.json');assert len(index['exports'])==81
for item in index['exports']:
 p=W/'data/play-exports'/item['file'];assert sha(p)==item['sha256'] and p.stat().st_size==item['bytes']
assert sha(W/a['source'])==a['sourceSha256']
for source,binding in read(R/'context-bindings.json').items():
 assert sha(W/source)==binding['sha256']==sha(R/binding['snapshot'])
print('Verified:30 completed;26 fours,4 ones,0 missing;326 exact replays;81 intact exports; old ratings/overrides/order/public approvals preserved; brief/pool unchanged.')
