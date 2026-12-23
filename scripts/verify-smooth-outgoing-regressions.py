"""Run the current Pages regression block with individual evidence logs."""
import json
from pathlib import Path
import shlex
import subprocess
import sys
import time

root=Path(__file__).resolve().parents[1]
report=root/'reports/smooth-outgoing-support-release-2026-12-23'
logs=report/'regression-logs'; logs.mkdir(parents=True,exist_ok=True)
text=(root/'.github/workflows/pages.yml').read_text()
block=text.split('- name: Check browser scoring against Python fixtures',1)[1].split('\n      - ',1)[0]
# The publication gate consumes the completed suite evidence and runs afterward.
commands=[shlex.split(line.strip()) for line in block.splitlines() if line.strip().startswith(('node ','python3 ')) and 'verify-smooth-outgoing-release.mjs' not in line]
# Existing evidence tests regenerate these historical fixtures. Preserve their
# bytes in this isolated release checkout; they are not part of this update.
generated=[root/'reports/graded-pairs-refresh-2026-12-11'/name for name in ['arrival-replay-ARR03-fixture.json','arrival-replay-ARR06-fixture.json','arrival-replay-HOME-fixture.json','arrival-replay-mechanical-evidence.json']]
snapshots={p:p.read_bytes() for p in generated}
results=[]
for i,args in enumerate(commands):
    start=time.monotonic()
    filename=f'{i:03d}-{Path(args[1]).stem}.log'
    with (logs/filename).open('w') as stream:
        try: status=subprocess.run(args,cwd=root,stdout=stream,stderr=subprocess.STDOUT,timeout=600).returncode
        except subprocess.TimeoutExpired: status=124
    results.append({'command':args,'exitCode':status,'seconds':round(time.monotonic()-start,3),'log':'regression-logs/'+filename})
    (report/'regressions.json').write_text(json.dumps({'complete':len(results)==len(commands),'total':len(commands),'passed':sum(r['exitCode']==0 for r in results),'results':results},indent=2)+'\n')
    print(i+1,'/',len(commands),'PASS' if status==0 else 'FAIL',args[1],flush=True)
for p,data in snapshots.items():
    if p.read_bytes()!=data: p.write_bytes(data)
sys.exit(0 if all(r['exitCode']==0 for r in results) else 1)
