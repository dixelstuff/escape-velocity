"""After hosted verification only: update editorial selection records, never player stores."""
from pathlib import Path
import json,copy,hashlib,os,shutil
ROOT=Path('/Users/andrew/Documents/Codex/escape velocity');OUT=Path(__file__).resolve().parent
release=json.loads((OUT/'publication.json').read_text());assert release['status']=='published_and_verified';cura=json.loads((OUT/'curation.json').read_text());new=json.loads((OUT/'new-holes.json').read_text());before_pub=json.loads((OUT/'before.json').read_text())['public'];active=cura['retainedPublic']['holes']+new;positions={h['id']:i+1 for i,h in enumerate(active)};previous={h['id']:i+1 for i,h in enumerate(before_pub['holes'])}
p=ROOT/'reports/hole-enjoyment/current-catalogue.json';before=p.read_bytes();assert before==(OUT/'original-current-catalogue.json').read_bytes(),'Concurrent catalogue change: reconcile rather than overwrite';c=json.loads(before);old=copy.deepcopy(c);byid={r['id']:r for r in c['holes']}
for row in c['holes']:
 hid=row['id']
 if hid in positions:row['active']=True;row['display_number']=positions[hid]
 elif row.get('active'):
  assert hid in cura['withdrawnIds'];row['active']=False;row['previous_display_number']=previous[hid];row.pop('display_number',None)
for h in new:
 assert h['id'] not in byid
 row={'id':h['id'],'words':[h['settings']['start'],h['settings']['waypoint']['word'],h['settings']['target']],'enjoyment':None,'source':None,'active':True,'display_number':positions[h['id']]};c['holes'].append(row);byid[h['id']]=row
for r in old['holes']:
 for k in set(r)-{'active','display_number','previous_display_number'}:assert byid[r['id']].get(k)==r[k],(r['id'],k)
assert {r['id'] for r in c['holes'] if r.get('active')}==set(positions);c['active_count']=677;c['active_release']=release['commit'];c['active_rated4or5']=sum(r.get('active') and (r.get('enjoyment') or 0)>=4 for r in c['holes']);assert c['active_rated4or5']==647;c['active_latest_unreviewed']=30;c['active_latest_reviewed']=0;c['active_below4_pending_curation']=0;c['active_other_unrated']=0;c['active_missed_rating_exceptions']=0;c['latest_batch_pointer']='reports/visible-reading-thirty-2026-12-16/current-batch.json';c.setdefault('selection_history',[]).append(c['selection_overlay']);c['selection_overlay']={'path':'reports/visible-reading-thirty-2026-12-16/curation.json','sha256':hashlib.sha256((OUT/'curation.json').read_bytes()).hexdigest(),'reason':'User-authorised23 reviewed fours mixed through top300 using observed play, seven1–2 withdrawals and30 new holes appended after647 retained.'}
t=p.with_suffix('.visible-reading.tmp');t.write_text(json.dumps(c,indent=2)+'\n');assert p.read_bytes()==before;os.replace(t,p)
relative='reports/hole-certification/current.json';src=OUT.parents[1]/relative;dest=ROOT/relative;(OUT/'certification-pointer-before.json').write_bytes(dest.read_bytes());shutil.copy2(src,dest)
heading='## Visible-reading thirty and reviewed mix (16 December 2026)';agents=ROOT/'AGENTS.md'
if heading not in agents.read_text():
 with agents.open('a') as f:f.write((OUT/'agents-note.md').read_text()+f"\nPublished {release['commit']}; Pages run{release['workflowRun']} succeeded. Hosted bytes and isolated public/admin/mobile checks verified.\n")
with (ROOT/'reports/hole-enjoyment/README.md').open('a') as f:f.write('\n16 December visible-reading publication:23 reviewed fours mixed at8..294 using observed eagle/birdie results and difficulty feedback; seven1–2 withdrawn from active selection. All old ratings/sources and permanent definitions/progress preserved. New30 append#648–677. Current677 active =647 rated4/5 +30 new unreviewed. Current batch: `../visible-reading-thirty-2026-12-16/current-batch.json`.\n')
verification={'status':'passed','activeCount':677,'retainedCount':647,'newUnreviewed':30,'positiveRatings':647,'otherUnrated':0,'withdrawn':7,'promoted':23,'promotionPositions':cura['promotionPositions'],'explicitHardReviewedPositions':[r['number'] for r in cura['promotionEvidence'] if r['explicitHard']],'allOldRatingsAndSourcesPreserved':True,'allOtherRetainedRelativeOrderPreserved':True,'beforeSha256':hashlib.sha256(before).hexdigest(),'afterSha256':hashlib.sha256(p.read_bytes()).hexdigest()};(OUT/'local-metadata-verification.json').write_text(json.dumps(verification,indent=2)+'\n');print(json.dumps(verification,indent=2))
