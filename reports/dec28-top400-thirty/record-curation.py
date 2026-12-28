from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parent;read=lambda p:json.loads(Path(p).read_text());dump=lambda p,v:Path(p).write_text(json.dumps(v,indent=2)+'\n')
catpath=Path('reports/hole-enjoyment/current-catalogue.json');cat=read(catpath);dump(R/'enjoyment-before.json',cat)
active=read(R/'retained-public.json')['holes']+read(R/'new-holes.json');positions={h['id']:i+1 for i,h in enumerate(active)};new={h['id']:h for h in read(R/'new-holes.json')};cur=read(R/'curation.json');promos={r['id'] for r in cur['promotions']};withdrawn={r['id'] for r in cur['withdrawals']};old={r['id']:r for r in cat['holes']}
for h in new.values():
 assert h['id'] not in old;s=h['settings'];r={'id':h['id'],'words':[s['start'],s['waypoint']['word'],s['target']],'enjoyment':None,'source':None,'active':True,'current_number':positions[h['id']],'display_number':positions[h['id']],'review_status':'unplayed'};cat['holes'].append(r)
for r in cat['holes']:
 n=positions.get(r['id']);r['active']=n is not None
 if r.get('display_number')!=n:r['previous_display_number']=r.get('display_number')
 r['display_number']=n;r['current_number']=n
 if r['id'] in promos:r.update(curation_decision='keep',curation_source='reports/dec28-top400-thirty/curation.json',example_source='actual owner played route')
 if r['id'] in withdrawn:r.update(curation_decision='withdraw',curation_source='reports/dec28-top400-thirty/curation.json')
cat.update(active_release='pending-dec28-top400-nr05',active_count=1037,public_approved_count=1007,active_rated4or5=sum(r['active'] and r.get('enjoyment') in [4,5] for r in cat['holes']),active_latest_unreviewed=30,active_latest_reviewed=0,active_below4_pending_curation=0,latest_batch_pointer='reports/dec28-top400-thirty/current-batch.json',latest_curation_decisions='reports/dec28-top400-thirty/curation.json',active_prior_playtest_unreviewed=0,active_latest_missing_rating=0,active_latest_played=0,active_latest_completed=0,active_latest_unfinished=0,active_latest_unplayed=30)
cat.setdefault('selection_history',[]).append({'source':'reports/dec28-top400-thirty/curation.json','withdrawn':3,'promoted':27,'mix_range':'top400','new_playtests':30,'public':1007,'active':1037})
assert len(cat['holes'])==2406;assert cat['active_rated4or5']==1004
for k,r in old.items():assert next(x for x in cat['holes'] if x['id']==k)['enjoyment']==r['enjoyment']
dump(catpath,cat)
with Path('reports/hole-enjoyment/README.md').open('a') as f:f.write('\n29 December curation prepared: three enjoyment1 holes withdrawn,27 fours mixed at18–382 with actual owner examples, and30 new unrated playtests appended#1008–1037. Current1037 active =1004 rated4/5, three preserved older unrated entries and30 new playtests;1007 public. All historical ratings, identities and saved progress remain preserved. [Curation](../dec28-top400-thirty/curation.json)\n')
print({'archive':len(cat['holes']),'active':1037,'public':1007,'ratedKeeps':1004,'newUnrated':30})
