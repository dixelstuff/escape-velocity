from pathlib import Path
import json, hashlib, collections

W=Path('/Users/andrew/Documents/Codex/escape velocity');R=Path(__file__).resolve().parent
read=lambda p:json.loads(Path(p).read_text())
def write(p,v):Path(p).write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n')
sources=read(W/'data/play-exports/index.json')['exports']
batch=read(W/'reports/dec28-top400-thirty/new-holes.json');ids={h['id'] for h in batch}
selection=read(R/'published-selection.json');positions={h['id']:h['number'] for h in selection['holes']}
latest='word-golf-play-2026-12-29T22-28-43-567Z.json'
journeys={};feedback={};source_matches=[];overlaps=[]
for entry in sorted(sources,key=lambda x:x.get('exportedAt','')):
 p=W/'data/play-exports'/entry['file'];d=read(p);matches=[]
 for j in d.get('play',{}).get('journeys',[]):
  s=j.get('state',{});hid=s.get('hole_id') or s.get('challenge',{}).get('id')
  if hid not in ids:continue
  matches.append(j['id'])
  if j['id'] in journeys:
   prior=journeys[j['id']]
   overlaps.append({'journeyId':j['id'],'holeId':hid,'earlierExport':prior['export'],'laterExport':entry['file'],'sameRoute':prior['journey']['state'].get('route')==s.get('route'),'laterAddsCleverness':not prior['journey'].get('cleverness_playtest') and bool(j.get('cleverness_playtest'))})
  journeys[j['id']]={'export':entry['file'],'journey':j}
 fs=[f for f in d.get('play',{}).get('holeFeedback',[]) if f.get('hole_id') in ids]
 for f in fs:
  old=feedback.get(f['hole_id'])
  if old is None or f.get('updated_at','')>=old['feedback'].get('updated_at',''):feedback[f['hole_id']]={'export':entry['file'],'feedback':f}
 if matches or fs:source_matches.append({'file':entry['file'],'sha256':entry['sha256'],'journeys':len(matches),'feedback':len(fs)})

owner={'hole_id':'daily-2033-04-27','words':['mass','toss','answer'],'enjoyment':4,'decision':'keep','source':'Explicit chat reply: 4 — keep','recorded_date':'2026-12-30','display_number_at_decision':1012,'manual_override':True}
write(R/'owner-rating-decisions.json',{'ratings':[owner]})
by=collections.defaultdict(list)
for item in journeys.values():
 s=item['journey']['state'];by[s.get('hole_id') or s['challenge']['id']].append(item)
def score(j):return j.get('cleverness_playtest',{}).get('band_free',{}).get('score')
def info(item):
 if not item:return None
 j=item['journey'];s=j['state'];c=j.get('cleverness_playtest',{});arrival=next((x for x in s['history'] if x.get('waypoint_reached')),None)
 return {'journeyId':j['id'],'export':item['export'],'route':s['route'],'strokes':j.get('scored_strokes') or s['attempts'],'score':score(j),'unrounded':c.get('band_free',{}).get('unrounded_score'),'scoreVersion':c.get('band_free',{}).get('version'),'attempt':s.get('challenge',{}).get('attempt'),'landing':arrival.get('word') if arrival else None,'landingStrokes':sum(x.get('stage')==0 for x in s['history']),'startedAt':j['startedAt'],'updatedAt':j['updatedAt']}
