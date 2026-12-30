from pathlib import Path
import json,sys,hashlib
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=Path(__file__).resolve().parent;sys.path.insert(0,str(W/'reports/dogleg-review-cache-2026-12-25'));from review_cache import ReviewCache
old=W/'reports/dec28-top400-thirty/assessment-cache.json';assert hashlib.sha256(old.read_bytes()).hexdigest()=='c288aa9ebe9755f7b343ee30b56a135339d4f066e7dd338c0f28e7545a03419f';cache=ReviewCache.load(old);new=json.loads((R/'placement-effective-assessments.json').read_text());n=len(cache.records)
for record in new.values():cache.add(record)
assert len(cache.records)==n+len(new)
cache.write(R/'assessment-cache.json',{'baseline':'455365dcff992bc3fa499beb36ab66083fe50c63','priorCacheSha256':hashlib.sha256(old.read_bytes()).hexdigest(),'frozenPacket':'placement-review-packets.json','explicitJudgments':'placement-judgments.txt','explicitCorrections':'placement-semantic-corrections.json','draftAdjudications':'placement-draft-adjudications.json','reviews':len(new),'reviewer':'Primary assistant, explicit score-free semantic judgments; no selector retraining','flagBankUnchanged':True})
print(n,len(cache.records))
