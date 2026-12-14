from pathlib import Path
import json,collections,hashlib
D=Path(__file__).parent
notes={int(n):text for n,text in (s.split('|',1) for s in (D/'editorial-notes.txt').read_text().splitlines())};rows=[]
for n in [1,301,601]:rows+=json.loads((D/f'mechanical-{n}.json').read_text())
rows.sort(key=lambda r:r['candidate']);assert len(rows)==900
allowed=[r['candidate'] for r in rows if r['allowed'] and r['candidate']<=457];assert set(allowed)==set(notes),(set(allowed)-set(notes),set(notes)-set(allowed))
accepted=[n for n in allowed if notes[n].startswith('Accept:')];print('ACCEPTED',len(accepted),accepted);assert len(accepted)==30
for r in rows:
 if r['candidate']<=457:r['editorialReason']=notes.get(r['candidate'],'Not editorially eligible: '+', '.join(r['reasons']))
 else:r['editorialReason']='Not selected/reviewed: beyond the first30 editorial keeps in original nomination order.'
(D/'all-mechanical.json').write_text(json.dumps(rows,indent=2)+'\n');(D/'editorial-decisions.json').write_text(json.dumps(notes,indent=2)+'\n')
counts=collections.Counter(w for r in rows if r['candidate'] in accepted for w in r['words']);before=json.loads((D/'before.json').read_text());ids=json.loads((D/'word-identities.json').read_text())
report={'brief':'Only current LEVEL_DESIGN.md; unchanged editorial wording and current released version labels. Six ideas/synonyms fixed independently at word level; no added probe sweep, route or score search, quota, slot tuning or planned solution.','accepted':accepted,'reviewedThroughCandidate':457,'mechanicallyScreened':900,'editoriallyReviewedPassing':len(allowed),'records':[r for r in rows if r['candidate']<=457],'freshness':{'repeats':{w:n for w,n in counts.items() if n>1},'distinctEndpoints':len(counts),'endpointUseCounts':{w:{'wholeArchive':before['archiveEndpointCounts'].get(ids[w],0),'recent90Holes':before['recentEndpointCounts'].get(ids[w],0)} for w in counts},'note':'Usage counts inform gentle freshness; no fixed novelty quota/reuse limit. Opening quality takes priority.'}}
(D/'review.json').write_text(json.dumps(report,indent=2)+'\n');print('Distinct',len(counts),'repeats',report['freshness']['repeats'])
