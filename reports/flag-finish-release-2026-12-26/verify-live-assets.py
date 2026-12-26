import pathlib,json,hashlib,urllib.request,ssl,concurrent.futures,subprocess,os,time
root=pathlib.Path.cwd();out=root/(os.environ.get('AUDIT_OUT','reports/flag-finish-release-2026-12-26/deployment'));out.mkdir(parents=True,exist_ok=True)
base='2819338bbde61211f2cb0c93ba1936a7652dd537';paths=set(subprocess.check_output(['git','diff','--name-only',base,'--','static'],text=True).splitlines())
paths.update(['static/flag-finish-hold.mjs','static/flag-finish-catalogue.mjs','static/flag-finish-data.mjs','static/style.css','static/model/config.json','static/public-manifest.mjs','static/daily-manifest.mjs','static/example-routes.mjs','static/dogleg-placement-data.mjs','static/playable-vocabulary.mjs','static/combined-cleverness/release.mjs','static/cleverness-score-config.mjs','static/spelling-equivalence.mjs'])
ctx=ssl.create_default_context(cafile='/etc/ssl/cert.pem');url='https://dixelstuff.github.io/escape-velocity/'
def check(p):
 expected=hashlib.sha256((root/p).read_bytes()).hexdigest();remote=urllib.request.urlopen(url+p.removeprefix('static/')+'?flag-audit='+str(int(time.time())),context=ctx,timeout=60).read();actual=hashlib.sha256(remote).hexdigest();return dict(path=p,expected=expected,actual=actual,match=actual==expected)
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:rows=list(ex.map(check,sorted(paths)))
r=dict(passed=all(x['match'] for x in rows),checked=len(rows),rows=rows);(out/'live-assets.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps(dict(passed=r['passed'],checked=len(rows),failed=[x for x in rows if not x['match']])))
if not r['passed']:raise SystemExit(1)
