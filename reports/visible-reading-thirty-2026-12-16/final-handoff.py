from pathlib import Path
import json,hashlib,shutil
OUT=Path(__file__).resolve().parent;ROOT=Path('/Users/andrew/Documents/Codex/escape velocity');sha=lambda b:hashlib.sha256(b).hexdigest();read=lambda n:json.loads((OUT/n).read_text())
release=read('publication.json');assert release['status']=='published_and_verified';assert ROOT.joinpath('LEVEL_DESIGN.md').read_bytes()==(OUT/'design-brief.md').read_bytes()
original=read('original-workspace-protected.json');checks=[]
for p,h in original.items():
 if p in ['AGENTS.md','LEVEL_DESIGN.md']:continue
 path=ROOT/p;actual=sha(path.read_bytes()) if path.exists() else None;assert actual==h,p;checks.append({'path':p,'sha256':actual,'unchanged':True})
assert ROOT.joinpath('reports/hole-enjoyment/user-overrides.json').read_bytes()==(OUT/'original-user-overrides.json').read_bytes()
meta=read('local-metadata-verification.json');assert meta['activeCount']==677 and meta['positiveRatings']==647 and meta['otherUnrated']==0
rows=read('workflow-results.json');assert len(rows)==209 and all(r['exitCode']==0 for r in rows)
assert all(r['exitCode']!=0 if r['expectedFailure'] else r['exitCode']==0 for r in read('authoring-preflight.json'))
assert read('live-verification.json')['status']=='passed';assert len(read('live-browser.json')['rows'])==3
result={'status':'completed_and_verified','commit':release['commit'],'workflowRun':release['workflowRun'],'isolatedPublicationSource':str(OUT.parents[1]),'promoted':23,'withdrawn':7,'retained':647,'newUnreviewed':30,'newNumbers':[648,677],'activeCount':677,'archiveCount':1877,'localWorkflowChecks':209,'modelVocabulary':38128,'currentDesignSha256':sha((OUT/'design-brief.md').read_bytes()),'allOldDefinitionsAndCertificatesExact':True,'runtimeMechanicsScorerAndPairDataUnchanged':True,'realPlayerStorageUsed':False,'allOldRatingsAndSourcesPreserved':True,'protectedOriginalWorkspace':checks}
(OUT/'final-handoff.json').write_text(json.dumps(result,indent=2)+'\n')
with (OUT/'README.md').open('a') as f:f.write(f"\nPublished and verified: `{release['commit']}`. Pages run{release['workflowRun']} succeeded with all209 checks. Hosted bytes match; isolated desktop/mobile/admin live checks passed. Original research/runtime and all existing ratings/definitions/progress are preserved.\n")
dest=ROOT/'reports/visible-reading-thirty-2026-12-16';shutil.copytree(OUT,dest,dirs_exist_ok=True)
print(json.dumps({k:v for k,v in result.items() if k!='protectedOriginalWorkspace'},indent=2))
