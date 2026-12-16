from pathlib import Path
import json,hashlib,subprocess
D=Path('reports/visible-reading-thirty-2026-12-16');R=Path('reports/watched28-nr02-release-2026-12-16');base='7cda9e82798f426d653f126ba77d5daf51c8b33b';sha=lambda b:hashlib.sha256(b).hexdigest();scope=json.loads((R/'scope-check.json').read_text());expected={r['path']:r['sha256'] for r in scope['files']}
for path in ['.github/workflows/pages.yml','static/public-manifest.mjs','static/daily-manifest.mjs','static/hole-selection-policy.mjs']:expected[path]=sha(subprocess.check_output(['git','show',base+':'+path]))
cache={'static/admin-hole-order.mjs','static/app.js','static/daily-game.mjs','static/daily-ui.mjs','static/hybrid-arrival-collection.mjs','static/reset-personal-play.mjs','static/index.html'};selection={'static/public-manifest.mjs','static/daily-manifest.mjs','static/hole-selection-policy.mjs'};files={}
for path,h in expected.items():
 current=Path(path).read_bytes()
 if sha(current)==h:continue
 baseline=subprocess.check_output(['git','show',base+':'+path]);assert sha(baseline)==h,path;dest=D/'scope-baseline'/path;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(baseline)
 if path in cache:mode='cache-imports-only'
 elif path in selection:mode='selection-only'
 else:assert path=='.github/workflows/pages.yml',path;mode='workflow-additive'
 files[path]={'baseline':str(dest),'baselineSha256':h,'currentSha256':sha(current),'mode':mode}
newCommand='node tests/test_visible_reading_thirty.mjs';workflow=Path('.github/workflows/pages.yml').read_text();oldWorkflow=subprocess.check_output(['git','show',base+':.github/workflows/pages.yml']).decode();assert workflow.count('          '+newCommand+'\n')==1;assert workflow.replace('          '+newCommand+'\n','')==oldWorkflow
(D/'workflow-preservation.json').write_text(json.dumps({'status':'passed','baselineCommit':base,'previousWorkflowSha256':sha(oldWorkflow.encode()),'currentWorkflowSha256':sha(workflow.encode()),'onlyAddedCommand':newCommand,'allPreviousWorkflowBytesExact':True},indent=2)+'\n')
(D/'pair-scope-overlay.json').write_text(json.dumps({'version':'authorised-hole-selection-overlay-v1','baselineCommit':base,'baselinePairRelease':str(R),'addedWorkflowCommands':[newCommand],'files':files},indent=2)+'\n')
Path('reports/hole-certification/current.json').write_text(json.dumps({'version':1,'certificationRoot':str(D/'audits'),'entryRoot':str(D/'audits'),'scopeOverlay':str(D/'pair-scope-overlay.json'),'reason':'User-authorised23 fours mixed through top300; seven1–2 withdrawals;30 new current-design holes appended648–677. Frozen v11 scoring/pair data/mechanics preserved.'},indent=2)+'\n');print('Bound portable scope',len(files))
