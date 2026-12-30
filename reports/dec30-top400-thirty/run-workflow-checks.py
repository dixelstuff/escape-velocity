from pathlib import Path
import subprocess,json,shlex,time
R=Path(__file__).resolve().parent;source=Path('.github/workflows/pages.yml').read_text();section=source.split('      - name: Check browser scoring against Python fixtures\n')[1].split('\n      - ',1)[0]
commands=list(dict.fromkeys(l.strip() for l in section.splitlines() if l.startswith('          node ')))
logs=R/'workflow';logs.mkdir(exist_ok=True);rows=[]
for i,cmd in enumerate(commands):
 start=time.time();p=subprocess.run(shlex.split(cmd),stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True);f=logs/f'{i+1:03}.log';f.write_text(p.stdout);rows.append({'command':cmd,'exitCode':p.returncode,'seconds':round(time.time()-start,2),'log':str(f.relative_to(R))});(R/'workflow-results.json').write_text(json.dumps({'commands':len(commands),'completed':len(rows),'failures':sum(r['exitCode']!=0 for r in rows),'rows':rows},indent=2)+'\n');print(i+1,len(commands),p.returncode,cmd,flush=True)
