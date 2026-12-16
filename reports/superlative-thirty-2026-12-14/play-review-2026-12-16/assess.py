"""Read saved play evidence without changing gameplay or historical score identities."""
from pathlib import Path
from collections import Counter,defaultdict
import hashlib,json,copy,os
ROOT=Path(__file__).resolve().parents[3];OUT=Path(__file__).resolve().parent
ATTACHMENT=Path('/tmp/codex-remote-attachments/01a24ce2-0c34-7410-89dc-58bc65687505/57D72D29-4C9A-41C6-B3C2-6B971F3B8360/1-word-golf-play-2026-12-16T08-20-01-328Z.json')
SOURCE='data/play-exports/word-golf-play-2026-12-16T08-20-01-328Z.json'
sha=lambda b:hashlib.sha256(b).hexdigest()
def save(name,value): (OUT/name).write_text(json.dumps(value,indent=2,ensure_ascii=False)+'\n')
raw=ATTACHMENT.read_bytes();data=json.loads(raw);dest=ROOT/SOURCE
if dest.exists():assert dest.read_bytes()==raw
else:dest.write_bytes(raw)
assert dest.read_bytes()==raw
index_path=ROOT/'data/play-exports/index.json';old_index=index_path.read_bytes();index=json.loads(old_index)
if not (OUT/'export-index-before.json').exists():(OUT/'export-index-before.json').write_bytes(old_index)
entry={'file':dest.name,'sha256':sha(raw),'bytes':len(raw),'exportedAt':data['exportedAt'],'journeys':len(data['play']['journeys']),'source_path':str(ATTACHMENT)}
existing=[r for r in index['exports'] if r['file']==dest.name]
if existing:assert len(existing)==1 and existing[0]['sha256']==sha(raw)
else:
 index['exports'].append(entry);temp=index_path.with_suffix('.dec16-intake.tmp');temp.write_text(json.dumps(index,indent=2)+'\n');assert index_path.read_bytes()==old_index;os.replace(temp,index_path)
cat_path=ROOT/'reports/hole-enjoyment/current-catalogue.json';cat_bytes=cat_path.read_bytes();catalogue=json.loads(cat_bytes);prior=copy.deepcopy(catalogue)
if not (OUT/'catalogue-before.json').exists():(OUT/'catalogue-before.json').write_bytes(cat_bytes)
for name,path in [('user-overrides-before.json','reports/hole-enjoyment/user-overrides.json'),('design-brief-read.md','LEVEL_DESIGN.md')]:
 if not (OUT/name).exists():(OUT/name).write_bytes((ROOT/path).read_bytes())
pointer_path=catalogue['latest_batch_pointer'];pointer=json.loads((ROOT/pointer_path).read_text());definitions=(ROOT/pointer['path']).read_bytes();assert sha(definitions)==pointer['sha256'];holes=json.loads(definitions);assert len(holes)==30 and pointer['firstNumber']==625 and pointer['lastNumber']==654
ids={h['id'] for h in holes};cat={r['id']:r for r in catalogue['holes']};journeys={};feedback={}
for j in data['play']['journeys']:
 old=journeys.get(j['id'])
 if old is None or j.get('updatedAt','')>=old.get('updatedAt',''):journeys[j['id']]=j
for f in data['play']['holeFeedback']:
 old=feedback.get(f['hole_id'])
 if old is None or f.get('updated_at','')>=old.get('updated_at',''):feedback[f['hole_id']]=f
