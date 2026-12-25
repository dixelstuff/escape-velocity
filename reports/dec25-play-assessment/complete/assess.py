from pathlib import Path
import json,hashlib,collections,shutil
ROOT=Path('/Users/andrew/Documents/Codex/escape velocity');R=ROOT/'reports/dec25-play-assessment/complete'
SRC=Path('/tmp/codex-remote-attachments/01a29a02-55a1-71f0-a03d-a7a9a0bb3ef8/0F24140D-944C-4E7F-936E-E610C0E3FCB2/1-word-golf-play-2026-12-25T04-04-05-937Z.json')
def read(p):return json.loads(p.read_text())
def write(p,x):p.write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
x=read(SRC);name=SRC.name.removeprefix('1-');dest=ROOT/'data/play-exports'/name
if dest.exists():assert dest.read_bytes()==SRC.read_bytes()
else:shutil.copy2(SRC,dest)
idxp=ROOT/'data/play-exports/index.json';idx=read(idxp);previous=[v for v in idx['exports'] if v['file']!=name]
entry={'file':name,'sha256':sha(dest),'bytes':dest.stat().st_size,'exportedAt':x['exportedAt'],'journeys':len(x['play']['journeys']),'source_path':str(SRC)}
if not any(v['file']==name for v in idx['exports']):idx['exports'].append(entry);write(idxp,idx)
assert dest.read_bytes()==SRC.read_bytes()
batch=read(ROOT/'reports/dec24-top500-thirty/new-holes.json');numbers={h['id']:i for i,h in enumerate(batch,868)};ids=set(numbers);by=collections.defaultdict(list)
for j in x['play']['journeys']:by[j['state'].get('challenge',{}).get('id')].append(j)
fbs={f['hole_id']:f for f in x['play']['holeFeedback']};overlaps=[];prior_best={}
for item in previous:
 p=ROOT/'data/play-exports'/item['file'];z=read(p)
 for j in z.get('play',{}).get('journeys',[]):
  id=j.get('state',{}).get('challenge',{}).get('id')
  if id in by:
   overlaps.append({'file':item['file'],'holeId':id,'journeyId':j['id'],'sameJourneyId':any(k['id']==j['id'] for k in by[id])})
  if id in ids and j.get('state',{}).get('won'):prior_best.setdefault(id,[]).append({'export':item['file'],'journey':j})
rows=[]
for h in batch:
 id=h['id'];s=h['settings'];ordered=sorted(by[id],key=lambda j:j['startedAt']);fin=[j for j in ordered if j['state'].get('won')];best=min(fin,key=lambda j:(j['scored_strokes'],-j.get('cleverness_playtest',{}).get('unrounded_score',-1))) if fin else None
 def info(j):
  if not j:return None
  c=j.get('cleverness_playtest',{});land=next((a for a in j['state']['history'] if a.get('waypoint_reached')),None)
  return {'journeyId':j['id'],'route':j['state']['route'],'strokes':j['scored_strokes'],'attempt':j['state']['challenge']['attempt'],'score':c.get('score'),'unrounded':c.get('unrounded_score'),'scoreVersion':c.get('scorer_version'),'landing':land['word'] if land else None,'landingStrokes':land['attempt'] if land else None,'startedAt':j['startedAt'],'updatedAt':j['updatedAt']}
 submissions=[]
 for j in ordered:
  for k in j['entries']:
   e=k.get('event')
   if k.get('assumed') or not e or e.get('assumed') or e.get('outcome') in ('putt','chip'):continue
   submissions.append({'journeyId':j['id'],'submittedAt':k.get('submittedAt'),'attempt':j['state']['challenge']['attempt'],'word':e['word'],'origin':e['origin'],'stage':e.get('stage'),'success':e.get('success'),'outcome':e.get('outcome'),'arrived':bool(e.get('waypoint_reached')),'won':bool(e.get('won')),'launch':e.get('launch'),'required':e.get('required'),'destination':e.get('destination'),'baseline':e.get('leg_baseline')})
 f=fbs.get(id);rating=int(f['enjoyment']) if f and f.get('enjoyment') else None;rc=read(ROOT/f'reports/dec24-top500-thirty/publication-receipts/{id}.json');fixed=[*rc['proof']['live']['opening']['shots'],*rc['proof']['live']['opening']['watchShots'],*rc['proof']['live']['opening']['colours']['shots']]
 first=fin[0] if fin else None;before=[a for a in submissions if first and (a['submittedAt'] or '')<=first['updatedAt']];second=[a for a in submissions if a['stage']==1]
 rows.append({'number':numbers[id],'id':id,'words':[s['start'],s['waypoint']['word'],s['target']],'enjoyment':rating,'feedback':f,'completed':bool(fin),'journeys':len(ordered),'submitted':len(submissions),'misses':sum(not a['success'] for a in submissions),'secondLegSubmissions':len(second),'secondLegMisses':sum(not a['success'] for a in second),'submissionsBeforeFirstFinish':len(before),'firstFinish':info(first),'best':info(best),'highestCleverness':info(max(fin,key=lambda j:j.get('cleverness_playtest',{}).get('unrounded_score',-1))) if fin else None,'finishes':[info(j) for j in fin],'actualSubmissions':submissions,'authoring':{'nomination':rc['nomination'],'branches':rc['plan']['branches'],'branchResults':rc['editorial']['evidence'],'contextualResults':rc['proof'].get('live',{}).get('opening',{}).get('forwardHits'),'teeComparisons':rc['editorial']['comparisons'],'interest':rc['editorial']['interest'],'fixedDirectArrivals':[a['word'] for a in fixed if a.get('event',{}).get('waypoint_reached')],'easiestOnward':rc['editorial'].get('easiestOnward',[])},'previousExportFinishes':len(prior_best.get(id,[]))})
assert len(rows)==30
assert sum(r['completed'] for r in rows)==30
assert sum(bool(r['journeys']) for r in rows)==30
ratings=collections.Counter(r['enjoyment'] for r in rows)
write(R/'assessment.json',{'scope':'Assessment only; no app, selector, pool, design or mechanics changes.','source':str(dest.relative_to(ROOT)),'sourceSha256':sha(dest),'exportedAt':x['exportedAt'],'productionBase':'94e255e341ee2252cb661593da063c6a36305b77','previousIndexedExportsChecked':len(previous),'overlap':overlaps,'ratings':dict(ratings),'groups':{'keepers':[r['number'] for r in rows if (r['enjoyment'] or 0)>=4],'withdrawalCandidates':[r['number'] for r in rows if r['enjoyment'] is not None and r['enjoyment']<4],'awaitingRating':[r['number'] for r in rows if r['completed'] and r['enjoyment'] is None],'unfinished':[r['number'] for r in rows if r['journeys'] and not r['completed']],'unplayed':[r['number'] for r in rows if not r['journeys']]},'holes':rows})
write(R/'export-archive.json',{'entry':entry,'indexedExports':len(idx['exports']),'priorExportsChecked':len(previous),'archiveUnchanged':True,'overlap':overlaps})
print('Archived unchanged; indexed',len(idx['exports']),'exports. Completed',sum(r['completed'] for r in rows),'ratings',dict(ratings),'new-batch prior overlap',sum(r['previousExportFinishes'] for r in rows));print('groups',read(R/'assessment.json')['groups'])
