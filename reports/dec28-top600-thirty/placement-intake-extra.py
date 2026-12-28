"""Serialize explicit primary-assistant semantic groups, with no inferred missing labels."""
from pathlib import Path
import json,hashlib,collections
R=Path(__file__).resolve().parent
read=lambda f:json.loads((R/f).read_text());sha=lambda f:hashlib.sha256((R/f).read_bytes()).hexdigest()
packets={r['target']:set(r['words']) for r in read('placement-review-packets-extra.json')};records={};conflicts=[];extras=[]
for i,line in enumerate((R/'placement-judgments-extra.txt').read_text().splitlines(),1):
 t,rating,confidence,reason,ws=line.split('|');t=t.strip()
 for w in ws.split():
  if w not in packets[t]:extras.append({'line':i,'word':w,'target':t});continue
  k=json.dumps(['dogleg-five-buckets-pilot-v1',w,t],separators=(',',':'))
  v={'word':w,'target':t,'rating':rating,'confidence':confidence,'connection':reason,'reason':'','status':'assessed','holdReason':None,'source':{'file':'reports/dec28-top600-thirty/placement-judgments-extra.txt','sha256':sha('placement-judgments-extra.txt'),'line':i,'reviewer':'Primary assistant; explicit score-free semantic groups'}}
  if k in records:conflicts.append({'key':k,'earlier':records[k]['rating'],'resolved':rating,'decision':'Last explicit group is the intended judgment; no pre-existing cached review overwritten.'})
  records[k]=v
assert {(r['word'],r['target']) for r in records.values()}=={(w,t) for t,ws in packets.items() for w in ws}
assert not set(records)&set(read('placement-reused-records.json'))
for f,v in [('placement-new-assessments-extra.json',records),('placement-intake-resolution-extra.json',{'pairs':len(records),'complete':True,'counts':dict(collections.Counter(r['rating'] for r in records.values())),'draftConflicts':conflicts,'draftExtrasNotImported':extras,'packetsSha256':sha('placement-review-packets-extra.json')})]:
 p=R/f;assert not p.exists();p.write_text(json.dumps(v,indent=2)+'\n')
print(len(records),collections.Counter(r['rating'] for r in records.values()))
