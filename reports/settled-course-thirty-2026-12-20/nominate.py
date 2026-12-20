from pathlib import Path
import hashlib
import json
import random

folder = Path(__file__).resolve().parent
pool = json.loads((folder/'pool.json').read_bytes())
assert pool['designSha256'] == hashlib.sha256((folder/'design-brief.md').read_bytes()).hexdigest()
seed = 2026122002
rng = random.Random(seed)
base = pool['pool']
base_weights = [pool['weights'][word] for word in base]
nominations = []
for number in range(1, 4501):
    words = []
    remaining, weights = base.copy(), base_weights.copy()
    for _ in range(3):
        index = rng.choices(range(len(remaining)), weights=weights)[0]
        words.append(remaining.pop(index))
        weights.pop(index)
    nominations.append([number, words])
assert all(not {'ramble','carve','racket','beacon','behave','jog','stoop','skim','yarn'}.intersection(words) for _, words in nominations)
result = {'seed': seed, 'designSha256': pool['designSha256'], 'bankSha256': pool['bankSha256'],
          'ordering': 'One gently weighted bank across the three roles, random sampling without replacement inside each triple.',
          'nominations': nominations}
with (folder/'nominations.json').open('x') as out:
    json.dump(result, out, separators=(',', ':'))
    out.write('\n')
print('Reproducible candidate order recorded, seed', seed)
