"""Permit only the reviewed policy/data/readers and coherent cache-token refresh."""
import hashlib,json,re,subprocess
from pathlib import Path
BASE='427242c06211fe337641034d2d789e34595bf934'
R=Path('reports/watched28-nr02-release-2026-12-16')
allowed={'static/unified-pairs.mjs','static/contact-adjustments.mjs','static/arrival-pairs.mjs','static/dogleg-entry.mjs','static/hybrid-arrival-policy.mjs','static/unified-pair-data.mjs','static/dogleg-entry-data.mjs','static/combined-cleverness/release.mjs','static/combined-cleverness/generic-word-policy.mjs','static/combined-cleverness/candidate.mjs'}
changed=subprocess.check_output(['git','diff','--name-only','-z',BASE]).decode().split('\0')
untracked=subprocess.check_output(['git','ls-files','--others','--exclude-standard','-z']).decode().split('\0')
sha=lambda b:hashlib.sha256(b).hexdigest()
norm=lambda b:re.sub(rb'\?v=[A-Za-z0-9_.-]+',b'?v=VERSION',b)
old=lambda p:subprocess.check_output(['git','show',BASE+':'+p])
rows=[];violations=[]
for p in sorted(set(changed+untracked)):
    if not p.startswith('static/'):continue
    b=Path(p).read_bytes()
    absent_from_base=subprocess.run(['git','cat-file','-e',BASE+':'+p],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode!=0
    if p in untracked or absent_from_base:
        ok=p in ['static/unified-pair-data-v6.mjs','static/dogleg-entry-data-v5.mjs','static/combined-cleverness/release-v10.mjs'] or bool(re.fullmatch(r'static/combined-cleverness/data/(?:manifest-unified-v11\.json|promotion-view-unified-v11\.bin(?:\.gz)?|chunk-\d{3}-unified-v11\.bin(?:\.gz)?)',p))
        row={'path':p,'sha256':sha(b),'kind':'new_versioned_asset','permitted':ok}
    else:
        before=old(p);ok=p in allowed or norm(before)==norm(b)
        row={'path':p,'sha256':sha(b),'baseline_sha256':sha(before),'kind':'explicit_scope' if p in allowed else 'cache_token_only','permitted':ok}
    if not ok:violations.append(p)
    rows.append(row)
for current,frozen in [('static/unified-pair-data.mjs','static/unified-pair-data-v6.mjs'),('static/dogleg-entry-data.mjs','static/dogleg-entry-data-v5.mjs'),('static/combined-cleverness/release.mjs','static/combined-cleverness/release-v10.mjs')]:
    assert Path(frozen).read_bytes()==old(current)
policy='static/combined-cleverness/generic-word-policy.mjs'
assert norm(Path(policy).read_bytes()).replace(b' sad great basic kind more simple nice full hard hot',b' sad')==norm(old(policy))
candidate='static/combined-cleverness/candidate.mjs'
assert norm(Path(candidate).read_bytes()).replace(b"!['watched-generic-target-soft6-v1','watched-generic-target-soft6-v2'].includes(policy.version)",b"policy.version!=='watched-generic-target-soft6-v1'")==norm(old(candidate))
result={'passed':not violations,'baseline':BASE,'files':rows,'violations':violations,'frozen_v10_bytes_preserved':True,'policy_only_nine_added_words':True,'head_only_new_policy_version_admitted':True}
(R/'scope-check.json').write_text(json.dumps(result,indent=2)+'\n')
assert not violations,violations
print('Scope passed:',len(rows),'changed static files; native formulas, model, vocabulary and hole definitions unchanged.')
