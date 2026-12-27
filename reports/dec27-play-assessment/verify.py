from pathlib import Path
import json,hashlib,collections
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=W/'reports/dec27-play-assessment';read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
a=read(R/'assessment.json');old=read(R/'catalogue-before.json');cat=read(W/'reports/hole-enjoyment/current-catalogue.json');source=read(W/a['source']);native=read(R/'native-replay.json');focus=read(R/'focused-evidence.json');ids={h['id'] for h in a['holes']};fbs={h['hole_id']:h for h in source['play']['holeFeedback']};rows={h['id']:h for h in cat['holes']};batch=read(W/'reports/dec26-top600-thirty/new-holes.json')
assert len(ids)==30 and {h['number'] for h in a['holes']}==set(range(937,967));assert ids=={h['id'] for h in batch}
for h in a['holes']:
 f=fbs[h['id']];assert h['words']==f['words']==rows[h['id']]['words'];assert h['enjoyment']==rows[h['id']]['enjoyment']==int(f['enjoyment']);j=next(j for j in source['play']['journeys'] if j['id']==h['best']['journeyId']);assert j['state']['challenge']['id']==h['id'] and j['state']['won'];assert j['state']['route']==h['best']['route']
assert [h for h in old['holes'] if h['id'] not in ids]==[h for h in cat['holes'] if h['id'] not in ids]
assert [(h['id'],h['active'],h.get('current_number')) for h in old['holes']]==[(h['id'],h['active'],h.get('current_number')) for h in cat['holes']]
assert cat['active_count']==966 and cat['public_approved_count']==936 and len(cat['holes'])==2316
assert collections.Counter(h['enjoyment'] for h in a['holes'])=={4:18,1:12};assert len(a['groups']['keepers'])==18 and len(a['groups']['withdrawalCandidates'])==12
assert a['groups']['unplayed']==a['groups']['unfinished']==a['groups']['awaitingRating']==[]
assert native['verifiedJourneys']==len(source['play']['journeys'])==334 and native['verifiedFinishes']==38 and native['newBatchJourneys']==333 and native['newBatchFinishes']==38 and native['errors']==[]
assert len(native['scored'])==30 and all(r['stored']==r['reproduced'] and abs(r['unrounded']-r['exportedUnrounded'])<1e-9 for r in native['scored'])
assert len(native['directComparisons'])==19 and all(not r['direct']['arrived'] for r in native['directComparisons'])
assert collections.Counter(r['openingStrokes'] for r in focus['actualPrefixes'])=={1:11,2:17,3:2}
coverage=focus['savedRuleCoverage'];assert coverage['flagHoldRuleJourneys']==334 and coverage['placementEvents']==coverage['flagHoldEvents']==coverage['flagRecoveryEvents']==[]
scores={r['route'][-2]:r for r in focus['scoreCases'] if r['number']==951};assert scores['steel']['score']==93 and scores['document']['score']==88;assert scores['document']['baseline']>scores['steel']['baseline'];assert all(c['pair'] is None for r in scores.values() for c in r['connections'])
assert read(R/'preferred-owner-examples.json')[0]['route']==['muscle','hand','document','forge']
index=read(W/'data/play-exports/index.json');assert len(index['exports'])==82
for item in index['exports']:
 p=W/'data/play-exports'/item['file'];assert sha(p)==item['sha256'] and p.stat().st_size==item['bytes']
assert sha(W/a['source'])==a['sourceSha256'];assert sha(W/'reports/hole-enjoyment/user-overrides.json')==sha(R/'user-overrides-before.json')==cat['user_overrides_sha256']
pool=read(W/'authoring/word-pool.json');previous=read(R/'pool-read.snapshot.json');retired={'chord','crook','fleet'}
assert pool['pool']==[w for w in previous['pool'] if w not in retired];assert pool['reserve']==sorted(set(previous['reserve'])|retired)
for w in retired:assert pool['words'][w]['status']=='reserve' and pool['words'][w]['review']['group']=='owner-excluded'
assert all(pool['words'][w]==v for w,v in previous['words'].items() if w not in retired)
for k in previous:
 if k not in ['pool','reserve','words','updated']:assert pool[k]==previous[k]
assert len(pool['pool'])==1047 and len(pool['reserve'])==235
assert sha(W/'LEVEL_DESIGN.md')==sha(R/'design-read.snapshot.md')
assert cat['latest_play_assessment']['sha256']==sha(R/'assessment.json')
print('Verified30 completed/rated:18 fours,12 ones;334 exact saved-rule replays;30 best-score checks;82 intact exports; unchanged selection/order/overrides/outside-batch ratings; exactly3 owner-requested pool retirements; brief unchanged.')
