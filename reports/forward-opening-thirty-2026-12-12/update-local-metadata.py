"""Editorial registries only, after hosted verification. Never edits player stores."""
from pathlib import Path
import copy,hashlib,json,os,shutil
ROOT=Path('/Users/andrew/Documents/Codex/escape velocity');OUT=Path(__file__).resolve().parent
release=json.loads((OUT/'publication.json').read_text());assert release['status']=='published_and_verified'
cura=json.loads((OUT/'curation.json').read_text());new=json.loads((OUT/'new-holes.json').read_text());active=cura['retainedPublic']['holes']+new;positions={h['id']:i+1 for i,h in enumerate(active)};trust='daily-2031-06-13'
catpath=ROOT/'reports/hole-enjoyment/current-catalogue.json';overpath=ROOT/'reports/hole-enjoyment/user-overrides.json';catbytes=catpath.read_bytes();overbytes=overpath.read_bytes()
assert catbytes==(OUT/'original-current-catalogue.json').read_bytes(),'Catalogue changed concurrently; reconcile rather than overwrite'
assert overbytes==(OUT/'original-user-overrides.json').read_bytes(),'Overrides changed concurrently; reconcile rather than overwrite'
c=json.loads(catbytes);old=copy.deepcopy(c);override=json.loads(overbytes);assert not any(r['hole_id']==trust for r in override['ratings'])
override['ratings'].append({'hole_id':trust,'words':['trust','floor','memory'],'enjoyment':4,'display_number_at_decision':577,'source':'reports/forward-opening-thirty-2026-12-12/trust-rating.json','recorded_date':'2026-12-12','manual_override':True})
new_over=(json.dumps(override,indent=2)+'\n').encode();previous={h['id']:i+1 for i,h in enumerate(json.loads((OUT/'before.json').read_text())['public']['holes'])};byid={r['id']:r for r in c['holes']}
for row in c['holes']:
 hid=row['id']
 if hid in positions:row['active']=True;row['display_number']=positions[hid]
 elif row.get('active'):
  assert hid in cura['withdrawnIds'];row['active']=False;row['previous_display_number']=previous[hid];row.pop('display_number',None)
byid[trust]['enjoyment']=4;byid[trust]['source']='reports/forward-opening-thirty-2026-12-12/trust-rating.json'
for h in new:
 assert h['id'] not in byid
 row={'id':h['id'],'words':[h['settings']['start'],h['settings']['waypoint']['word'],h['settings']['target']],'enjoyment':None,'source':None,'active':True,'display_number':positions[h['id']]};c['holes'].append(row);byid[h['id']]=row
assert {r['id'] for r in c['holes'] if r.get('active')}==set(positions)
for row in old['holes']:
 for key in set(row)-{'active','display_number','previous_display_number'}-({'enjoyment','source'} if row['id']==trust else set()):assert byid[row['id']].get(key)==row[key],(row['id'],key)
c['active_release']=release['commit'];c['active_count']=607;c['active_rated4or5']=sum(r.get('active') and (r.get('enjoyment') or 0)>=4 for r in c['holes']);assert c['active_rated4or5']==576
c['active_latest_unreviewed']=30;c['active_latest_reviewed']=0;c['active_below4_pending_curation']=0;c['active_other_unrated']=1;c['active_missed_rating_exceptions']=1
c['latest_batch_pointer']='reports/forward-opening-thirty-2026-12-12/current-batch.json';c['user_overrides_sha256']=hashlib.sha256(new_over).hexdigest();c.setdefault('selection_history',[]).append(c['selection_overlay']);c['selection_overlay']={'path':'reports/forward-opening-thirty-2026-12-12/curation.json','sha256':hashlib.sha256((OUT/'curation.json').read_bytes()).hexdigest(),'reason':'User-authorised last30 withdrawal/replacement, TRUST explicit4 promoted to150; all other ratings and definitions preserved.'}
for p,data,expected in [(overpath,new_over,overbytes),(catpath,(json.dumps(c,indent=2)+'\n').encode(),catbytes)]:
 temp=p.with_suffix('.forward-thirty.tmp');temp.write_bytes(data);assert p.read_bytes()==expected;os.replace(temp,p)
for relative in ['reports/forward-opening-thirty-2026-12-12/current-batch.json','reports/hole-certification/current.json']:
 src=OUT.parents[1]/relative;dest=ROOT/relative;dest.parent.mkdir(parents=True,exist_ok=True)
 if dest.exists() and dest.read_bytes()!=src.read_bytes():(OUT/(dest.parent.name+'-'+dest.name+'.before')).write_bytes(dest.read_bytes())
 if src.resolve()!=dest.resolve():shutil.copy2(src,dest)
agents=ROOT/'AGENTS.md';heading='## Forward-opening replacement batch (12 December 2026)'
if heading not in agents.read_text():
 with agents.open('a') as f:f.write((OUT/'agents-note.md').read_text()+f"\nPublished {release['commit']}; Pages run{release['workflowRun']} succeeded, with hosted-byte and isolated public/admin/mobile verification.\n")
with (ROOT/'reports/hole-enjoyment/README.md').open('a') as f:f.write('\n12 December forward-opening replacement: previous latest30 removed from active selection without changing their ratings or permanent definitions; TRUST–FLOOR–MEMORY explicitly4, promoted to150. New30 appended578–607. Current607 active =576 rated4/5 +one older unrated +30 new unreviewed. Current pointer: `../forward-opening-thirty-2026-12-12/current-batch.json`. All other ratings, source evidence and progress preserved.\n')
verification={'status':'passed','activeCount':607,'retainedCount':577,'newUnreviewed':30,'positiveRatings':576,'otherUnrated':1,'withdrawn':30,'promotedTrustPosition':150,'explicitTrustEnjoyment':4,'allOtherOldRatingsAndSourcesPreserved':True,'beforeSha256':hashlib.sha256(catbytes).hexdigest(),'afterSha256':hashlib.sha256(catpath.read_bytes()).hexdigest(),'userOverridesSha256':hashlib.sha256(overpath.read_bytes()).hexdigest()};(OUT/'local-metadata-verification.json').write_text(json.dumps(verification,indent=2)+'\n');print(json.dumps(verification,indent=2))
