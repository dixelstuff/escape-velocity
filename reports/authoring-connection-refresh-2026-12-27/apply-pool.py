from pathlib import Path
import json,hashlib,copy
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=W/'reports/authoring-connection-refresh-2026-12-27';P=W/'authoring/word-pool.json';read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
before=read(R/'pool-before.json');bank=read(P);assert bank==before
proofs={}
for name in ['word-review.json','extra-word-review.json']:
 for row in read(R/name)['rows']:proofs[row['word']]=(name,row)
entries={
'organ':{'synonyms':['instrument'],'ordinaryContexts':['body organs','musical keyboard instrument'],'caution':'BODY/MUSIC/PIANO/HEART/CHURCH are inside; NEWSPAPER is outside. Do not rely on the publication sense.','basis':'Everyday anatomical and musical links have useful places to aim.'},
'clutch':{'synonyms':['grip','grasp'],'ordinaryContexts':['a group of eggs','a small bag','a vehicle pedal or mechanism','gripping something'],'caution':'EGG/BAG/PEDAL are inside; GRIP/CAR/HOLD are outside. Do not assume the gripping sense provides a dogleg landing.','basis':'Three familiar concrete contexts are usable; the failed gripping guesses remain a contextual caution.'},
'tumble':{'synonyms':['fall','roll'],'ordinaryContexts':['falling','a tumble dryer','falling prices'],'caution':'FALL/DRYER/PRICES are inside; ROLL/HAIR/PLAY are outside.','basis':'Physical movement, laundry and economic movement offer familiar approaches.'},
'jolt':{'synonyms':['shock','jerk'],'ordinaryContexts':['a sudden physical movement','a surprise or shock','waking suddenly'],'caution':'SHOCK/BUMP/SUDDEN/SHAKE/WAKE are inside; COFFEE is outside.','basis':'Common physical and figurative shocks provide usable, understandable connections.'},
'puff':{'synonyms':['blow','breath'],'ordinaryContexts':['a small emission of smoke','puff pastry','a breath or blow'],'caution':'SMOKE/PASTRY/BREATH are inside; AIR/BOAST/CLOUD are outside.','basis':'Smoke, food and breath supply distinct familiar contexts without inventing a setting.'},
'quill':{'synonyms':['feather','pen'],'ordinaryContexts':['a writing pen','a feather','a porcupine quill'],'caution':'FEATHER/PEN/PORCUPINE are inside and INK near; SPINE/BIRD are outside.','basis':'Writing and two familiar natural objects give clear ordinary associations.'}}
for word,d in entries.items():
 name,e=proofs[word];assert word not in bank['words'];assert e['allowed'] and not e['genericInside'];assert len(e['ideas'])==6
 bank['words'][word]={'ideas':e['ideas'],'synonyms':d['synonyms'],'status':'active','origin':'connection-quality-refresh-2026-12-27','ordinaryContexts':d['ordinaryContexts'],'contextCaution':d['caution'],'review':{'source':'reports/authoring-connection-refresh-2026-12-27/'+name,'basis':d['basis']+' A targeted word trial under the owner-authorised refresh; complete hole approval is separate. Six prior independent ideas are reused without replacement.'}}
bank['pool']=sorted(bank['pool']+list(entries));bank['updated']='2026-12-27'
feedback=read(R/'feedback-snapshot.json');by={h['id']:h for h in feedback['holes']};trial={
'lodge':{'id':'daily-2033-02-02','number':948,'basis':'Owner rated HOME/LOAN/AGREEMENT4. Preserve this positive housing/financial use.'},
'warrant':{'id':'daily-2033-01-23','number':938,'basis':'Owner rated LINES/WORDS/STATEMENT4. Preserve the positive written/legal route.'},
'principal':{'id':'daily-2033-01-27','number':942,'basis':'GLOVE/PRINCIPAL/TOAST earned1. The played BASEBALL/SCHOOL/KITCHEN route did not provide a convincing opening. This rejects that combination, not every PRINCIPAL use; retain the existing school/head and finance cautions.'}}
for w,t in trial.items():
 h=by[t['id']];assert h['enjoyment']==(1 if w=='principal' else 4)
 bank['words'][w]['playtestReview']={'source':'reports/dec27-play-assessment/assessment.json','holeId':h['id'],'reviewNumber':t['number'],'enjoyment':h['enjoyment'],'basis':t['basis'],'weighting':'Use existing whole-archive and owner-feedback factors; no additional manual multiplier.'}
assert len(bank['pool'])==1053 and len(bank['words'])==1291;assert bank['reserve']==before['reserve'];assert bank['sampling']==before['sampling'];assert bank['reviewQueue']==before['reviewQueue']
assert all(bank['words'][w]==d for w,d in before['words'].items() if w not in trial)
for w in ['chord','crook','fleet','pluck','elbow','ramble']:assert w not in bank['pool'];assert bank['words'][w]==before['words'][w]
for w in ['prime','yield','tend']:assert bank['words'][w]['nominationMultiplier']==.25
write(P,bank)
write(R/'pool-decisions.json',{'applied':True,'authorization':'Okay. Let’s refresh word pool and update the design MD.','added':list(entries),'wordJudgments':entries,'trialFeedbackRecorded':trial,'notAdmitted':{w:{'reason':'The fixed targeted screen exposes size or generic bridges the owner asked to avoid. No replacement ideas or tuned settings were used.','genericInside':proofs[w][1]['genericInside']} for w in ['estate','duty','motion','compound','refuse']},'activeBefore':1047,'activeAfter':1053,'reserveUnchanged':235,'wordRecordsBefore':1285,'wordRecordsAfter':1291,'beforeSha256':sha(R/'pool-before.json'),'afterSha256':sha(P),'manualMultipliersAndSamplingPreserved':True,'ownerExclusionsPreserved':True,'newHoles':0,'appRelease':False})
print('Applied six targeted word trials;1053 active words. Kept all prior exclusions, sampling and manual multipliers; recorded three existing trial outcomes.')
