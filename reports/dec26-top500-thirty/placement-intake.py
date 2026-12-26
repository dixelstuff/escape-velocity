"""Serialize the primary assistant's explicit word groups; never infer labels for missing words."""
from pathlib import Path
import json,hashlib,collections
R=Path(__file__).resolve().parent;read=lambda f:json.loads((R/f).read_text());sha=lambda f:hashlib.sha256((R/f).read_bytes()).hexdigest()
packets={t['target']:set(t['words']) for t in read('placement-review-packets.json')}
# Explicit draft conflicts: the last authored group is the intended judgment.
# Preserve the draft and conflict ledger; no existing cached review is overwritten.
extra={'hook':{},'net':{'off':('good','Familiar off-net communication or net coming off.'),'got':('poor','Generic getting a net needs an extra setting.')},'walk':{'saw':('fine','Seeing a walk is an ordinary event.'),'seven':('fine','A seven-mile or seven-minute walk is ordinary.'),'there':('fine','Walking there names a normal destination.')},'repeat':{'ahead':('fine','Repeating ahead of an event is intelligible practice.'),'can':('poor','Ability framing is generic.'),'instance':('fine','A repeated instance is intelligible.'),'possibility':('poor','Generic possibility framing.')},'company':{'come':('fine','Coming for company is familiar.'),'last':('fine','A last company or its duration is intelligible.'),'smith':('poor','A surname needs a named-company context.')},'order':{'august':('fine','An order issued in August has an ordinary date.'),'century':('good','Century-long orders or historical social orders are familiar.'),'either':('poor','An indefinite ordering choice is generic.'),'ever':('fine','Ordering ever again is intelligible.'),'except':('poor','A generic exception needs extra context.'),'hence':('very poor','Bare discourse connector without an ordinary relationship.'),'his':('very poor','Bare pronoun supplies no content relationship.'),'know':('poor','Knowing an order needs extra context.'),'likely':('poor','Generic likelihood framing.'),'much':('fine','An order quantity is ordinary.'),'neither':('poor','An indefinite negative choice needs context.'),'ones':('fine','Ordering particular ones is intelligible.'),'possibly':('poor','Generic possibility framing.'),'true':('fine','A true order or true ordering is intelligible.'),'while':('poor','Generic temporal connection.')},'course':{'bad':('good','A bad course or course choice is familiar.'),'decade':('fine','A course spanning a decade is intelligible.'),'fairly':('poor','Generic manner modifier.'),'instead':('poor','Generic contrast framing.'),'kinds':('fine','Different kinds of courses are familiar.'),'latter':('poor','Generic referential modifier.'),'possibility':('fine','A possible course of action is intelligible.'),'probably':('poor','Generic likelihood framing.'),'similar':('fine','Similar courses are familiar.'),'sure':('fine','Being sure of a course is intelligible.'),'therefore':('poor','Generic discourse framing.'),'think':('fine','Thinking through a course of action is familiar.'),'though':('poor','Generic concessive framing.')}}
records={};conflicts=[]
for line in (R/'placement-judgments.txt').read_text().splitlines():
 t,rating,confidence,reason,words=line.split('|')
 for word in words.split():
  if word not in packets[t]:continue # Explicit draft extras are logged below, not imported.
  key=json.dumps(['dogleg-five-buckets-pilot-v1',word,t],separators=(',',':'))
  value={'word':word,'target':t,'rating':rating,'confidence':confidence,'connection':reason,'reason':'','status':'assessed','holdReason':None,'source':{'file':'reports/dec26-top500-thirty/placement-judgments.txt','sha256':sha('placement-judgments.txt'),'reviewer':'Primary assistant; score-free exact word/target judgments; grouped serialization only'}}
  if key in records:conflicts.append({'key':key,'earlier':records[key]['rating'],'resolved':rating,'decision':'Last explicitly authored group is intended; no cached assessment overwritten.'})
  records[key]=value
for t,values in extra.items():
 for word,(rating,reason) in values.items():
  assert word in packets[t];key=json.dumps(['dogleg-five-buckets-pilot-v1',word,t],separators=(',',':'));assert key not in records
  records[key]={'word':word,'target':t,'rating':rating,'confidence':'high' if rating=='very poor' else 'medium','connection':reason,'reason':'Explicit draft intake correction.','status':'assessed','holdReason':None,'source':{'file':'reports/dec26-top500-thirty/placement-intake.py','sha256':sha('placement-intake.py'),'reviewer':'Primary assistant; explicit semantic correction, no inferred labels'}}
assert {(v['word'],v['target']) for v in records.values()}=={(w,t) for t,words in packets.items() for w in words}
prior=read('placement-reused-records.json');assert not set(prior)&set(records)
counts=collections.Counter(v['rating'] for v in records.values())
for f,v in [('placement-new-assessments.json',records),('placement-intake-resolution.json',{'draftConflictsResolved':conflicts,'explicitAdditions':extra,'counts':dict(counts),'complete':True,'pairs':len(records),'packetsSha256':sha('placement-review-packets.json')})]:
 p=R/f;assert not p.exists();p.write_text(json.dumps(v,indent=2)+'\n')
print(len(records),dict(counts))
