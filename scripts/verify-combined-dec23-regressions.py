"""Run every current Pages regression once and preserve exact source/test evidence."""
import hashlib,json,shlex,subprocess,sys,time
from pathlib import Path
root=Path(__file__).resolve().parents[1]
report=root/'reports/combined-outgoing-stats-pair-cleanup-2026-12-23';logs=report/'regression-logs';logs.mkdir(parents=True,exist_ok=True)
workflow=root/'.github/workflows/pages.yml';text=workflow.read_text();block=text.split('- name: Check browser scoring against Python fixtures',1)[1].split('\n      - ',1)[0]
commands=[shlex.split(line.strip()) for line in block.splitlines() if line.strip().startswith(('node ','python3 ')) and not any(g in line for g in ['verify-smooth-outgoing-release.mjs','verify-combined-dec23-release.mjs','verify-combined-dec23-regressions.py'])]
source_files=[p for folder in ['static','scripts','tests'] for p in(root/folder).rglob('*') if p.is_file() and p.suffix in ['.mjs','.js','.html','.css','.py','.json'] and '__pycache__' not in p.parts]+[workflow]
bindings={str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(source_files)}
generated=[root/'reports/graded-pairs-refresh-2026-12-11'/name for name in ['arrival-replay-ARR03-fixture.json','arrival-replay-ARR06-fixture.json','arrival-replay-HOME-fixture.json','arrival-replay-mechanical-evidence.json']]
snapshots={p:p.read_bytes() for p in generated if p.exists()};results=[]
try:
 for i,args in enumerate(commands):
  start=time.monotonic();filename=f'{i:03d}-{Path(args[1]).stem}.log'
  with(logs/filename).open('w')as stream:
   try:status=subprocess.run(args,cwd=root,stdout=stream,stderr=subprocess.STDOUT,timeout=600).returncode
   except subprocess.TimeoutExpired:status=124
  result={'command':args,'exitCode':status,'seconds':round(time.monotonic()-start,3),'log':'regression-logs/'+filename,'log_sha256':hashlib.sha256((logs/filename).read_bytes()).hexdigest()};results.append(result)
  changed=[p for p,h in bindings.items() if hashlib.sha256((root/p).read_bytes()).hexdigest()!=h]
  payload={'version':'combined-dec23-regressions-v1','complete':len(results)==len(commands),'total':len(commands),'passed':sum(r['exitCode']==0 for r in results),'bindings':bindings,'changed_inputs':changed,'results':results}
  (report/'regressions.json').write_text(json.dumps(payload,indent=2)+'\n');print(i+1,'/',len(commands),'PASS'if status==0 else'FAIL',args[1],flush=True)
finally:
 for p,data in snapshots.items():
  if p.read_bytes()!=data:p.write_bytes(data)
sys.exit(0 if all(r['exitCode']==0 for r in results) and not changed else 1)
