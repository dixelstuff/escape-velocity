"""Run the exact Pages command list locally; retain every result and failure log."""
import concurrent.futures
import json
from pathlib import Path
import re
import shlex
import subprocess
import time

root = Path.cwd()
out = root/'reports/joint-cleverness-release-2026-12-16'
(out/'checks').mkdir(exist_ok=True)
commands = re.findall(r'^\s+(node [^\n]+)$', (root/'.github/workflows/pages.yml').read_text(), re.M)
def run(item):
    i, command = item
    start = time.monotonic()
    name = f'{i:03d}.log'
    with (out/'checks'/name).open('w') as log:
        result = subprocess.run(shlex.split(command), stdout=log, stderr=subprocess.STDOUT)
    return dict(command=command, exit_code=result.returncode, seconds=time.monotonic()-start, log='checks/'+name)
results = []
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    for future in concurrent.futures.as_completed([pool.submit(run, item) for item in enumerate(commands)]):
        row = future.result()
        results.append(row)
        if row['exit_code']:
            print('FAILED', row['command'], row['log'], flush=True)
        if len(results)%20 == 0:
            print('Completed',len(results),'/',len(commands),'failures',sum(r['exit_code']!=0 for r in results),flush=True)
        (out/'regressions.json').write_text(json.dumps(dict(total=len(commands), completed=len(results), results=results),indent=2)+'\n')
assert len(results)==len(commands)
failed=[r for r in results if r['exit_code']]
print('Final:',len(results),'checks;',len(failed),'failures',flush=True)
raise SystemExit(bool(failed))
