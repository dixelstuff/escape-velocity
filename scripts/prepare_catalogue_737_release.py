"""Apply reviewed grades to the frozen live baseline; never infer new grades or permissions."""
from pathlib import Path
import hashlib
import json

ROOT = Path('reports/reviewed-pairs-737-release-2026-12-07')
read = lambda p: json.loads(Path(p).read_text())
digest = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
source_path = ROOT / 'source-reviewed-catalogue.json'
baseline_path = Path('reports/reviewed-pairs-497-release-2026-12-06/catalogue.json')
source = read(source_path)
baseline = read(baseline_path)
locks = read(ROOT / 'editorial-locks.json')['pairs']
assert digest(baseline_path) == source['live_baseline_sha256']
assert len(source['rows']) == 737 and len(baseline['rows']) == 497
grade_weight = {1: 0, 2: .125, 3: .25, 4: .5, 5: 1}
rows, changes = {}, []
for key, review in source['rows'].items():
    old = baseline['rows'].get(key)
    grade = review.get('adjudicated_grade', old['grade'] if old else review.get('grade'))
    assert grade is None or type(grade) is int and 1 <= grade <= 5
    if key in locks:
        assert grade == locks[key]['grade'] == 2
    if old:
        row = dict(old)
        row['grade'] = grade
        if grade != old['grade']:
            assert 'adjudication' in review
            # Retain the frozen recognition strength; only the accepted grade changes.
            row['weight'] = grade_weight.get(grade, 0) * old['human_evidence']
            changes.append(dict(pair_key=key, before_grade=old['grade'], grade=grade,
                                before_weight=old['weight'], weight=row['weight']))
    else:
        flags = list(review.get('review_flags', []))
        flags = [f for f in flags if f not in review.get('adjudication', {}).get('resolves_flags', [])]
        caveats = review.get('assessment', {}).get('caveats', [])
        norms = review.get('recognition_evidence', [])
        human = max((max(0, 2*n['beta11_mean']-1) for n in norms if n['total'] >= 8), default=0)
        eligible = grade is not None and not flags and not any(
            c in ['requires_unstated_word', 'name_dependent'] for c in caveats)
        row = dict(grade=grade, weight=grade_weight.get(grade, 0)*human if eligible else 0,
                   human_evidence=human, source_kind='direct_human_norm' if norms else 'no_direct_norm',
                   review_flags=flags, caveats=caveats, status=review['status'],
                   recognition_evidence=norms, adjudicated=bool(review.get('adjudication')),
                   provenance=review.get('provenance', {}))
    # These fields record the current accepted decision without editing earlier answers.
    if review.get('adjudication'):
        row['adjudicated'] = True
        row['adjudication'] = review['adjudication']
    if key in locks:
        row['editorial_lock'] = locks[key]
    rows[key] = row

out = dict(source=str(source_path), source_sha256=digest(source_path),
           baseline=str(baseline_path), baseline_sha256=digest(baseline_path),
           policy='Preserve live weights except explicit user grade changes. New positives require exact direct norms with total >= 8, max(0,2*beta11_mean-1), and grade factors 0/.125/.25/.5/1. Unresolved flags and unstated-word/name readings stay neutral. No new contact or arrival permissions.',
           rows=rows)
(ROOT / 'catalogue.json').write_text(json.dumps(out, indent=2)+'\n')
summary = dict(reviewed_pairs=len(rows), known_grades=sum(r['grade'] is not None for r in rows.values()),
               positive_pairs=sum(r['weight'] > 0 for r in rows.values()), new_pairs=240,
               new_positive_pairs=sum(r['weight'] > 0 for k,r in rows.items() if k not in baseline['rows']),
               baseline_grade_changes=changes, editorial_locks=len(locks),
               source_sha256=digest(source_path), catalogue_sha256=digest(ROOT/'catalogue.json'),
               mechanics_permissions_unchanged=True)
(ROOT / 'decisions.json').write_text(json.dumps(summary, indent=2)+'\n')
print(json.dumps(summary, indent=2))
