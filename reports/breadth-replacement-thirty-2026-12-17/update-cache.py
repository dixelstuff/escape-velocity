from pathlib import Path
import re,json
TOKEN='breadth-replacement-v1';changed={'static/public-manifest.mjs','static/daily-manifest.mjs','static/hybrid-arrival-catalogue.mjs','static/hole-selection-policy.mjs'}
# Only import query strings change outside the four selection/certificate files.
while True:
 previous=set(changed)
 for p in Path('static').rglob('*'):
  if p.suffix not in ['.mjs','.js']:continue
  original=p.read_text()
  def update(m):
   path=m[2].split('?')[0];target=(p.parent/path).resolve()
   try:relative=str(target.relative_to(Path.cwd()))
   except ValueError:return m[0]
   return m[1]+path+'?v='+TOKEN+m[1] if relative in changed else m[0]
  text=re.sub(r'''(['"])(\.{1,2}/[^'"\s]+\.(?:mjs|js)(?:\?[^'"\s]*)?)\1''',update,original)
  if text!=original:p.write_text(text);changed.add(str(p))
 if previous==changed:break
p=Path('static/index.html');p.write_text(re.sub(r'\./app\.js\?v=[\w.-]+','./app.js?v='+TOKEN,p.read_text()))
Path('reports/breadth-replacement-thirty-2026-12-17/cache-update.json').write_text(json.dumps({'token':TOKEN,'modules':sorted(changed)},indent=2)+'\n')
print('Updated import graph:',len(changed))
