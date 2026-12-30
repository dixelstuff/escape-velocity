"""Sync only authoring records; never overwrite the shared research app/runtime."""
from pathlib import Path
import json,shutil
C=Path(__file__).resolve().parents[2];R=Path(__file__).resolve().parent;W=Path('/Users/andrew/Documents/Codex/escape velocity');s=json.loads((R/'STATUS.json').read_text());assert s['published']
for name,snapshot in [('reports/hole-enjoyment/current-catalogue.json','feedback-catalogue.snapshot.json'),('reports/hole-enjoyment/user-overrides.json','feedback-overrides.snapshot.json')]:assert (W/name).read_bytes()==(R/snapshot).read_bytes(),'Reconcile concurrent owner metadata first: '+name
# Authoring metadata is already present in the shared workspace; copy only approved catalogue updates and evidence.
for name in ['reports/hole-enjoyment/current-catalogue.json','reports/hole-enjoyment/README.md','reports/hole-enjoyment/user-overrides.json']:shutil.copy2(C/name,W/name)
for folder in ['dec30-top400-thirty','dec30-play-assessment','pool-refresh-2026-12-30','authoring-flag-choice-2026-12-30']:shutil.copytree(C/'reports'/folder,W/'reports'/folder,dirs_exist_ok=True)
line='reports/dec30-top400-thirty/assessment-cache.json';p=W/'.gitignore';text=p.read_text()
if line not in text.splitlines():p.write_text(text.rstrip()+'\n\n# Local additive semantic review cache.\n'+line+'\n')
note=(R/'published-reference-note.txt').read_text().strip();p=W/'AGENTS.md';text=p.read_text().replace('Current context: 29 December 2026.','Current context: 30 December 2026.')
if note not in text:text=text.replace('## Product and architecture\n\n','## Product and architecture\n\n'+note+'\n\n',1)
p.write_text(text)
print('Synced authoring evidence, catalogue, cache and published reference; shared static runtime/archive untouched.')
