import pathlib,subprocess,json,time,sys
r=pathlib.Path('reports/vocabulary-app-release-2026-12-25');group=sys.argv[1]
text=pathlib.Path('.github/workflows/pages.yml').read_text().split('      - name: Check browser scoring against Python fixtures\n',1)[1].split('\n      - ',1)[0]
cmds=[s.strip() for s in text.splitlines() if s.startswith('          ') and s.strip()!='run: |'];changed={'node '+p for p in json.loads((r/'historical-test-boundaries.json').read_text())['files']};out=[]
indices=[i for i in range(len(cmds)) if (i>=125 if group=='remaining' else i<125 and cmds[i] in changed)]
fixtures=list(pathlib.Path('reports/graded-pairs-refresh-2026-12-11').glob('arrival-replay*'));saved={p:p.read_bytes() for p in fixtures if p.is_file()}
try:
 for i in indices:
  start=time.time()
  with (r/('regression-final-%03d.log'%i)).open('w') as f:p=subprocess.run(cmds[i],shell=True,stdout=f,stderr=subprocess.STDOUT)
  out.append({'index':i,'command':cmds[i],'exit':p.returncode,'seconds':round(time.time()-start,2)});(r/(group+'-regressions.json')).write_text(json.dumps(out,indent=2)+'\n');print(i+1,p.returncode,flush=True)
  if p.returncode:raise SystemExit(p.returncode)
finally:
 if group=='remaining':
  for p,b in saved.items():p.write_bytes(b)
