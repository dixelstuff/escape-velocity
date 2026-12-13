import pathlib,subprocess,json,shutil,sys
W=pathlib.Path.cwd();T=pathlib.Path(sys.argv[1]) if len(sys.argv)==2 else None;assert T is not None,'Supply a new isolated rollback directory';base='4e9626b4cdb875fe1957c5cee7a0cc47c8ef9a3f';R='reports/gp-pair-data-release-2026-12-13'
assert not T.exists();subprocess.run(['git','clone','--shared','--no-checkout',str(W),str(T)],check=True,capture_output=True);subprocess.run(['git','checkout','--detach',base],cwd=T,check=True,capture_output=True)
paths=subprocess.check_output(['git','diff','--name-only',base],cwd=W,text=True).splitlines()+subprocess.check_output(['git','ls-files','--others','--exclude-standard'],cwd=W,text=True).splitlines()
for p in set(paths):
 if not p.startswith(('static/','scripts/','tests/',R+'/')) or not (W/p).is_file():continue
 q=T/p;q.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(W/p,q)
shutil.copyfile(W/'static/combined-cleverness/release-v7.mjs',T/'static/combined-cleverness/release.mjs')
for p in (T/'static').rglob('*'):
 if p.suffix in ['.mjs','.js','.html']:
  s=p.read_text();t=s.replace('?v=gp-pairs-v8','?v=gp-rollback-v7-20261213')
  if t!=s:p.write_text(t)
(T/R/'rollback-activation.json').write_text(json.dumps({'version':'explicit-v7-pair-rollback-v1','baseline_commit':base,'auditRoot':R+'/rollback-audits'},indent=2)+'\n')
(T/'reports/hole-certification/current.json').write_text(json.dumps({'version':1,'certificationRoot':R+'/rollback-audits','entryRoot':R+'/rollback-audits'},indent=2)+'\n')
print('Prepared isolated compatible v7 rollback; v8 history readers/tables retained:',T)
