from pathlib import Path
import hashlib,json,random,sys

D=Path(__file__).resolve().parent
SEED=202612170030
pool=json.loads((D/'pool.json').read_text())
assert pool['designSha256']==hashlib.sha256((D/'design-brief.md').read_bytes()).hexdigest()
assert all(r['exitCode']==(1 if r['expectedFailure'] else 0) for r in json.loads((D/'authoring-preflight.json').read_text()))
rng=random.Random(SEED);rows=[]
for i in range(3000):
    available=pool['pool'].copy();weights=[pool['weights'][w] for w in available];words=[]
    for _ in range(3):
        j=rng.choices(range(len(available)),weights=weights,k=1)[0]
        words.append(available.pop(j));weights.pop(j)
    rows.append({'candidate':i+1,'words':words})
result={'seed':SEED,'designSha256':pool['designSha256'],'bankSha256':pool['bankSha256'],'algorithm':'Python Random.choices with frozen gentle weights and one shared pool; no replacement inside a triple','candidates':rows}
p=D/'original-candidates.json'
if '--verify' in sys.argv:
    assert json.loads(p.read_text())==result
    print('Frozen random order reproduced:',len(rows))
else:
    with p.open('x') as f:f.write(json.dumps(result,indent=2)+'\n')
    print('Froze',len(rows),'whole-triple nominations, seed',SEED)
