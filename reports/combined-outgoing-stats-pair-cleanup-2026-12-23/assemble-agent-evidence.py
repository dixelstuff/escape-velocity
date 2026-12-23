from pathlib import Path
import json,hashlib,shutil
R=Path('reports/combined-outgoing-stats-pair-cleanup-2026-12-23');dest=R/'agent-play';dest.mkdir(exist_ok=True)
public={9,130,140,239,396,589,743,763}
groups=[('example-route-play',Path('/tmp/wg-combined-route-play-evidence-20261223/final-browser-run'),public|set(range(823,832))),('stats-agent',Path('/tmp/wg-combined-route-play-stats-agent-20261223/final-browser'),set(range(841,859))),('pair-agent',Path('/tmp/wg-combined-route-play-pair-agent-20261223/evidence'),set(range(832,841)))]
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest();rows=[];summaries=[];bindings={};seen=set()
for label,src,expected in groups:
 out=dest/label;out.mkdir(exist_ok=True);d=json.loads((src/'play-evidence.json').read_text())
 for p,h in d['hashes'].items():assert sha(p)==h,(p,label);bindings[p]=h
 actual=[];warnings=[];stops=[]
 for e in d['errors']:
  if e['type']=='console':assert '<svg> attribute viewBox: Expected number' in e['message']and'NaN' in e['message'],e;warnings.append(e)
  elif e['type']=='harness':assert label=='example-route-play'and('closed' in e['message']or'Interrupted' in e['message']),e;stops.append(e)
  else:raise AssertionError(e)
 for result in d['results']:
  wins=[a for a in result['attempts']if a.get('won')and a.get('journey',{}).get('cleverness_playtest',{}).get('band_free',{}).get('version')=='combined-swow-monotone-target-norm-v18']
  if not wins:
   assert label=='example-route-play'and result['number']==832 and not any(a.get('submissions')for a in result['attempts']),result['number'];continue
  assert result['number']in expected and result['number']not in seen,result['number'];seen.add(result['number']);actual.append(result['number']);a=wins[-1];j=a['journey'];s=j['state'];score=j['cleverness_playtest']['band_free'];assert s['won'] and s['contact_adjustment']['version']=='frequency-phrases-v17'
  assert s['contact_adjustment']['data']=='8c34ee5c8b0a2b2369d5331196ddf68346f1e911067632944626fe8dcbde72c3';assert s['attempts']==len(s['history'])+len(s.get('automatic_shots',[]));assert a['actualDoglegLanding']==s['leg_start'] and a['waypointEvent'];assert all(sub['entry']and sub['entry']['event']['success']and not sub['entry'].get('error')for sub in a['submissions']);assert not any(h.get('assumed')for h in s['history'])
  shot=Path(a['screenshot']);assert shot.exists();shutil.copy2(shot,out/shot.name)
  rows.append({'number':result['number'],'id':result['id'],'public':result['public'],'tee':result['tee'],'namedDogleg':result['dogleg'],'flag':result['flag'],'actualDoglegLanding':a['actualDoglegLanding'],'typedWords':[sub['typed']for sub in a['submissions']],'route':s['route'],'strokes':s['attempts'],'score':score['score'],'unroundedScore':score['unrounded_score'],'contactVersion':s['contact_adjustment']['version'],'scoreVersion':score['version'],'agent':label,'journeyId':j['id'],'screenshot':str(out/shot.name),'browserEvidence':str(out/'play-evidence.json'),'semanticNotes':result.get('notes','')})
 assert set(actual)==expected,(label,sorted(set(actual)^expected))
 if label=='example-route-play':
  stop=json.loads((src/'completed-play-summary.json').read_text());assert stop['no832Submission']and stop['won']==17
 for name in ['play-evidence.json','agent-play-export.json','archive-records.json','interrupted-archive.json','completed-play-summary.json','COMPLETED_PLAY.md','queue-stop.json','final-map-check.json','final-map-check.png','summary.json']:
  p=src/name
  if p.exists():shutil.copy2(p,out/name)
 summaries.append({'agent':label,'completed':len(actual),'numbers':sorted(actual),'javascriptPageErrors':[],'baselineEquivalentSvgConsoleWarnings':len(warnings),'deliberateQueueStop':bool(stops),'network':d.get('network',{'note':'Live network telemetry added to the reproduction harness after this group began; original app/source hashes and persisted UI journeys are retained.'})})
assert len(rows)==44 and len({r['id']for r in rows})==44 and sum(r['public']for r in rows)==8
inv=Path('/tmp/wg-combined-route-play-evidence-20261223/final-rebuilt-inventory/baseline-inventory.json');d=json.loads(inv.read_text());assert d['counts']=={'valid':822,'missing':36,'broken':0,'altered':0}and d['scoreTagMatches']and not d['sourcesChanged'];shutil.copy2(inv,dest/'final-example-inventory.json')
mapcheck=json.loads((dest/'example-route-play/final-map-check.json').read_text());assert len(mapcheck['checks'])==17 and not any(e['type']=='pageerror'for e in mapcheck['errors']);assert all(not c['viewBoxes']and not c['invalidAttributes']for c in mapcheck['checks'])
rows.sort(key=lambda r:r['number']);(dest/'routes.json').write_text(json.dumps(rows,indent=2)+'\n')
text=['# Actual agent-played routes','', 'All44 were typed through the normal app UI in isolated testing profiles. **[dogleg]** marks the actual landing; it can differ from the named dogleg. Review-hole wins do not approve the holes. These routes are playable witnesses, not optimality claims.','', '| # | Named tee → dogleg → flag | Actually played route | Strokes | Cleverness | Status |','|---|---|---|---:|---:|---|']
for r in rows:
 route=[];marked=False
 for w in r['route']:
  suffix=''
  if w==r['actualDoglegLanding']and not marked:suffix=' **[dogleg]**';marked=True
  route.append(w.upper()+suffix)
 text.append(f"| {r['number']} | {r['tee'].upper()} → {r['namedDogleg'].upper()} → {r['flag'].upper()} | {' → '.join(route)} | {r['strokes']} | {r['score']} | {'Public replacement' if r['public']else'Review only'} |")
(dest/'ACTUAL_ROUTES.md').write_text('\n'.join(text)+'\n')
for p in sorted(dest.rglob('*')):
 if p.is_file():bindings[str(p)]=sha(p)
receipt={'passed':True,'completed':44,'replacements':8,'reviewWitnesses':36,'groups':summaries,'routesFile':str(dest/'routes.json'),'readableRoutes':str(dest/'ACTUAL_ROUTES.md'),'finalPublicInventory':{'valid':822,'broken':0,'altered':0,'reviewExamplesIntentionallyAbsent':36},'noHoleApprovalsOrRuntimeMutations':True,'privacy':'Fresh synthetic agent-play data only. Real player exports and detailed retrospective replays remain outside this release checkout. Temporary Chrome profiles are excluded.','bindings':bindings}
(R/'agent-play.json').write_text(json.dumps(receipt,indent=2)+'\n');print('Bound44actualUIwins,8public/36review;822validcurrentexamples;allactualdogleglandingsrecorded.')
