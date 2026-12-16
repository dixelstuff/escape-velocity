from pathlib import Path
import hashlib,json,random,sys
OUT=Path(__file__).resolve().parent;ROOT=OUT.parents[1];SEED=202612160030

def generate(pool):
 rng=random.Random(SEED); rows=[]
 for i in range(2000):
  available=pool['pool'].copy();words=[]
  for _ in range(3):
   w=rng.choices(available,weights=[pool['weights'][w] for w in available],k=1)[0];words.append(w);available.remove(w)
  rows.append({'candidate':i+1,'words':words})
 return rows
if '--verify' in sys.argv:
 pool=json.loads((OUT/'pool.json').read_text());frozen=json.loads((OUT/'original-candidates.json').read_text());assert frozen['candidates']==generate(pool);assert frozen['seed']==SEED
 assert hashlib.sha256((OUT/'design-brief.md').read_bytes()).hexdigest()==pool['designSha256']==frozen['designSha256'];print('2000 nominations reproduce exactly.');raise SystemExit
assert not (OUT/'original-candidates.json').exists()
assert all(r.get('expectedFailure') and r['exitCode']!=0 or not r.get('expectedFailure') and r['exitCode']==0 for r in json.loads((OUT/'authoring-preflight.json').read_text()))
before=json.loads((OUT/'before.json').read_text());bank=json.loads((OUT/'fixed-word-associations.json').read_text());words=sorted(bank)
counts=before['archiveEndpointCounts'];recent=before['recentEndpointCounts'];identities=json.loads((OUT/'word-identities.json').read_text());weights={w:1/(1+.10*counts.get(identities[w],0)+.30*recent.get(identities[w],0)) for w in words}
brief=(ROOT/'LEVEL_DESIGN.md').read_bytes();assert brief==(OUT/'design-brief.md').read_bytes();sha=hashlib.sha256(brief).hexdigest()
pool={'designSha256':sha,'source':'Broad familiar core refreshed witha newly collected broad set of familiar everyday records. Six tee ideas and up to three ordinary synonyms fixed at word level before triples. Only current LEVEL_DESIGN.md supplies editorial instructions.','pool':words,'weights':weights,'weightRule':'1/(1+0.10*wholeArchiveEndpointUses+0.30*last90ArchiveHoleEndpointUses). Preference for suitable less-used familiar words; no unused-word quota or reuse limit. Opening quality governs editorial acceptance.','endpointUses':{w:{'wholeArchive':counts.get(identities[w],0),'recent90Holes':recent.get(identities[w],0)} for w in words}}
(OUT/'pool.json').write_text(json.dumps(pool,indent=2)+'\n');(OUT/'original-candidates.json').write_text(json.dumps({'seed':SEED,'designSha256':sha,'algorithm':'Python Random.choices with frozen usage weights, without replacement inside each triple; all three slots share the same pool. Original order fixed before checks.','candidates':generate(pool)},indent=2)+'\n')
print('Frozen',len(words),'words,2000 triples, seed',SEED)
