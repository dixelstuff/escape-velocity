"""Compile the user-approved filtered view; preserve evidence, gate all unresolved flags."""
from pathlib import Path
import collections,hashlib,json
R=Path('reports/reviewed-pairs-846-release-2026-12-08');read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
s=read(R/'source-reviewed-catalogue.json');oldpath=Path('reports/reviewed-pairs-737-release-2026-12-07/catalogue.json');old=read(oldpath)['rows'];locks=read(R/'editorial-locks.json')['pairs'];factors={1:0,2:.125,3:.25,4:.5,5:1};rows={};changes=[]
for k,r in s['rows'].items():
 prior=old.get(k);g=r['adjudicated_grade']if'adjudicated_grade'in r else r['grade']if'grade'in r else r['frozen_promotion']['grade'];assert g is None or type(g)is int and 1<=g<=5
 if k in locks:assert g==locks[k]['grade']
 flags=[f for f in r.get('review_flags',prior.get('review_flags',[])if prior else [])if f not in r.get('adjudication',{}).get('resolves_flags',[])]
 caveats=r.get('assessment',{}).get('caveats',prior.get('caveats',[])if prior else []);norms=r.get('recognition_evidence',[]);human=prior['human_evidence']if prior else max((max(0,2*n['beta11_mean']-1)for n in norms if n['total']>=8),default=0)
 eligible=g is not None and not flags and not any(c in ['name_dependent','requires_unstated_word']for c in caveats)
 weight=(prior['weight']if prior and g==prior['grade']else factors.get(g,0)*human)if eligible else 0
 row={**prior}if prior else dict(source_kind='direct_human_norm'if norms else'no_direct_norm',recognition_evidence=norms,provenance=r.get('provenance',{}))
 row.update(grade=g,weight=weight,human_evidence=human,review_flags=flags,caveats=caveats,status=r['status'],adjudicated=bool(r.get('adjudication')))
 if r.get('adjudication'):row['adjudication']=r['adjudication']
 if k in locks:row['editorial_lock']=locks[k]
 rows[k]=row
 if prior and (g!=prior['grade']or weight!=prior['weight']):changes.append(dict(pair_key=k,before_grade=prior['grade'],grade=g,before_weight=prior['weight'],weight=weight))
assert len(rows)==846 and set(rows)==set(s['rows']);assert all(r['weight']==0 for r in rows.values()if r['review_flags']or any(c in ['name_dependent','requires_unstated_word']for c in r['caveats']))
out=dict(source=str(R/'source-reviewed-catalogue.json'),source_sha256=sha(R/'source-reviewed-catalogue.json'),baseline=str(oldpath),baseline_sha256=sha(oldpath),policy='Exact user-filtered 846 rows; user grades override model/frozen grades. Preserve unchanged eligible inherited weights. Reweight user corrections with frozen human strength; new positives require direct exact recognition total >=8 and grade factor 0/.125/.25/.5/1. Unresolved flags and name/unstated-word readings stay zero. No mechanics permissions.',rows=rows)
(R/'catalogue.json').write_text(json.dumps(out,indent=2)+'\n');removed=set(old)-set(rows);added=set(rows)-set(old)
summary=dict(reviewed_pairs=len(rows),known_grades=sum(r['grade']is not None for r in rows.values()),positive_pairs=sum(r['weight']>0 for r in rows.values()),removed_pairs=len(removed),removed_positive_pairs=sum(old[k]['weight']>0 for k in removed),added_pairs=len(added),added_positive_pairs=sum(rows[k]['weight']>0 for k in added),retained_grade_or_weight_changes=changes,editorial_locks_total=len(locks),editorial_locks_in_catalogue=sum(k in rows for k in locks),dataset_members=666,outside_dataset_exceptions=180,source_sha256=out['source_sha256'],catalogue_sha256=sha(R/'catalogue.json'),mechanics_permissions_unchanged=True)
(R/'decisions.json').write_text(json.dumps(summary,indent=2)+'\n');print(json.dumps(summary,indent=2))
