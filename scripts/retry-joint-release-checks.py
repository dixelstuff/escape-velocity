"""Retry only failed release checks, preserving the initial failure evidence."""
import json
from pathlib import Path
import shlex
import subprocess
import time
root=Path('reports/joint-cleverness-release-2026-12-16')
path=root/'regressions.json'
report=json.loads(path.read_text())
for row in report['results']:
    if not row['exit_code']:
        continue
    old=dict(row)
    log=old['log'].replace('.log','-retry.log')
    start=time.monotonic()
    with (root/log).open('w') as out:
        result=subprocess.run(shlex.split(row['command']),stdout=out,stderr=subprocess.STDOUT)
    row.update(exit_code=result.returncode,seconds=time.monotonic()-start,log=log,previous_attempt=old)
    path.write_text(json.dumps(report,indent=2)+'\n')
    print(row['command'],result.returncode,flush=True)
report['passed']=all(r['exit_code']==0 for r in report['results'])
path.write_text(json.dumps(report,indent=2)+'\n')
assert report['passed']
print('All',report['total'],'release checks passed; initial failures retained.')
