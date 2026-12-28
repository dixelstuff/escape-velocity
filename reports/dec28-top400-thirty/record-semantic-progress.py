"""Prepare/apply the additive completed-pool registry after live verification."""
from pathlib import Path
import json,hashlib,sys,copy
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=Path(__file__).resolve().parent;registry=W/'reports/dogleg-shortcut-progress-2026-12-25/ACTIVE.json';read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest();old=read(registry);before=sha(registry);native=read(R/'placement-native.json');assert before==native['registrySha256'],'A concurrent progress update requires reconciliation before applying this registry.'
assert old['assessmentCacheSha256']=='0c6e04116f46d6745fff023b9a626d18b06509fc73373a1c0264b9c2ce8b9500'
cache=read(R/'assessment-cache.json');records=cache['records'];pack=read(R/'placement-package-final.json');selected={p['nomination'] for p in pack['items']};new=copy.deepcopy(old)
for t in native['targets']:
 if t['matched']:continue
 assert t['nomination'] in selected
 known=[r for r in records.values() if r['target']==t['target'] and r['word'] in t['eligibleWords']]
 new['shortcutReviewedTargets'][t['target']]={'coverage':'shortcut-pass-complete-not-fully-reviewed','eligibleSha256':t['eligibleSha256'],'reviewBudgetPercent':15,'reviewedPairs':len(known),'unknownKeptNormally':len(t['eligibleWords'])-len(known),'modelSha256':old['frozenModelSha256'],'source':'../dec28-top400-thirty/semantic-progress.json','selectionUnit':'top400-20261228','permanentHoleIds':[p['id'] for p in pack['items'] if p['dogleg']==t['target']]}
new.update(currentBaseline=read(R/'STATUS.json').get('publicationCommit','4dfb4cc3de45c3139bb8435d4c67c420b9e73296'),activeAssessmentCache='../dec28-top400-thirty/assessment-cache.json',assessmentCacheSha256=sha(R/'assessment-cache.json'));new['batchHistory'].append('../dec28-top400-thirty/semantic-progress.json');new['targetNamesWithCompletedPoolsEver']=len(set(new['fullReviewedTargets'])|set(new['shortcutReviewedTargets']))
(R/'semantic-registry-before.json').write_text(json.dumps(old,indent=2)+'\n');(R/'semantic-registry-after.json').write_text(json.dumps(new,indent=2)+'\n')
if '--apply' in sys.argv:
 assert read(R/'STATUS.json')['published'];assert read(R/'deployment/live-assets.json')['passed'];assert len(read(R.parent/'nr05-app-release-2026-12-28/live-browser.json')['rows'])==4
 dest=W/'reports/dec28-top400-thirty';dest.mkdir(exist_ok=True)
 import shutil
 shutil.copy2(R/'assessment-cache.json',dest/'assessment-cache.json')
 registry.write_text(json.dumps(new,indent=2)+'\n')
print(json.dumps({'applied':'--apply' in sys.argv,'beforeSha256':before,'afterSha256':sha(R/'semantic-registry-after.json'),'records':len(records),'completedTargetNames':new['targetNamesWithCompletedPoolsEver']}))