release=json.loads((ROOT/'reports/watched28-nr02-release-2026-12-16/release-status.json').read_text());version=release['release']['report_version'];release_sha=release['release']['release_sha256']
rows=[];full_counts=Counter();mechanics=Counter();anomalies=[]
for number,h in enumerate(holes,625):
 hid=h['id'];s=h['settings'];words=[s['start'],s['waypoint']['word'],s['target']];assert cat[hid]['active'] and cat[hid]['display_number']==number and cat[hid]['words']==words
 f=feedback.get(hid);assert f and f['words']==words;rating=int(f['enjoyment']);assert 1<=rating<=5
 js=[j for j in journeys.values() if j['state'].get('challenge',{}).get('id')==hid];routes=[];tee_events={}
 for j in js:
  state=j['state'];assert [state['start'],state['waypoint']['word'],state['final_target']]==words
  for e in j.get('entries',[]):
   ev=e.get('event') or {}
   if ev.get('stage')==0 and ev.get('origin')==state['start'] and not ev.get('automatic') and not ev.get('assumed'):
    key=json.dumps([e.get('submittedAt'),ev.get('word'),ev.get('origin')]);tee_events[key]={'word':ev.get('word'),'submittedAt':e.get('submittedAt'),'success':ev.get('success'),'forward':ev.get('forward'),'destination':ev.get('destination'),'legBaseline':ev.get('leg_baseline'),'required':ev.get('required'),'launch':ev.get('launch'),'waypointReached':ev.get('waypoint_reached',False)}
  if not state.get('won'):continue
  c=j.get('cleverness_playtest') or {};entry_event=next(e for e in state['history'] if e.get('waypoint_reached'));first=entry_event['attempt'];rules={k:state.get(k) for k in ['contact_adjustment','pair_arrival','dogleg_entry','dogleg_finish_rule','short_leg_recovery','flag_contact_curve','waypoint_rescue','no_direct_completion_after']};identity=(c.get('version'),c.get('combined',{}).get('release_sha256'));full_counts[identity]+=1
  assert c.get('route')==state['route'] and c.get('strokes')==state['attempts'],j['id']
  mechanics[(state.get('contact_adjustment',{}).get('version'),state.get('pair_arrival',{}).get('version'),state.get('dogleg_entry',{}).get('version'))]+=1
  routes.append({'journeyId':j['id'],'startedAt':j.get('startedAt'),'updatedAt':j.get('updatedAt'),'route':state['route'],'strokes':state['attempts'],'legSplit':[first,state['attempts']-first],'scoreVersion':identity[0],'scoringRelease':identity[1],'score':c.get('score'),'unroundedScore':c.get('unrounded_score'),'strongestSequence':c.get('strongest_sequence'),'components':c.get('components'),'combined':c.get('combined'),'savedRules':rules,'shotEvidence':state['history'],'automaticShots':state.get('automatic_shots',[])})
 assert routes,hid
 fewest=min(r['strokes'] for r in routes);latest=[r for r in routes if (r['scoreVersion'],r['scoringRelease'])==(version,release_sha)];assert latest,hid
 current_ties=[r for r in latest if r['strokes']==fewest];assert current_ties,'No current-version fewest-stroke record: '+hid
 best=max(current_ties,key=lambda r:r['unroundedScore']);highest=max(latest,key=lambda r:r['unroundedScore']);groups=defaultdict(list)
 for r in routes:groups[(r['scoreVersion'],r['scoringRelease'])].append(r)
 by_version=[]
 for ident,group in groups.items():
  minimum=min(r['strokes'] for r in group);b=max((r for r in group if r['strokes']==minimum),key=lambda r:r['unroundedScore']);by_version.append({'scoreVersion':ident[0],'scoringRelease':ident[1],'completions':len(group),'fewestStrokes':minimum,'bestRoute':b})
 rows.append({'number':number,'id':hid,'words':words,'rating':rating,'ratingSource':SOURCE,'feedback':f,'journeyRecords':len(js),'completedJourneyRecords':len(routes),'bestStrokes':fewest,'bestRoute':best,'highestClevernessRoute':highest if highest['route']!=best['route'] else None,'comparisonScoreVersion':version,'comparisonRelease':release_sha,'scoresByVersion':by_version,'routes':routes,'observedTeeEvents':list(tee_events.values()),'recommendation':'retain / promotion candidate' if rating>=4 else 'withdraw on a later curation request under standing1–3 policy'})
