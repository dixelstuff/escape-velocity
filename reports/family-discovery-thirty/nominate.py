"""Reproduce weighted random nomination; no route or slot tuning."""
import json,random,sys
from pathlib import Path
folder=Path(__file__).resolve().parent
pool=json.loads((folder/'pool.json').read_text())
seed=2026120430
rng=random.Random(seed)
rows=[]
for i in range(800):
    available=pool['pool'].copy()
    chosen=[]
    for slot in range(3):
        word=rng.choices(available,weights=[pool['nominationWeights'].get(w,1) for w in available],k=1)[0]
        chosen.append(word)
        available.remove(word)
    rows.append({'candidate':i+1,'words':chosen})
result={'seed':seed,'algorithm':'Python random.Random(seed).choices, weights 1.4 or 1, removing the selected word within each triple; 800 triples recorded before checks','designSha256':pool['designSha256'],'candidates':rows}
path=folder/'original-candidates.json'
if '--verify' in sys.argv:
    assert result==json.loads(path.read_text())
    print('Recorded weighted random nominations reproduce exactly.')
elif path.exists() and '--extend' not in sys.argv:
    raise SystemExit('Refusing to overwrite recorded nominations')
elif path.exists():
    assert result==json.loads(path.read_text())
else:
    path.write_text(json.dumps(result,indent=2)+'\n')

# Continue the same unconditioned random stream when the first recorded pool is exhausted.
if '--extend' in sys.argv or ('--verify' in sys.argv and (folder/'additional-candidates.json').exists()):
    extra=[]
    for i in range(800,1200):
        available=pool['pool'].copy();chosen=[]
        for slot in range(3):
            word=rng.choices(available,weights=[pool['nominationWeights'].get(w,1) for w in available],k=1)[0]
            chosen.append(word);available.remove(word)
        extra.append({'candidate':i+1,'words':chosen})
    extension={'seed':seed,'algorithm':'Unchanged RNG continuation after original 800; 400 further triples frozen before checks','designSha256':pool['designSha256'],'candidates':extra}
    target=folder/'additional-candidates.json'
    if '--verify' in sys.argv:
        assert extension==json.loads(target.read_text());print('Recorded random continuation reproduces exactly.')
    elif not target.exists():
        target.write_text(json.dumps(extension,indent=2)+'\n')
    else:raise SystemExit('Refusing to overwrite recorded continuation')
