from pathlib import Path
import json,sys,gzip
D=Path(__file__).parent
lo=int(sys.argv[1]);hi=int(sys.argv[2]);rows=[]
for p in sorted(D.glob('mechanical-*.json')):rows+=json.loads(p.read_text())
for r in sorted(rows,key=lambda r:r['candidate']):
 n=r['candidate']
 if not r['allowed'] or not lo<=n<=hi:continue
 p=D/f'receipts/{n}.json'
 a=json.loads(p.read_text() if p.exists() else json.loads(gzip.decompress((D/'nonselected-receipts.json.gz').read_bytes()))[p.name])['result']['opening'];out=[]
 for s in a['shots']:
  e=s.get('event') or {};v=e.get('destination',0)-e.get('leg_baseline',0);out.append(f"{s['word']}:{'F' if e.get('success') and e.get('forward') else 'B' if not e.get('forward') else 'MISS'}{v:+.3f}")
 print(n,'–'.join(r['words']),' '.join(out),'ARR='+','.join(s['word'] for s in r['arrivals']))
