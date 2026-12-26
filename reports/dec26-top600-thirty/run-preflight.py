from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess,json,os
p=Path('reports/dec26-top600-thirty')
rows=json.loads(Path('reports/dec22-twenty/authoring-preflight.json').read_text())
for r in rows:
 if r['command'][-1]=='reports/dec22-twenty/test-tee-comparison.mjs':r['command'][-1]='reports/dec26-top600-thirty/test-tee-comparison.mjs'
rows.append({'command':['node','tests/test_authoring_pool_feedback.mjs'],'environment':{},'expectedCode':0})
rows.extend({'command':['node',f],'environment':{},'expectedCode':0} for f in ['tests/test_authoring_water.mjs','reports/dec26-top600-thirty/test-tee-return.mjs'])
def run(r):
 t=subprocess.run(r['command'],env={**os.environ,**r['environment']},capture_output=True,text=True)
 return {**r,'exitCode':t.returncode,'evidence':t.stdout+t.stderr}
with ThreadPoolExecutor(max_workers=4) as e:out=list(e.map(run,rows))
(p/'authoring-preflight.json').write_text(json.dumps(out,indent=2)+'\n')
print('Preflight:',sum(r['exitCode']==r['expectedCode'] for r in out),'/',len(out),flush=True)
for r in out:
 if r['exitCode']!=r['expectedCode']:print(r['command'],r['evidence'][-1600:])
assert all(r['exitCode']==r['expectedCode'] for r in out)
