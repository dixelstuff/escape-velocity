from pathlib import Path
import json,re,subprocess,time
root=Path.cwd();out=root/'reports/synonym-opening-refresh-2026-12-11';logs=out/'workflow-logs';logs.mkdir(exist_ok=True)
commands=re.findall(r'^          (node [^\n]+)$',(root/'.github/workflows/pages.yml').read_text(),re.M);rows=[]
for i,cmd in enumerate(commands):
 start=time.time();r=subprocess.run(cmd.split(),capture_output=True,text=True);(logs/(str(i+1).zfill(3)+'.log')).write_text(r.stdout+r.stderr);rows.append({'command':cmd,'exitCode':r.returncode,'seconds':round(time.time()-start,2),'log':str((logs/(str(i+1).zfill(3)+'.log')).relative_to(root))});(out/'workflow-results.json').write_text(json.dumps(rows,indent=2)+'\n')
 if r.returncode or (i+1)%20==0:print(i+1,len(commands),cmd,r.returncode,flush=True)
print('TOTAL',len(rows),'FAILURES',sum(r['exitCode']!=0 for r in rows),flush=True)
