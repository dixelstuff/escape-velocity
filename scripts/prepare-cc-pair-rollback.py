import pathlib,subprocess,json,shutil,sys
W=pathlib.Path.cwd();T=pathlib.Path(sys.argv[1]) if len(sys.argv)==2 else None;assert T is not None,'Supply a new isolated rollback directory';base='b32e0f442e0dc3d30f6af0761fbee394392989e8';R='reports/cc-pair-release-2026-12-16'
assert not T.exists();subprocess.run(['git','clone','--shared','--no-checkout',str(W),str(T)],check=True,capture_output=True);subprocess.run(['git','checkout','--detach',base],cwd=T,check=True,capture_output=True)
paths=subprocess.check_output(['git','diff','--name-only',base],cwd=W,text=True).splitlines()+subprocess.check_output(['git','ls-files','--others','--exclude-standard'],cwd=W,text=True).splitlines()
for p in set(paths):
 if not p.startswith(('static/','scripts/','tests/',R+'/')) or not (W/p).is_file():continue
 q=T/p;q.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(W/p,q)
shutil.copyfile(W/'static/combined-cleverness/release-v8.mjs',T/'static/combined-cleverness/release.mjs')
for p in (T/'static').rglob('*'):
 if p.suffix in ['.mjs','.js','.html']:
  s=p.read_text();t=s.replace('?v=cc-pairs-v9','?v=cc-rollback-v8-20261216')
  if t!=s:p.write_text(t)
(T/R/'rollback-activation.json').write_text(json.dumps({'version':'explicit-v8-pair-rollback-v1','baseline_commit':base,'auditRoot':R+'/rollback-audits'},indent=2)+'\n')
(T/'reports/hole-certification/current.json').write_text(json.dumps({'version':1,'certificationRoot':R+'/rollback-audits','entryRoot':R+'/rollback-audits'},indent=2)+'\n')
print('Prepared isolated compatible v8 rollback; v9 history readers/tables retained:',T)
