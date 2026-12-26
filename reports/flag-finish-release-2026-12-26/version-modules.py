from pathlib import Path
import re,posixpath,json,subprocess
root=Path('static');mods={p.as_posix():p.read_text() for p in root.rglob('*') if p.suffix in ('.mjs','.js')};r=Path('reports/flag-finish-release-2026-12-26');changed={'static/engine.mjs','static/waypoint-map.mjs','static/attempt-ghosts.mjs','static/semantic-analysis.mjs','static/cleverness-playtest-data.mjs','static/flag-finish-hold.mjs','static/flag-finish-catalogue.mjs','static/flag-finish-data.mjs'};pat=re.compile(r'''(['"])(\.[^'"\n]+\.(?:mjs|js))(\?[^'"\n]*)?\1''');again=True
while again:
 again=False
 for name,s in mods.items():
  if name in changed:continue
  for m in pat.finditer(s):
   if posixpath.normpath(posixpath.join(posixpath.dirname(name),m[2])) in changed:changed.add(name);again=True;break
for name,s in mods.items():
 if name not in changed:continue
 def replace(m):
  return m[1]+m[2]+'?v=flag-finish-dec26-v1'+m[1] if posixpath.normpath(posixpath.join(posixpath.dirname(name),m[2])) in changed else m[0]
 Path(name).write_text(pat.sub(replace,s))
p=Path('static/index.html');s=p.read_text();s=re.sub(r'(\./(?:opening-hole\.mjs|app\.js|course-labels\.mjs))\?[^"\s]+',r'\1?v=flag-finish-dec26-v1',s);p.write_text(s);(r/'cache-chain.json').write_text(json.dumps(sorted(changed),indent=2)+'\n')
bindings={};folder=Path('static/combined-cleverness');baseline='2819338bbde61211f2cb0c93ba1936a7652dd537'
for p in folder.rglob('*.mjs'):
 current=p.read_text();old=subprocess.check_output(['git','show',baseline+':'+str(p)]).decode()
 if current==old:continue
 b={}
 for m in re.finditer(r'''(['"])(\.{1,2}/[^'"\n]+\.mjs)(?:\?v=([^'"\n]+))?\1''',old):
  if m[2]+'?v=flag-finish-dec26-v1' in current:b[m[2]]=m[3]
 if b:bindings[p.relative_to(folder).as_posix()]=b
Path('scripts/flag-finish-cache-bindings.json').write_text(json.dumps(bindings,indent=2)+'\n');print('Module graph',len(changed),'frozen source transport bindings',len(bindings))
