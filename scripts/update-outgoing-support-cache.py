"""Refresh the dependency graph for the versioned outgoing support release."""
from pathlib import Path
import json
import re
TOKEN='smooth-outgoing-v1'
changed={'static/engine.mjs','static/contact-adjustments.mjs','static/outgoing-support-curve.mjs'}
while True:
    previous=set(changed)
    for p in Path('static').rglob('*'):
        if p.suffix not in ['.mjs','.js']: continue
        original=p.read_text()
        def update(match):
            path=match[2].split('?')[0]
            try: target=str((p.parent/path).resolve().relative_to(Path.cwd()))
            except ValueError: return match[0]
            return match[1]+path+'?v='+TOKEN+match[1] if target in changed else match[0]
        text=re.sub(r'''(['"])(\.{1,2}/[^'"\s]+\.(?:mjs|js)(?:\?[^'"\s]*)?)\1''',update,original)
        if text!=original:
            p.write_text(text);changed.add(str(p))
    if previous==changed: break
p=Path('static/index.html')
p.write_text(re.sub(r'\./app\.js\?v=[\w.-]+','./app.js?v='+TOKEN,p.read_text()))
out=Path('reports/smooth-outgoing-support-release-2026-12-23')
out.mkdir(parents=True,exist_ok=True)
(out/'cache-update.json').write_text(json.dumps({'token':TOKEN,'modules':sorted(changed)},indent=2)+'\n')
print('Refreshed',len(changed),'modules; scorer formulas and identity are preserved.')
