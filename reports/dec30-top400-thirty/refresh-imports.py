from pathlib import Path
import re,json
R=Path(__file__).resolve().parent;token='dec30-top400-thirty-v1'
files=['app.js','opening-hole.mjs','public-course.mjs','hybrid-arrival-collection.mjs','dogleg-placement-catalogue.mjs','flag-finish-catalogue.mjs','engine.mjs','assessment-worker.mjs','example-route-card.mjs','daily-game.mjs','admin-hole-order.mjs','index.html']
targets=set(['app.js','opening-hole.mjs','public-course.mjs','hybrid-arrival-collection.mjs','hybrid-arrival-catalogue.mjs','public-manifest.mjs','daily-manifest.mjs','hole-selection-policy.mjs','hole-review-queue.mjs','dogleg-placement-catalogue.mjs','dogleg-placement-data.mjs','flag-finish-catalogue.mjs','flag-finish-data.mjs','engine.mjs','assessment-worker.mjs','example-route-card.mjs','example-routes.mjs','daily-game.mjs','admin-hole-order.mjs'])
rows=[]
for name in files:
 p=Path('static')/name;s=p.read_text();changed=[]
 def sub(m):
  if m[1] not in targets:return m[0]
  changed.append(m[1]);return './'+m[1]+'?v='+token
 t=re.sub(r'\./([\w.-]+)\?v=[\w.-]+',sub,s)
 assert re.sub(r'\?v=[\w.-]+','',s)==re.sub(r'\?v=[\w.-]+','',t)
 if t!=s:p.write_text(t);rows.append({'file':str(p),'imports':sorted(set(changed))})
(R/'import-refresh.json').write_text(json.dumps({'token':token,'queryOnly':True,'files':rows},indent=2)+'\n')
print('Refreshed collection and catalogue loaders:',len(rows))
