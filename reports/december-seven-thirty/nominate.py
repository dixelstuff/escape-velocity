import json,random,hashlib,sys
from pathlib import Path
p=Path(__file__).parent
if '--verify' in sys.argv:
 pool=json.load(open(p/'pool.json'));r=random.Random(2026120730);rows=[]
 for i in range(1600):
  available=pool['pool'].copy();chosen=[]
  for _ in range(3):
   w=r.choices(available,weights=[pool['weights'][w] for w in available],k=1)[0];chosen.append(w);available.remove(w)
  rows.append({'candidate':i+1,'words':chosen})
 assert rows==json.load(open(p/'original-candidates.json'))['candidates']
 print('Frozen nomination reproduces exactly');raise SystemExit(0)
if (p/'original-candidates.json').exists():raise SystemExit('Frozen nomination already exists')
old=json.load(open('reports/december-six-thirty/pool.json'));ideas=json.load(open('/private/tmp/seven-ideas.json'));before=json.load(open(p/'before.json'))
extra={'switch':'light change button turn swap power','cross':'road bridge angry church sign walk','profit':'money business gain loss sale company','daily':'newspaper day routine work weekly news','world':'earth globe people country map travel','borrow':'lend money book loan library return','advance':'move forward progress payment army notice','wine':'grape glass bottle red drink cellar','consider':'think thought choice decision careful regard','shadow':'dark light shade sun follow shape','edit':'write change text film cut correct','beam':'light wood smile roof ray support','row':'boat line seat paddle argument column','uncle':'aunt family brother father nephew relative','interest':'bank money hobby rate curious attention'}
ideas.update({w:s.split() for w,s in extra.items()})
words=sorted(set(old['nominated']))
config=json.load(open('static/model/config.json'));supported=set(json.load(open('static/model/'+config['words_file'])))
blocked=set('yes yeah but actually indeed really however perhaps very also maybe someone use used uses using like same thing things'.split());recent=set(before['recentWords'])
pool=[w for w in words if w in supported and w in ideas and w not in blocked|recent]
# Small nomination preference, not a word-class ban or grammatical template.
soft=set('able actual basic common complete general main major minor normal overall part particular possible proper real regular right simple specific whole'.split())
weights={w:(.8 if w in soft else old.get('nominationWeights',{}).get(w,1)) for w in pool}
brief=Path('LEVEL_DESIGN.md').read_bytes();h=hashlib.sha256(brief).hexdigest()
(p/'design-brief.md').write_bytes(brief)
(p/'pool.json').write_text(json.dumps({'designSha256':h,'source':'Existing broad everyday nominated pool, uniformly available independent tee-idea bank; expanded back across its full original nomination vocabulary rather than slot tuning. Last 90 archived holes including public withdrawals excluded for freshness. Small .8 weighting on a few general-purpose words; existing mild polysemy weights retained. No word-class quota.','pool':pool,'weights':weights,'excludedRecent':sorted(recent)},indent=2))
(p/'tee-ideas.json').write_text(json.dumps({w:ideas[w] for w in pool},indent=2))
r=random.Random(2026120730);rows=[]
for i in range(1600):
 available=pool.copy();chosen=[]
 for _ in range(3):
  w=r.choices(available,weights=[weights[w] for w in available],k=1)[0];chosen.append(w);available.remove(w)
 rows.append({'candidate':i+1,'words':chosen})
(p/'original-candidates.json').write_text(json.dumps({'seed':2026120730,'designSha256':h,'algorithm':'Python Random.choices, unchanged weights, without replacement within triples; 1600 triples frozen before checking','candidates':rows},indent=2))
print('Pool',len(pool),'frozen nominations',len(rows),'brief',h)
