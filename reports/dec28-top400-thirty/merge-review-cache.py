from pathlib import Path
import json,sys,hashlib
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=Path(__file__).resolve().parent;sys.path.insert(0,str(W/'reports/dogleg-review-cache-2026-12-25'));from review_cache import ReviewCache
old=W/'reports/dec28-top600-thirty/assessment-cache.json';cache=ReviewCache.load(old);new=json.loads((R/'placement-new-assessments.json').read_text());n=len(cache.records)
for r in json.loads((R/'placement-recognized-resolutions.json').read_text())['resolutions']:
 k=next(k for k,v in new.items() if v['word']==r['word'] and v['target']==r['target']);new[k]={**new[k],**r,'source':{'file':'reports/dec28-top400-thirty/placement-recognized-resolutions.json','reviewer':'Primary assistant, explicit ordinary-expression correction'}}
for record in new.values():cache.add(record)
assert len(cache.records)==n+724
cache.write(R/'assessment-cache.json',{'baseline':'d6eb74ece385770126bd6eecaabcc4cf5b957654','priorCacheSha256':hashlib.sha256(old.read_bytes()).hexdigest(),'frozenPacket':'placement-review-packets.json','explicitCorrectedJudgments':'placement-judgments.txt','correction':'semantic-correction.json','recognisedResolutions':'placement-recognized-resolutions.json','reviews':724,'reviewer':'Primary assistant, explicit score-free semantic judgments; no selector retraining','flagBankUnchanged':True})
(R/'semantic-progress.json').write_text(json.dumps({'priorRecords':n,'newRecords':724,'totalRecords':len(cache.records),'assessmentCacheSha256':hashlib.sha256((R/'assessment-cache.json').read_bytes()).hexdigest(),'newCompletedPools':[{'target':t['target'],'eligibleSha256':t['eligibleSha256']} for t in json.loads((R/'placement-native.json').read_text())['targets'] if not t['matched']],'newLists':30,'nonemptyLists':17,'canonicalEntries':434},indent=2)+'\n')
print(n,len(cache.records))
