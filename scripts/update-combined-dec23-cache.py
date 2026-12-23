"""Bind all combined changes to one dependency URL without changing frozen logic."""
from pathlib import Path
import subprocess,json,re
TOKEN='combined-dec23-v1'
base='696ec356f8a1ed9645f691cd0828edc15edfc887'
mapfile=Path('scripts/combined-dec23-cache-bindings.json')
if not mapfile.exists():
    bindings={}
    for p in Path('static/combined-cleverness').rglob('*.mjs'):
        rows={}
        for m in re.finditer(r'''(['"])(\.{1,2}/[^'"\s]+\.mjs)(?:\?v=([^'"\s]+))?\1''',p.read_text()):
            rows[m[2]]=m[3] or ''
        bindings[str(p.relative_to('static/combined-cleverness'))]=rows
    mapfile.write_text(json.dumps(bindings,indent=2)+'\n')
changed=set(subprocess.check_output(['git','diff','--name-only',base,'--','static'],text=True).splitlines())
changed.update(['static/example-routes.mjs','static/pair-membership-exclusions.mjs'])
# The exclusion reader's internal import is frozen in v18 metadata. Its dependency
# is an unchanged pure spelling helper; leave that internal URL byte-identical.
while True:
    previous=set(changed)
    for p in Path('static').rglob('*'):
        if p.suffix not in ['.mjs','.js'] or str(p)=='static/pair-membership-exclusions.mjs':continue
        original=p.read_text()
        def update(m):
            path=m[2].split('?')[0]
            try:target=str((p.parent/path).resolve().relative_to(Path.cwd()))
            except ValueError:return m[0]
            return m[1]+path+'?v='+TOKEN+m[1] if target in changed else m[0]
        text=re.sub(r'''(['"])(\.{1,2}/[^'"\s]+\.(?:mjs|js)(?:\?[^'"\s]*)?)\1''',update,original)
        if text!=original:p.write_text(text);changed.add(str(p))
    if previous==changed:break
p=Path('static/index.html')
p.write_text(re.sub(r'(\./(?:app\.js|style\.css)\?v=)[\w.-]+',lambda m:m[1]+TOKEN,p.read_text()))
out=Path('reports/combined-outgoing-stats-pair-cleanup-2026-12-23');out.mkdir(parents=True,exist_ok=True)
(out/'cache-update.json').write_text(json.dumps({'token':TOKEN,'modules':sorted(changed),'frozenInternalImports':['static/pair-membership-exclusions.mjs']},indent=2)+'\n')
print('Combined dependency graph:',len(changed),'modules/assets')
