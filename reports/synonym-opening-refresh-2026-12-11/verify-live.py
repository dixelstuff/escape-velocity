from pathlib import Path
import concurrent.futures, hashlib, json, subprocess, urllib.request
ROOT=Path.cwd(); OUT=ROOT/'reports/synonym-opening-refresh-2026-12-11'
changed=subprocess.check_output(['git','diff','--name-only','b03e97af0449dd6a9fd3d936ba1cb08116570723','--','static'],text=True).splitlines()
paths=sorted(set(changed+['static/engine.mjs','static/active-cleverness.mjs','static/unified-pair-data.mjs','static/dogleg-entry.mjs','static/dogleg-entry-data.mjs']))
base='https://dixelstuff.github.io/escape-velocity/'
def check(path):
    expected=(ROOT/path).read_bytes(); sha=hashlib.sha256(expected).hexdigest()
    request=urllib.request.Request(base+path.removeprefix('static/')+'?verify='+sha[:16],headers={'Cache-Control':'no-cache'})
    with urllib.request.urlopen(request,timeout=60) as response: actual=response.read()
    assert actual==expected, path+' hosted bytes differ'
    return {'path':path,'sha256':sha,'bytes':len(actual),'match':True}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:rows=list(pool.map(check,paths))
(OUT/'live-verification.json').write_text(json.dumps({'base':base,'status':'passed','files':rows,'method':'Hosted bytes equal the exact approved publication files, including unchanged engine/score/pair identities.'},indent=2)+'\n')
print('Hosted exact-byte checks passed:',len(rows))
