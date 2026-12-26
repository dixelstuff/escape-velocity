import pathlib,subprocess,json,time
r=pathlib.Path('reports/dogleg-app-integration-2026-12-26');text=pathlib.Path('.github/workflows/pages.yml').read_text().split('      - name: Check browser scoring against Python fixtures\n',1)[1].split('\n      - ',1)[0]
cmds=[s.strip() for s in text.splitlines() if s.startswith('          ') and s.strip()!='run: |'];out=[]
for i,cmd in enumerate(cmds):
 start=time.time()
 with (r/('regression-%03d.log'%i)).open('w') as f:p=subprocess.run(cmd,shell=True,stdout=f,stderr=subprocess.STDOUT)
 out.append({'index':i,'command':cmd,'exit':p.returncode,'seconds':round(time.time()-start,2)});(r/'regressions.json').write_text(json.dumps(out,indent=2)+'\n');print(i+1,len(cmds),p.returncode,cmd,flush=True)
print('done',flush=True)
