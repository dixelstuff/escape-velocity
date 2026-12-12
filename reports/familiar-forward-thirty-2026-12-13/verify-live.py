from pathlib import Path
import concurrent.futures, hashlib, json, subprocess
ROOT=Path.cwd(); OUT=ROOT/'reports/familiar-forward-thirty-2026-12-13'
changed=subprocess.check_output(['git','diff','--name-only','a09cd815b6bcdd0985fd72f5f6fb0785e20025f3','--','static'],text=True).splitlines()
paths=sorted(set(changed+['static/engine.mjs','static/active-cleverness.mjs','static/unified-pair-data.mjs','static/dogleg-entry.mjs','static/dogleg-entry-data.mjs']))
base='https://dixelstuff.github.io/escape-velocity/'
def check(path):
    expected=(ROOT/path).read_bytes(); sha=hashlib.sha256(expected).hexdigest()
    url=base+path.removeprefix('static/')+'?verify='+sha[:16]
    actual=subprocess.check_output(['curl','--fail','--silent','--show-error','--max-time','60','-H','Cache-Control: no-cache',url])
    assert actual==expected, path+' hosted bytes differ'
    return {'path':path,'sha256':sha,'bytes':len(actual),'match':True}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:rows=list(pool.map(check,paths))
(OUT/'live-verification.json').write_text(json.dumps({'base':base,'status':'passed','files':rows,'method':'Hosted bytes equal the exact approved publication files, including unchanged engine/score/pair identities.'},indent=2)+'\n')
print('Hosted exact-byte checks passed:',len(rows))
