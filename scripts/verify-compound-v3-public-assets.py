"""Compare actual served bytes with the exact committed static release."""
import concurrent.futures,hashlib,json,pathlib,subprocess,urllib.request,time,os
R=pathlib.Path('reports/compound-v3-app-release-2026-12-28');base='https://dixelstuff.github.io/escape-velocity/';sha=lambda x:hashlib.sha256(x).hexdigest()
files=set(subprocess.check_output(['git','diff','--name-only','0c9cef586c0fd0d5c9ca58ef2d7993a62e9cc65c','HEAD','--','static']).decode().splitlines())
files.update(['static/model/config.json','static/model/words.json','static/public-manifest.mjs','static/daily-manifest.mjs','static/hybrid-arrival-catalogue.mjs','static/dogleg-placement-data.mjs','static/flag-finish-data.mjs','static/playable-vocabulary.mjs','static/combined-cleverness/model.json','static/combined-cleverness/data/manifest-unified-v12.json'])
def check(p):
 u=base+p.removeprefix('static/')+'?release-check='+os.environ['EXPECTED_COMMIT'][:12];expected=pathlib.Path(p).read_bytes()
 with urllib.request.urlopen(urllib.request.Request(u,headers={'Cache-Control':'no-cache'}),timeout=90) as r:actual=r.read()
 return {'file':p,'expected':sha(expected),'served':sha(actual),'bytes':len(actual),'matches':expected==actual}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:rows=list(pool.map(check,sorted(files)))
result={'commit':os.environ['EXPECTED_COMMIT'],'base':base,'files':len(rows),'allMatched':all(x['matches']for x in rows),'rows':rows};(R/'live-assets.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items()if k!='rows'}));assert result['allMatched']
