"""Synchronise authoring evidence without copying the stale workspace runtime."""
from pathlib import Path
import json, shutil, subprocess, hashlib

C = Path(__file__).resolve().parents[2]
W = Path('/Users/andrew/Documents/Codex/escape velocity')
R = C / 'reports/dec28-top400-thirty'
read = lambda p: json.loads(p.read_text())
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert read(R / 'STATUS.json')['published']
cat = Path('reports/hole-enjoyment/current-catalogue.json')
assert read(W / cat) == read(R / 'enjoyment-before.json'), 'Concurrent owner ratings require reconciliation.'
readme = Path('reports/hole-enjoyment/README.md')
paragraph = (C / readme).read_text().rstrip().split('\n\n')[-1]
assert paragraph.startswith('29 December curation published:')
shared = (W / readme).read_text()
assert '29 December curation published:' not in shared
runtime = {name: sha(W / name) for name in
           ['static/app.js', 'static/engine.mjs', 'static/daily-manifest.mjs', 'static/public-manifest.mjs']}
result = subprocess.check_output(['python3', str(R / 'record-semantic-progress.py'), '--apply'], cwd=C, text=True)
(R / 'semantic-registry-update.json').write_text(result)

# Carry forward concurrent reference additions, including separately approved mechanics work.
agents = W / 'AGENTS.md'
original = agents.read_text()
note = (R / 'published-reference-note.txt').read_text().strip()
assert note not in original
updated = original.replace('Current context: 28 December 2026.', 'Current context: 29 December 2026.', 1)
updated = updated.replace('## Product and architecture\n\n', '## Product and architecture\n\n' + note + '\n\n', 1)
assert agents.read_text() == original
agents.write_text(updated)
(C / 'AGENTS.md').write_text(updated)
shutil.copy2(C / cat, W / cat)

shared = shared.rstrip() + '\n\n' + paragraph + '\n'
(W / readme).write_text(shared)
(C / readme).write_text(shared)

receipt = Path('reports/named-pair-review-nr05-2026-12-28/app-release-receipt-2026-12-29.json')
shutil.copy2(C / receipt, W / receipt)
for relative in ['reports/dec28-top400-thirty', 'reports/nr05-app-release-2026-12-28']:
    shutil.copytree(C / relative, W / relative, dirs_exist_ok=True)
assert runtime == {name: sha(W / name) for name in runtime}
assert sha(W / 'LEVEL_DESIGN.md') == 'c35abd3772c317f394171f73bbab44b42c42316ec2cccaa520d0c3e9a69d4916'
assert sha(W / 'authoring/word-pool.json') == '83030c5e4119507d3f8363878642a28bb8a1d11f1d041368dc67d3c188acfee6'
print(json.dumps({'synced': True, 'sharedRuntimeUnchanged': True,
                  'concurrentReferenceAdditionsPreserved': True,
                  'cacheSha256': sha(W / 'reports/dec28-top400-thirty/assessment-cache.json')}))
