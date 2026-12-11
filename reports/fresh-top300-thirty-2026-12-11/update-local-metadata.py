"""Run after hosted verification; update editorial IDs/numbers, never player stores."""
from pathlib import Path
import copy, hashlib, json, os, shutil
ROOT=Path('/Users/andrew/Documents/Codex/escape velocity')
OUT=Path(__file__).resolve().parent
release=json.loads((OUT/'publication.json').read_text());assert release['status']=='published_and_verified'
curation=json.loads((OUT/'curation.json').read_text());new=json.loads((OUT/'new-holes.json').read_text());before_public=json.loads((OUT/'before.json').read_text())['public']
active=curation['retainedPublic']['holes']+new;positions={h['id']:i+1 for i,h in enumerate(active)}
p=ROOT/'reports/hole-enjoyment/current-catalogue.json';before=p.read_bytes();c=json.loads(before);old=copy.deepcopy(c)
backup=OUT/'enjoyment-catalogue-before.json'
if not backup.exists():backup.write_bytes(before)
previous_positions={h['id']:i+1 for i,h in enumerate(before_public['holes'])}
byid={r['id']:r for r in c['holes']}
for row in c['holes']:
    hid=row['id']
    if hid in positions:
        row['active']=True;row['display_number']=positions[hid]
    elif row.get('active'):
        assert hid in curation['withdrawnIds'], 'Unrelated active ID would be removed'
        row['active']=False;row['previous_display_number']=previous_positions[hid];row.pop('display_number',None)
for h in new:
    assert h['id'] not in byid
    row={'id':h['id'],'words':[h['settings']['start'],h['settings']['waypoint']['word'],h['settings']['target']],
         'enjoyment':None,'source':None,'active':True,'display_number':positions[h['id']]}
    c['holes'].append(row);byid[h['id']]=row
assert {r['id'] for r in c['holes'] if r.get('active')}==set(positions)
for row in old['holes']:
    current=byid[row['id']]
    for key in set(row)-{'active','display_number','previous_display_number'}:assert current.get(key)==row[key],(row['id'],key)
c['active_release']=release['commit'];c['active_count']=607;c['active_rated4or5']=sum(r.get('active') and (r.get('enjoyment') or 0)>=4 for r in c['holes']);assert c['active_rated4or5']==575
c['active_latest_unreviewed']=30;c['active_latest_reviewed']=0;c['active_below4_pending_curation']=0;c['active_other_unrated']=2
c['latest_batch_pointer']='reports/fresh-top300-thirty-2026-12-11/current-batch.json'
c.setdefault('selection_history',[]).append(c['selection_overlay'])
c['selection_overlay']={'path':'reports/fresh-top300-thirty-2026-12-11/curation.json','sha256':hashlib.sha256((OUT/'curation.json').read_bytes()).hexdigest(),'reason':'User-authorised six1–3 withdrawals and23 promotions/top300, with30 new unreviewed holes appended and ungraded retained.'}
temp=p.with_suffix('.json.fresh-top300.tmp');temp.write_text(json.dumps(c,indent=2)+'\n');assert p.read_bytes()==before;os.replace(temp,p)
for relative in ['reports/fresh-top300-thirty-2026-12-11/current-batch.json','reports/hole-certification/current.json']:
    src=OUT.parents[1]/relative;dest=ROOT/relative;dest.parent.mkdir(parents=True,exist_ok=True)
    if dest.exists() and dest.read_bytes()!=src.read_bytes():(OUT/(dest.parent.name+'-'+dest.name+'.before')).write_bytes(dest.read_bytes())
    if src.resolve()!=dest.resolve():shutil.copy2(src,dest)
agents=ROOT/'AGENTS.md';text=agents.read_text();heading='## Fresh batch and top300 curation (11 December 2026)'
if heading not in text:
    with agents.open('a') as f:f.write((OUT/'agents-note.md').read_text()+f"\nPublished {release['commit']}; Pages run{release['workflowRun']} succeeded, with hosted bytes and isolated desktop/mobile/admin verification.\n")
previous_decision=ROOT/'reports/december-eleven-thirty/play-review-complete-2026-12-11/curation-decision.json'
original=previous_decision.read_bytes();(OUT/'previous-curation-decision.json').write_bytes(original);decision=json.loads(original)
assert {r['id'] for r in decision['holes']}==set(curation['withdrawnIds'])
decision['status']='published-withdrawn-from-active-selection';decision['publishedCommit']=release['commit'];decision['publicationReport']='reports/fresh-top300-thirty-2026-12-11/publication.json';previous_decision.write_text(json.dumps(decision,indent=2)+'\n')
readme=ROOT/'reports/hole-enjoyment/README.md'
with readme.open('a') as f:f.write('\nPublished fresh/top300 curation: six enjoyment1–3 entries removed from active selection,23 fours mixed through top300 and30 appended as#578–607. Current607 active =575 rated4/5 +two older unrated +30 new unreviewed. The current batch pointer is `../fresh-top300-thirty-2026-12-11/current-batch.json`. All old numerical ratings/source evidence and permanent definitions/progress remain preserved.\n')
verification={'status':'passed','activeCount':607,'retainedCount':577,'newUnreviewed':30,'positiveRatings':575,'otherUnrated':2,'withdrawn':6,'promoted':23,'allOldRatingsAndSourcesPreserved':True,'beforeSha256':hashlib.sha256(before).hexdigest(),'afterSha256':hashlib.sha256(p.read_bytes()).hexdigest()}
(OUT/'local-metadata-verification.json').write_text(json.dumps(verification,indent=2)+'\n');print(json.dumps(verification,indent=2))
