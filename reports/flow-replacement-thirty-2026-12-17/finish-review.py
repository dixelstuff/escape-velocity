from pathlib import Path
import collections,gzip,hashlib,json
D=Path(__file__).resolve().parent
read=lambda n:json.loads((D/n).read_text())
dump=lambda n,o:(D/n).write_text(json.dumps(o,indent=2)+'\n')
notes={int(n):reason for n,reason in (row.split('|',1) for row in (D/'editorial-notes.txt').read_text().splitlines())}
rows=sorted([r for p in D.glob('mechanical-*.json') for r in json.loads(p.read_text())],key=lambda r:r['candidate'])
assert len(rows)==1500 and [r['candidate'] for r in rows]==list(range(1,len(rows)+1))
end=max(notes);allowed=[r['candidate'] for r in rows if r['allowed'] and r['candidate']<=end]
assert set(allowed)==set(notes) and all(s.startswith(('Accept: ','Reject: ')) for s in notes.values())
accept=[n for n in allowed if notes[n].startswith('Accept: ')];assert len(accept)==30 and accept[-1]==end
for r in rows:
 r['editorialReason']=notes.get(r['candidate'],'Mechanical: '+'; '.join(r['reasons'])) if r['candidate']<=end else 'Beyond the first thirty editorial accepts; not selected.'
counts=collections.Counter(w for r in rows if r['candidate'] in accept for w in r['words']);pool=read('pool.json')
review={'brief':'Current on-disk LEVEL_DESIGN.md only; useful forward exploration, ordinary breadth and thought across contexts. Fixed probes and all safeguards retained. No route search, difficulty or score quota, tuning or order change.','accepted':accept,'reviewedThroughCandidate':end,'mechanicallyScreened':len(rows),'editoriallyReviewedPassing':len(allowed),'records':[r for r in rows if r['candidate']<=end],'freshness':{'repeats':{w:n for w,n in counts.items() if n>1},'distinctEndpoints':len(counts),'endpointUseCounts':{w:pool['endpointUses'][w] for w in counts}}}
dump('review.json',review);dump('editorial-decisions.json',notes)
# Preserve each complete eligible receipt byte-for-byte, compressing nonselections.
receipts={p.name:p.read_text() for p in sorted((D/'receipts').glob('*.json')) if int(p.stem) not in accept}
packed=gzip.compress(json.dumps(receipts,separators=(',',':')).encode(),mtime=0)
(D/'nonselected-receipts.json.gz').write_bytes(packed);assert json.loads(gzip.decompress(packed))==receipts
for n,s in receipts.items():assert (D/'receipts'/n).read_text()==s
for n in receipts:(D/'receipts'/n).unlink()
dump('receipt-archive.json',{'sha256':hashlib.sha256(packed).hexdigest(),'records':len(receipts),'encoding':'gzip JSON map of filename to complete original UTF-8 receipt','selectedIndividualReceipts':30})
print('Reviewed through',end,'accepted',len(accept),'distinct endpoints',len(counts),'repeats',review['freshness']['repeats'])
