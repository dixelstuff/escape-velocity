from pathlib import Path
import json,hashlib,copy,shutil
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=W/'reports/authoring-connection-refresh-2026-12-27';P=W/'authoring/word-pool.json';read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
b=read(P);before=copy.deepcopy(b);shutil.copy2(P,R/'pool-before-owner-correction.json');shutil.copy2(R/'pool-decisions.json',R/'decisions-before-owner-correction.json');shutil.copy2(R/'verification.json',R/'verification-before-owner-correction.json')
removed=['jolt','puff','quill','tumble'];entries={
'estate':(['property','inheritance'],['land and property','estate car','inheritance and a deceased person’s estate']),
'duty':(['obligation','responsibility'],['responsibility or work','customs and taxation']),
'motion':(['movement','proposal'],['physical movement','a formal proposal','film or moving pictures']),
'compound':(['mixture','enclosure'],['a chemical compound','a bounded group of buildings','compounding or combining']),
'refuse':(['reject','rubbish','decline'],['declining or rejecting','rubbish and waste'])}
proof={r['word']:r for r in read(R/'word-review.json')['rows']}
for w in removed:
 assert w in b['pool'];b['pool'].remove(w);b['reserve']=sorted(set(b['reserve'])|{w});d=b['words'][w];prior=d['review'];d['status']='reserve';d['review']={'group':'owner-excluded','basis':'Owner explicitly rejected this refresh addition on27 December2026. Do not nominate in any endpoint position or reintroduce without explicit owner direction. Preserve the earlier notes and historical game definitions.','source':'reports/authoring-connection-refresh-2026-12-27/owner-correction.json','priorReview':prior}
for w,(synonyms,contexts) in entries.items():
 assert w not in b['words'];p=proof[w];b['words'][w]={'ideas':p['ideas'],'synonyms':synonyms,'status':'active','origin':'owner-selected-refresh-correction-2026-12-27','ordinaryContexts':contexts,'contextCaution':'Fixed word-only generic arrivals: '+', '.join(p['genericInside'])+'. Preserve this evidence for actual-hole checks; it is not a word-level rejection. Keep all six original ideas and failures.','review':{'source':'reports/authoring-connection-refresh-2026-12-27/owner-correction.json','basis':'Owner requested playtest admission after the earlier screen held this word back. Give these familiar meanings a fair trial; word-only generic geometry alone does not establish a bad hole. Existing mandatory hole checks still apply.'}}
b['pool']=sorted(b['pool']+list(entries));b['updated']='2026-12-27'
assert len(b['pool'])==1054 and len(b['reserve'])==239 and len(b['words'])==1296
assert all(b['words'][w]==v for w,v in before['words'].items() if w not in removed)
for k in ['sampling','reviewQueue','source','editorialBrief']:assert b[k]==before[k]
write(P,b)
correction={'applied':True,'ownerInstruction':'Jolt, puff, quill, tumble?? Come on mate. Remove those and add a few of those ones you rejected which need play before you can say that.','removed':removed,'added':list(entries),'admission':'Owner-selected trials, not owner-rated successful words. Judge actual holes through the existing brief and playtest feedback. Preserve the word-only results as cautions, not a categorical veto.','beforeSha256':sha(R/'pool-before-owner-correction.json'),'afterSha256':sha(P),'activeBefore':1053,'activeAfter':1054,'reserveAfter':239,'wordRecordsAfter':1296,'briefChanged':False,'gameplayVocabularyChanged':False,'holesChanged':False}
write(R/'owner-correction.json',correction)
d=read(R/'pool-decisions.json');d['initialRefreshSupersededBy']='reports/authoring-connection-refresh-2026-12-27/owner-correction.json';d['currentActive']=1054;d['currentReserve']=239;d['currentRefreshAdditions']=['organ','clutch',*entries];d['ownerRejectedRefreshAdditions']=removed;d['previouslyHeldBackNowAdmitted']=d.pop('notAdmitted');write(R/'pool-decisions.json',d)
print('Removed JOLT/PUFF/QUILL/TUMBLE; admitted ESTATE/DUTY/MOTION/COMPOUND/REFUSE for playtesting.1054 active,239 reserve.')
