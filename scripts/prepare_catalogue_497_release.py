"""Freeze reviewed decisions and existing norm-backed weights; no new grading."""
from pathlib import Path
import json,hashlib
root=Path('reports/reviewed-pairs-497-release-2026-12-06');src=root/'source-reviewed-catalogue.json';d=json.loads(src.read_text());gw={1:0,2:.125,3:.25,4:.5,5:1};old=json.loads(Path('reports/recognised-pair-arrival-release-2026-12-06/membership.json').read_text());reviews={r['pair']:r for r in old['decisions']};rows={}
for key,r in d['rows'].items():
 baseline=r.get('frozen_promotion');grade=r.get('adjudicated_grade',baseline['grade']if baseline else r.get('grade'));review=reviews.get(key,{}).get('review',{})if baseline else r;flags=list(review.get('review_flags',[]));flags=[f for f in flags if f not in r.get('adjudication',{}).get('resolves_flags',[])];assessment=review.get('assessment',{});caveats=assessment.get('caveats',[]);eligible=grade is not None and not flags and not any(c in ['requires_unstated_word','name_dependent']for c in caveats)
 if baseline:
  human=baseline.get('human_evidence',baseline['weight']/gw[baseline['grade']]if gw[baseline['grade']]else 0);weight=baseline['weight']if grade==baseline['grade']else gw[grade]*human;kind=baseline.get('source_kind','frozen_baseline');norms=[]
 else:
  norms=r.get('recognition_evidence',[]);human=max((max(0,2*n['beta11_mean']-1)for n in norms if n['total']>=8),default=0);weight=gw.get(grade,0)*human if eligible else 0;kind='direct_human_norm'if norms else'no_direct_norm'
 rows[key]=dict(grade=grade,weight=weight,human_evidence=human,source_kind=kind,review_flags=flags,caveats=caveats,arrival_eligible=bool(eligible and grade>=4),status=r['status'],recognition_evidence=norms,adjudicated=bool(r.get('adjudication')),provenance=r.get('provenance',{}))
assert len(rows)==497
out={'source':str(src),'source_sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'policy':'Preserve frozen baseline weights; accepted user grades take precedence. New positive weights require exact direct recognition with total >= 8, grade weights 0/.125/.25/.5/1 and max(0,2*beta11_mean-1). Missing norms, unresolved flags and excluded readings remain neutral. Null grade is unknown, encoded as zero with zero weight.','rows':rows}
(root/'catalogue.json').write_text(json.dumps(out,indent=2)+'\n');print('497 reviewed; positive',sum(r['weight']>0 for r in rows.values()),'unknown',sum(r['grade']is None for r in rows.values()),'arrival eligible',sum(r['arrival_eligible']for r in rows.values()),'flags',sum(bool(r['review_flags'])for r in rows.values()))