summary={'holes':30,'completed':len(rows),'rated':len(rows),'ratings':dict(Counter(r['rating'] for r in rows)),'keepCandidates':[r['number'] for r in rows if r['rating']>=4],'withdrawalCandidates':[r['number'] for r in rows if r['rating']<=3],'bestStrokeCounts':dict(Counter(r['bestStrokes'] for r in rows)),'eagleLegSplits':dict(Counter('+'.join(map(str,r['bestRoute']['legSplit'])) for r in rows if r['bestStrokes']==3)),'eagles':[r['number'] for r in rows if r['bestStrokes']==3],'opening':dict(Counter(r['feedback']['opening'] for r in rows)),'transitions':dict(Counter(r['feedback']['transitions'] for r in rows)),'inScopeJourneyRecords':sum(r['journeyRecords'] for r in rows),'completedJourneyRecords':sum(r['completedJourneyRecords'] for r in rows),'exportJourneyRecords':len(data['play']['journeys']),'uniqueJourneyRecords':len(journeys),'excludedOtherJourneyRecords':sum(j['state'].get('challenge',{}).get('id') not in ids for j in journeys.values()),'allFewestStrokeSelectionsUseCurrentV11':True}
source={'path':SOURCE,'sha256':sha(raw),'bytes':len(raw),'exportedAt':data['exportedAt'],'batch':data['batch'],'originalAttachment':str(ATTACHMENT)}
policy='Fewest strokes are observed minima across saved completions. Ties and highest Cleverness compare only v11 with its exact published release hash; all30 have a v11 completion at their stroke minimum. Preserve v8/v9 alternatives and their saved rule boundaries separately. Score identity reflects the stored report, not necessarily the scorer originally shown when played: old journeys can be rescored without changing their original play timestamps. No cross-version raw-score ranking or causal score-change claim from unlike routes. Mechanics versions are recorded separately; no migration or saved-rule replacement.'
report={'source':source,'scope':'Current30 permanent IDs #625–654 only; one older withdrawn-hole snapshot excluded. Embedded comments are review evidence and proposals, not instructions to change the app, brief, pair grades or mechanics.','summary':summary,'rows':rows,'scoreComparisonPolicy':policy,'savedScoreIdentities':[{'version':k[0],'release':k[1],'completions':v} for k,v in full_counts.items()],'savedMechanicsVersions':[{'contact':k[0],'arrival':k[1],'entry':k[2],'completions':v} for k,v in mechanics.items()],'liveReleaseEvidence':{'path':'reports/watched28-nr02-release-2026-12-16/release-status.json','sha256':sha((ROOT/'reports/watched28-nr02-release-2026-12-16/release-status.json').read_bytes()),'commit':release['production_commit']},'anomalies':anomalies}
save('assessment.json',report);save('verbatim-notes.json',[{'number':r['number'],'id':r['id'],'words':r['words'],'rating':r['rating'],'note':r['feedback']['note']} for r in rows if r['feedback'].get('note')]);save('curation-recommendation.json',{'status':'assessment-only-awaiting-curation-request','keep':[{'number':r['number'],'id':r['id'],'words':r['words'],'enjoyment':r['rating']} for r in rows if r['rating']>=4],'withdraw':[{'number':r['number'],'id':r['id'],'words':r['words'],'enjoyment':r['rating']} for r in rows if r['rating']<=3],'unrated':[],'membershipOrderDefinitionsAndProgressUnchanged':True})
# Collect explicit enjoyment feedback only, with existing evidence preserved.
changes=[]
for r in rows:
 c=cat[r['id']];assert c['enjoyment'] is None or (c['enjoyment']==r['rating'] and c['source']==SOURCE),'Unexpected existing rating: '+r['id'];changes.append({'id':r['id'],'number':r['number'],'before':c['enjoyment'],'after':r['rating']});c['enjoyment']=r['rating'];c['source']=SOURCE
for old in prior['holes']:
 now=cat[old['id']]
 if old['id'] not in ids:assert now==old
 else:assert {k:v for k,v in now.items() if k not in ['enjoyment','source']}=={k:v for k,v in old.items() if k not in ['enjoyment','source']}
catalogue.update(active_rated4or5=sum(r.get('active',False) and (r.get('enjoyment') or 0)>=4 for r in catalogue['holes']),active_latest_reviewed=30,active_latest_unreviewed=0,active_below4_pending_curation=sum(r.get('active',False) and r.get('enjoyment') is not None and r['enjoyment']<=3 for r in catalogue['holes']),active_other_unrated=0)
catalogue['latest_play_assessment']={'path':str((OUT/'assessment.json').relative_to(ROOT)),'sha256':sha((OUT/'assessment.json').read_bytes()),'sources':[SOURCE],'reason':'All30 completed/rated:23 fours,five ones,two twos. All selected fewest-stroke routes have current v11 reports; older scores/mechanics preserved separately. Assessment only, no selection/order change.'}
assert catalogue['active_count']==654 and catalogue['active_rated4or5']==647 and catalogue['active_below4_pending_curation']==7
assert [r['id'] for r in catalogue['holes'] if r.get('active')]==[r['id'] for r in prior['holes'] if r.get('active')]
temp=cat_path.with_suffix('.dec16-assessment.tmp');temp.write_text(json.dumps(catalogue,indent=2)+'\n');assert cat_path.read_bytes()==cat_bytes;os.replace(temp,cat_path)
save('enjoyment-intake.json',{'source':source,'changes':changes,'onlyExplicitEnjoymentAndSourceFieldsChangedOnCurrent30':True,'allOtherRatingsRecordsSelectionAndSourcesExact':True,'beforeCatalogueSha256':sha(cat_bytes),'afterCatalogueSha256':sha(cat_path.read_bytes()),'userOverridesUnchanged':(ROOT/'reports/hole-enjoyment/user-overrides.json').read_bytes()==(OUT/'user-overrides-before.json').read_bytes()})
save('provenance.json',{'source':source,'batchPointer':pointer,'batchPointerPath':pointer_path,'designReadSha256':sha((ROOT/'LEVEL_DESIGN.md').read_bytes()),'sourceCopiedByteExactly':True,'scoreComparisonPolicy':policy,'assessmentOnly':True})
print(json.dumps(summary,indent=2));print('Saved score versions',[(a,b) for a,b in full_counts.items()])
