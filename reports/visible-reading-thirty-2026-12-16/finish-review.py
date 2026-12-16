from pathlib import Path
import json,collections
D=Path(__file__).resolve().parent;notes={int(n):text for n,text in (s.split('|',1) for s in (D/'editorial-notes.txt').read_text().splitlines())};rows=[]
for n in [1,301,601]:rows+=json.loads((D/f'mechanical-{n}.json').read_text())
rows.sort(key=lambda r:r['candidate']);assert len(rows)==900
allowed=[r['candidate'] for r in rows if r['allowed'] and r['candidate']<=600];assert set(allowed)==set(notes),(set(allowed)-set(notes),set(notes)-set(allowed))
accepted=[n for n in allowed if notes[n].startswith('Accept:')];assert len(accepted)==30,(len(accepted),accepted)
for r in rows:r['editorialReason']=notes.get(r['candidate'],'Not editorially eligible: '+', '.join(r['reasons'])) if r['candidate']<=600 else 'Beyond the first30 editorial keeps; not selected. Mechanical evidence retained.'
(D/'all-mechanical.json').write_text(json.dumps(rows,indent=2)+'\n');(D/'editorial-decisions.json').write_text(json.dumps(notes,indent=2)+'\n');counts=collections.Counter(w for r in rows if r['candidate'] in accepted for w in r['words']);before=json.loads((D/'before.json').read_text());ids=json.loads((D/'word-identities.json').read_text())
report={'brief':'Only current LEVEL_DESIGN.md. Ordinary reading most strongly suggested by visible tee/dogleg gets greatest weight; numerical passing and speculative alternatives do not waive editorial rejection. Fixed independent tee ideas/synonyms; no added probing, route/scoring search, quota or slot tuning.','accepted':accepted,'reviewedThroughCandidate':600,'mechanicallyScreened':900,'editoriallyReviewedPassing':len(allowed),'records':[r for r in rows if r['candidate']<=600],'freshness':{'repeats':{w:n for w,n in counts.items() if n>1},'distinctEndpoints':len(counts),'endpointUseCounts':{w:{'wholeArchive':before['archiveEndpointCounts'].get(ids[w],0),'recent90Holes':before['recentEndpointCounts'].get(ids[w],0)} for w in counts},'note':'Counts guide gentle freshness; no fixed reuse limit or novelty quota. Natural opening quality takes priority.'}}
(D/'review.json').write_text(json.dumps(report,indent=2)+'\n');print('Accepted',accepted,'distinct',len(counts),'repeats',report['freshness']['repeats'])
