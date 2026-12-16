from pathlib import Path
import collections,gzip,hashlib,json

D=Path(__file__).resolve().parent
read=lambda f:json.loads((D/f).read_text())
dump=lambda f,data:(D/f).write_text(json.dumps(data,indent=2)+'\n')
notes={int(n):s for n,s in (row.split('|',1) for row in (D/'editorial-notes.txt').read_text().splitlines())}
rows=sorted([r for p in D.glob('mechanical-*.json') for r in json.loads(p.read_text())],key=lambda r:r['candidate'])
assert len(rows)==6000 and [r['candidate'] for r in rows]==list(range(1,6001))
end=max(notes);eligible=[r for r in rows if r['allowed'] and r['candidate']<=end];assert set(notes)=={r['candidate'] for r in eligible}
assert all(s.startswith(('Accept: ','Reject: ')) for s in notes.values())
chosen=[n for n,s in sorted(notes.items()) if s.startswith('Accept: ')];assert len(chosen)==30 and chosen[-1]==end
records=[{**{k:r[k] for k in ('candidate','words','allowed','reasons')},'editorialReason':notes.get(r['candidate'],'Mechanical: '+'; '.join(r['reasons']))} for r in rows[:end]]
counts=collections.Counter(w for r in rows if r['candidate'] in chosen for w in r['words'])
uses=read('pool.json')['endpointUses']
dump('review.json', {'brief':'Current LEVEL_DESIGN.md and shared bank. Recorded seed and original order. Contextual opening breadth and credible onward direction; no extra probes, planned routes, or candidate tuning.', 'accepted':chosen,'mechanicallyScreened':len(rows),'reviewedThroughCandidate':end,'editoriallyReviewedPassing':len(eligible),'records':records,'freshness':{'distinctEndpoints':len(counts),'repeats':{w:n for w,n in counts.items() if n>1},'endpointUseCounts':{w:uses[w] for w in counts}}})
paths=sorted(p for p in (D/'receipts').glob('*.json') if int(p.stem) not in chosen)
archive=D/'nonselected-receipts.jsonl.gz'
with gzip.open(archive,'wt',encoding='utf-8',compresslevel=5) as f:
    for p in paths:
        f.write(json.dumps([p.name,p.read_text()],ensure_ascii=False)+'\n')
with gzip.open(archive,'rt',encoding='utf-8') as f:
    for p in paths:
        assert json.loads(next(f))==[p.name,p.read_text()]
    assert next(f,None) is None
for p in paths:p.unlink()
dump('receipt-archive.json',{'sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'records':len(paths),'encoding':'gzip JSON Lines, each line [filename, complete original UTF-8 receipt]','selectedIndividualReceipts':30})
print('Reviewed',len(eligible),'mechanical passes through',end,'and retained',len(chosen),'with',len(counts),'distinct endpoints.')
