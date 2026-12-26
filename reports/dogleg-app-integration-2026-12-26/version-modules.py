from pathlib import Path
import re,posixpath,json,subprocess
root=Path('static');mods={p.as_posix():p.read_text() for p in root.rglob('*') if p.suffix in ('.mjs','.js')};r=Path('reports/dogleg-app-integration-2026-12-26');changed=set(json.loads((r/'cache-chain.json').read_text()))|{'static/waypoint-map.mjs'}
pat=re.compile(r'''(['"])(\.[^'"\n]+\.(?:mjs|js))(\?[^'"\n]*)?\1''');again=True
while again:
 again=False
 for name,s in mods.items():
  if name in changed:continue
  for m in pat.finditer(s):
   target=posixpath.normpath(posixpath.join(posixpath.dirname(name),m[2]))
   if target in changed:changed.add(name);again=True;break
for name,s in mods.items():
 if name not in changed:continue
 def replace(m):
  target=posixpath.normpath(posixpath.join(posixpath.dirname(name),m[2]))
  return m[1]+m[2]+'?v=dogleg-placement-dec26-v1'+m[1] if target in changed else m[0]
 Path(name).write_text(pat.sub(replace,s))
(r/'cache-chain.json').write_text(json.dumps(sorted(changed),indent=2)+'\n')
bindings={};folder=Path('static/combined-cleverness')
for p in folder.rglob('*.mjs'):
 current=p.read_text();old=subprocess.check_output(['git','show','0b9f1d795655274d0565778875fecca17458565b:'+str(p)]).decode()
 if current==old:continue
 b={}
 for m in re.finditer(r'''(['"])(\.{1,2}/[^'"\n]+\.mjs)(?:\?v=([^'"\n]+))?\1''',old):
  if m[2]+'?v=dogleg-placement-dec26-v1' in current:b[m[2]]=m[3]
 if b:bindings[p.relative_to(folder).as_posix()]=b
Path('scripts/dogleg-placement-cache-bindings.json').write_text(json.dumps(bindings,indent=2)+'\n');print('Versioned modules',len(changed),'frozen scorer transports',len(bindings))