rows=[]
for i,h in enumerate(batch,1008):
 hid=h['id'];s=h['settings'];items=sorted(by[hid],key=lambda x:(x['journey'].get('updatedAt',''),x['journey']['id']));fin=[x for x in items if x['journey']['state'].get('won')]
 best=min(fin,key=lambda x:((x['journey'].get('scored_strokes') or x['journey']['state']['attempts']),-(score(x['journey']) or -1))) if fin else None
 fb=feedback.get(hid,{}).get('feedback');rating=int(fb['enjoyment']) if fb and fb.get('enjoyment') else None
 if hid==owner['hole_id']:rating=owner['enjoyment']
 actual={};errors=[]
 for item in items:
  j=item['journey']
  for en in j.get('entries',[]):
   ev=en.get('event')
   if en.get('assumed') or (ev or {}).get('assumed'):continue
   if not ev:
    if en.get('error'):errors.append({'submittedAt':en.get('submittedAt'),'word':en.get('word'),'error':en['error']})
    continue
   if ev.get('automatic') or ev.get('outcome') in ['putt','chip']:continue
   key=(en.get('submittedAt'),ev['origin'],ev['word'],ev.get('stage'),ev.get('outcome'))
   actual[key]={'journeyId':j['id'],'submittedAt':en.get('submittedAt'),'word':ev['word'],'origin':ev['origin'],'stage':ev.get('stage'),'success':ev['success'],'outcome':ev['outcome'],'arrived':bool(ev.get('waypoint_reached')),'won':bool(ev.get('won')),'launch':ev.get('launch'),'required':ev.get('required'),'destination':ev.get('destination'),'scoringWord':ev.get('scoring_word'),'placement':ev.get('dogleg_placement'),'flagHeld':ev.get('flag_finish_held'),'flagRecovery':ev.get('flag_finish_recovery')}
 submissions=sorted(actual.values(),key=lambda x:x['submittedAt'] or '')
 owner_match=next((x for x in fin if fb and x['journey']['state']['route']==fb['route']),None)
 completed=bool(fin or fb and fb.get('strokes') and len(fb.get('route',[]))>2)
 rows.append({'number':positions[hid],'originalBatchNumber':i,'id':hid,'words':[s['start'],s['waypoint']['word'],s['target']],'enjoyment':rating,'ratingSource':'owner-chat' if hid==owner['hole_id'] else feedback.get(hid,{}).get('export'),'feedback':fb,'completed':completed,'completionEvidence':'saved-finish' if fin else 'owner-feedback-only' if completed else None,'journeys':len(items),'finishes':[info(x) for x in fin],'firstFinish':info(fin[0]) if fin else None,'best':info(best),'highestCleverness':info(max(fin,key=lambda x:score(x['journey']) or -1)) if fin else None,'ownerRoute':fb['route'] if fb else info(best)['route'] if best else None,'ownerRouteSavedFinish':info(owner_match),'ownerRouteStrokes':fb['strokes'] if fb else info(best)['strokes'] if best else None,'actualSubmissions':submissions,'submitted':len(submissions),'misses':sum(not x['success'] for x in submissions),'secondLegMisses':sum(x['stage']==1 and not x['success'] for x in submissions),'inputErrors':errors})
a={'scope':'Assessment, archiving and enjoyment records only. No app, curation, pool, brief, grade or scoring changes.','source':'data/play-exports/'+latest,'sourceSha256':hashlib.sha256((W/'data/play-exports'/latest).read_bytes()).hexdigest(),'productionBase':selection['source'],'sourceStaticTree':selection['staticTree'],'indexedExportsChecked':len(sources),'matchedExports':source_matches,'deduplicatedJourneys':len(journeys),'overlaps':overlaps,'holes':rows,'groups':{'keepers':[r['number'] for r in rows if (r['enjoyment'] or 0)>=4],'withdrawalCandidates':[r['number'] for r in rows if r['enjoyment'] is not None and r['enjoyment']<4],'awaitingRating':[r['number'] for r in rows if r['enjoyment'] is None],'unfinished':[r['number'] for r in rows if not r['completed']]}}
write(R/'assessment.json',a)
write(R/'merged-journeys.json',{'journeys':list(journeys.values())})
print(json.dumps({'ratings':dict(collections.Counter(r['enjoyment'] for r in rows)),'groups':a['groups'],'matchedExports':source_matches,'uniqueJourneys':len(journeys),'overlapCount':len(overlaps),'feedbackOnly':[r['number'] for r in rows if r['completionEvidence']=='owner-feedback-only']},indent=2))
