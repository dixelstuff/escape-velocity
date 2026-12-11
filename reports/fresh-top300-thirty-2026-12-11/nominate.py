from pathlib import Path
import hashlib, json, random, sys
OUT=Path(__file__).resolve().parent
ROOT=OUT.parents[1]
SEED=202612113003
def generate(pool):
    rng=random.Random(SEED);rows=[]
    for i in range(1600):
        available=pool['pool'].copy();words=[]
        for _ in range(3):
            word=rng.choices(available,weights=[pool['weights'][w] for w in available],k=1)[0]
            words.append(word);available.remove(word)
        rows.append({'candidate':i+1,'words':words})
    return rows
if '--verify' in sys.argv:
    pool=json.loads((OUT/'pool.json').read_text());original=json.loads((OUT/'original-candidates.json').read_text())
    assert generate(pool)==original['candidates'];assert original['seed']==SEED
    assert hashlib.sha256((OUT/'design-brief.md').read_bytes()).hexdigest()==pool['designSha256']==original['designSha256']
    print('All1600 nominations reproduce exactly.');raise SystemExit
assert not (OUT/'original-candidates.json').exists(),'Frozen nominations must not be overwritten.'
assert all(r.get('expectedFailure') and r['exitCode']!=0 or not r.get('expectedFailure') and r['exitCode']==0 for r in json.loads((OUT/'authoring-preflight.json').read_text()))
before=json.loads((OUT/'before.json').read_text());excluded={r['word'] for r in json.loads((OUT/'pool-input-exclusions.json').read_text())}
bank={}
for line in (OUT/'independent-word-bank.txt').read_text().splitlines():
    if not line or line.startswith('#'):continue
    word,ideas,synonyms=line.split('|');assert word not in bank
    if word not in excluded:bank[word]={'ideas':ideas.split(),'synonyms':synonyms.split()}
words=sorted(bank);all_counts=before['archiveEndpointCounts'];recent=before['recentEndpointCounts']
# Soft nomination preference only; no reuse cap, required novelty fraction or
# different word roles. All words can occupy any of the three slots.
weights={w:1/(1+.28*all_counts.get(w,0)+.65*recent.get(w,0)) for w in words}
brief=(ROOT/'LEVEL_DESIGN.md').read_bytes();assert brief==(OUT/'design-brief.md').read_bytes();sha=hashlib.sha256(brief).hexdigest()
previous=json.loads((ROOT/'reports/december-eleven-thirty/pool.json').read_text())['pool']
pool={'designSha256':sha,'source':'New independent555-word familiar everyday bank, with six tee associations and up to three first-thought synonyms per word fixed before triples. Four unsupported endpoints excluded under unchanged input policy. The current LEVEL_DESIGN.md alone supplies editorial instructions.',
      'pool':words,'weights':weights,'weightRule':'1/(1+0.28*wholeArchiveEndpointUses+0.65*last90ArchiveHoleEndpointUses), softly favouring familiar words used less often; counts combine all three slots and include withdrawn definitions.',
      'endpointUses':{w:{'wholeArchive':all_counts.get(w,0),'recent90Holes':recent.get(w,0)} for w in words},
      'summary':{'supportedWords':len(words),'notInPreviousNominationPool':sum(w not in previous for w in words),'neverUsedAsArchiveEndpoint':sum(not all_counts.get(w,0) for w in words),'usedInRecent90Holes':sum(bool(recent.get(w,0)) for w in words)}}
(OUT/'pool.json').write_text(json.dumps(pool,indent=2)+'\n');(OUT/'fixed-word-associations.json').write_text(json.dumps(bank,indent=2)+'\n')
(OUT/'original-candidates.json').write_text(json.dumps({'seed':SEED,'designSha256':sha,'algorithm':'Python Random.choices with frozen usage weights; without replacement within each triple;1600 nominations frozen before checking. All slots share the same broad vocabulary and weights.','candidates':generate(pool)},indent=2)+'\n')
print(json.dumps(pool['summary'],indent=2))
