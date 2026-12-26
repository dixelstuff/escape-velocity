from pathlib import Path
import json,hashlib,shutil
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=W/'reports/word-pool-refresh-proposal-2026-12-26';P=W/'authoring/word-pool.json';read=lambda p:json.loads(p.read_text());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def write(p,x):p.write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
before=read(P);original=read(R/'proposal-original.json');assert sha(P)==original['sourcePoolSha256'];snapshot=R/'pool-before-approved-additions.json';assert not snapshot.exists();shutil.copy2(P,snapshot)
records={};sources={}
for n in [1,2,3,4]:
 f='word-only-results.json' if n==1 else f'word-only-results-{n}.json'
 for row in read(R/f)['rows']:
  if row['word'] not in records:records[row['word']]=row;sources[row['word']]=f
checks={};check_sources={}
for f in ['generic-link-screen.json','generic-link-screen-3.json','generic-link-screen-4.json']:
 for row in read(R/f)['rows']:
  if row['word'] not in checks:checks[row['word']]=row;check_sources[row['word']]=f
entries={
'instrument':(['tool','device'],['tool or device','music','measurement']),
'lodge':(['cabin','file'],['building or cabin','lodging a complaint','beaver dwelling']),
'patent':(['invention','obvious'],['intellectual-property right','patent leather','clear or obvious']),
'resort':(['hotel','recourse'],['holiday destination','last available option','turning to an option']),
'warrant':(['justify','permit'],['legal permission or document','grounds that justify an action']),
'deed':(['act','document'],['action','property document']),
'custody':(['care','detention'],['care of a child','imprisonment or detention']),
'convention':(['conference','custom'],['meeting or conference','established custom or agreement']),
'principal':(['head','main'],['school head','main or leading']),
'render':(['provide','translate','make'],['providing or making','translation','surface/material readings need contextual care']),
'execute':(['perform','kill'],['carrying out an action or order','putting to death']),
'escort':(['accompany','guard'],['accompanying or protecting a person','ship or vehicle escort']),
'administer':(['manage','give','conduct'],['management','medicine','administering an oath'])}
limitations={
'convention':'MEETING/CONFERENCE/AGREEMENT are inside in the fixed review; CUSTOM/RULE/TRADITION are outside. Do not assume all listed dictionary readings work in the model.',
'principal':'SCHOOL/HEAD/TEACHER/MAIN are inside; MONEY is near and LOAN outside. Do not rely on the finance reading without actual contextual evidence.',
'render':'PROVIDE/TRANSLATE/MAKE are inside; PLASTER/DRAW/FAT are outside. Preserve the failed ideas; no replacement probes were used.',
'execute':'PERFORM/KILL/ORDER are inside; RUN/COMPUTER/PRISON are outside. Do not assume software execution gives an easy model direction.',
'administer':'MANAGE/OATH are inside and MEDICINE near; DOCTOR/EXAM/GOVERNMENT are outside. This is an owner-approved word trial, with actual-hole checks still mandatory.'}
packet={'status':'owner-approved-for-authoring-word-trials','ownerLatestInstruction':'Yes, those ones seem quite good and worth testing.','latestEight':['deed','custody','convention','principal','render','execute','escort','administer'],'earlierLikes':['instrument','lodge','patent','resort','warrant'],'lodgeInterpretation':'Owner typed “Lind he”; LODGE interpretation was stated in both commentary and final, with no correction.','bankBeforeSha256':sha(P),'model':read(R/'word-only-results.json')['model'],'words':{},'scope':'Nomination pool additions only. All original fixed ideas and failures retained. Actual holes still require the complete current brief/checks; no new holes or app release.'}
b=read(P)
for word,(synonyms,contexts) in entries.items():
 assert word not in b['words'];e=records[word];assert e['allowed'] and e['activeUses']==0 and not checks[word]['inside'];assert len(e['ideas'])==len(set(e['ideas']))==6 and len(synonyms)<=3
 b['words'][word]={'ideas':e['ideas'],'synonyms':synonyms,'status':'active','origin':'owner-approved-word-trials-2026-12-26','ordinaryContexts':contexts,'review':{'source':'reports/word-pool-refresh-proposal-2026-12-26/approved-word-review.json','basis':'Owner approved this word for testing. Reuse the six fixed ordinary ideas and generic-link evidence; whole-hole approval remains separate.'}}
 if word in limitations:b['words'][word]['contextCaution']=limitations[word]
 packet['words'][word]={'ideas':e['ideas'],'synonyms':synonyms,'ordinaryContexts':contexts,'nativeWordOnlyEvidence':e['results'],'genericInsideWords':checks[word]['inside'],'wordEvidenceSource':sources[word],'wordEvidenceSha256':sha(R/sources[word]),'genericEvidenceSource':check_sources[word],'genericEvidenceSha256':sha(R/check_sources[word]),'ownerApproval':'latest eight' if word in packet['latestEight'] else 'earlier selected word','contextCaution':limitations.get(word)}
b['pool']=sorted(b['pool']+list(entries));b['updated']='2026-12-26'
assert len(b['pool'])==1050 and len(set(b['pool']))==1050 and len(b['words'])==1285
assert b['reserve']==before['reserve'] and b['sampling']==before['sampling'] and b['reviewQueue']==before['reviewQueue']
assert [w for w in b['pool'] if w not in entries]==before['pool']
for w,record in before['words'].items():assert b['words'][w]==record
write(R/'approved-word-review.json',packet);write(P,b)
write(R/'approved-additions.json',{'applied':True,'added':list(entries),'count':13,'activeBefore':1037,'activeAfter':1050,'reserveCountUnchanged':232,'bankBeforeSha256':sha(snapshot),'bankAfterSha256':sha(P),'retirementPlan':'Still a proposal; this approval refers to the selected new words. Existing rests/exclusions/multipliers are unchanged.','newHoles':0,'appRelease':False,'modelOrScorerChanges':False})
print('Added13 owner-selected trial words;1050 active pool words. Existing records, rests, exclusions and sampling policy preserved.')
