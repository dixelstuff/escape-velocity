import pathlib,json,subprocess,hashlib
r=pathlib.Path('reports/flag-finish-release-2026-12-26');base='2819338bbde61211f2cb0c93ba1936a7652dd537'
sha=lambda b:hashlib.sha256(b).hexdigest()
paths=set(json.loads(pathlib.Path('reports/dec26-top500-thirty/runtime-scope.json').read_text())['scopes']);paths.update(subprocess.check_output(['git','diff','--name-only',base,'--','static'],text=True).splitlines());paths.update(['static/flag-finish-hold.mjs','static/flag-finish-catalogue.mjs','static/flag-finish-data.mjs','static/public-manifest.mjs','static/daily-manifest.mjs','static/example-routes.mjs','static/dogleg-placement-data.mjs','static/playable-vocabulary.mjs','static/spelling-equivalence.mjs','static/combined-cleverness/release.mjs','static/cleverness-score-config.mjs'])
functional={'static/engine.mjs','static/waypoint-map.mjs','static/attempt-ghosts.mjs','static/cleverness-playtest-data.mjs','static/semantic-analysis.mjs'}
scopes={}
for p in sorted(paths):
 old=subprocess.run(['git','show',base+':'+p],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL);now=pathlib.Path(p).read_bytes();prior=old.stdout if old.returncode==0 else None
 scopes[p]=dict(before=sha(prior) if prior is not None else None,after=sha(now),scope='Identical bytes' if prior==now else 'Flag-finish permission, native replay or shared geometry' if p in functional or prior is None else 'Import query references only')
(r/'runtime-scope.json').write_text(json.dumps(dict(base=base,scopes=scopes),indent=2)+'\n')
logs={key:json.loads((r/'audits'/name).read_text().strip().splitlines()[-1]) for key,name in [('result','live-breadth.log'),('previousOutgoingResult','previous-outgoing.log'),('outgoingResult','live-outgoing.log')]}
(r/'breadth-proof.json').write_text(json.dumps(dict(bindings=logs['result']['bindings'],**logs),indent=2)+'\n')
pathlib.Path('reports/hole-certification/current.json').write_text(json.dumps(dict(version=1,mode='breadth-selection-v1',certificationRoot=str(r/'audits'),runtimeScope=str(r/'runtime-scope.json'),breadthProof=str(r/'breadth-proof.json'),reason='Approved very-poor flag autofinish hold and scoped follow-up; original thresholds, vocabulary, first-leg lists and fixed scorer preserved.'),indent=2)+'\n')
print('Bound current certificates and',len(scopes),'runtime files')
