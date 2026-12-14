from pathlib import Path
import json,hashlib,subprocess
D=Path(__file__).resolve().parent.relative_to(Path.cwd());sha=lambda b:hashlib.sha256(b).hexdigest();R=Path('reports/gp-pair-data-release-2026-12-13');scope=json.loads((R/'scope-check.json').read_text());expected={r['path']:r['sha256'] for r in scope['files']};expected.update(scope['protected_files'])
cache={'static/admin-hole-order.mjs','static/app.js','static/daily-game.mjs','static/daily-ui.mjs','static/hybrid-arrival-collection.mjs','static/reset-personal-play.mjs','static/index.html'};selection={'static/public-manifest.mjs','static/daily-manifest.mjs','static/hole-selection-policy.mjs'};files={}
for path,h in expected.items():
 current=Path(path).read_bytes()
 if sha(current)==h:continue
 baseline=subprocess.check_output(['git','show','b47c648df8c3aa45c429ceb03db69c23d435dec2:'+path]);assert sha(baseline)==h,path
 dest=D/'scope-baseline'/path;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(baseline)
 if path in cache:mode='cache-imports-only'
 elif path in selection:mode='selection-only'
 else:assert path=='.github/workflows/pages.yml',path;mode='workflow-additive'
 files[path]={'baseline':str(dest),'currentSha256':sha(current),'mode':mode}
(D/'pair-scope-overlay.json').write_text(json.dumps({'version':'authorised-hole-selection-overlay-v1','baselineCommit':'b47c648df8c3aa45c429ceb03db69c23d435dec2','baselinePairRelease':str(R),'addedWorkflowCommands':['node tests/test_superlative_thirty.mjs'],'files':files},indent=2)+'\n')
Path('reports/hole-certification/current.json').write_text(json.dumps({'version':1,'certificationRoot':str(D/'audits'),'entryRoot':str(D/'audits'),'scopeOverlay':str(D/'pair-scope-overlay.json'),'reason':'User-authorised24 reviewed keeps mixed through top300; six1–2 withdrawals;30 new current-brief holes append625–654. Frozen v8 pair data/scoring and live mechanics preserved.'},indent=2)+'\n');print('Bound scope changes',len(files))
