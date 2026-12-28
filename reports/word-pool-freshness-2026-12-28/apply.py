from pathlib import Path
import json,re,collections,hashlib,copy
W=Path('/Users/andrew/Documents/Codex/escape velocity');R=W/'reports/word-pool-freshness-2026-12-28';P=W/'authoring/word-pool.json';read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def write(p,x):Path(p).write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
before=read(R/'pool-before.json');b=read(P);assert b==before
archive=json.loads(re.search(r'export const dailyManifest=(.*);',Path('/private/tmp/wg-dec27-top600-thirty/static/daily-manifest.mjs').read_text(),re.S)[1])['holes'];assert len(archive)==2346
counts=lambda hs:collections.Counter(w for h in hs for w in [h['settings']['start'],h['settings']['waypoint']['word'],h['settings']['target']]);allc=counts(archive);r90=counts(archive[-90:]);r180=counts(archive[-180:]);ids={h['id'] for h in archive};idx=read(W/'data/play-exports/index.json');seen=collections.defaultdict(set);recent=collections.defaultdict(set)
for i,item in enumerate(idx['exports']):
 x=read(W/'data/play-exports'/item['file'])
 for j in x.get('play',{}).get('journeys',[]):
  hid=j.get('state',{}).get('challenge',{}).get('id')
  if hid not in ids:continue
  for en in j.get('entries',[]):
   e=en.get('event')
   if en.get('assumed') or not e or e.get('assumed') or e.get('automatic'):continue
   w=e.get('word')
   if not w:continue
   seen[w].add(hid)
   if i>=len(idx['exports'])-3:recent[w].add(hid)
repeat='screen market tie echo loan wander chance floor studio pack plunge budget frost mirror flow chase exit feast hook plug snack land alarm damage deposit walk'.split()
bridges='house fire back boat ship money line kitchen cold wood book food bag paper note water time bank sound door head room work bed stone school branch ground plant string'.split()
rests=list(dict.fromkeys(repeat+bridges));assert len(rests)==56
assert all(w in b['pool'] for w in rests+['ward']);assert all(r90[w]>=2 for w in repeat)
protected='instrument lodge patent resort warrant deed custody convention principal render execute escort administer estate duty motion compound refuse organ clutch prime yield tend'.split();assert not set(rests+['ward'])&set(protected)
review=read(R/'word-review.json');rows={r['word']:r for r in review['rows']}
held={'bearing':'All six fixed familiar ideas are outside; numerous basic colours and size words are inside. This does not offer the natural breadth requested.','capsule':'Only SPACE is inside; pill, medicine, summary and container are outside. Practical access is too concentrated for this refresh.','credit':'MONEY/BANK/TRUST are inside, but praise, film and school are outside; practical access concentrates in finance while many generic words are exposed.','express':'Only TRAIN is inside; the other familiar verb, delivery and speed readings lack useful native destinations.','franchise':'Only FILM/SERIES are inside, with LICENCE near. The sports and ordinary business readings are outside, concentrating practical access in media.','impression':'OPINION/FEELING are inside; print, teeth and imitation are outside, MARK is unavailable, and many generic quality/feeling words are inside.','attachment':'AFFECTION is inside and EMAIL near; the common file, clip, tool and bond cues are outside.','venture':'BUSINESS/JOINT/CAPITAL are inside, while risk, travel and guess are outside. This refresh needs more than another finance-only practical channel.'}
entries={
'account':(['report','record'],['a bank or customer account','a story or explanation','accounting for something']),
'admission':(['entry','confession'],['permission or entry','a confession','hospital or university admission']),
'application':(['request','petition'],['software','a job or other request','applying a substance']),
'article':(['item','essay'],['newspaper or written article','an object or item','grammar or legal articles']),
'battery':(['cell','assault'],['electrical cells','criminal assault','percussion or grouped equipment']),
'chamber':(['room','hall'],['a room','a parliamentary chamber','chamber music or a gun chamber']),
'commission':(['order','committee'],['an official body','commissioning work','a sales payment or formal assignment']),
'contract':(['agreement','shrink'],['an agreement or work contract','shrinking','contracting an illness']),
'discharge':(['release','expel'],['releasing a hospital patient','fluid emission','a gun or electrical discharge']),
'discipline':(['control','order'],['control or punishment','a field of study','training']),
'engagement':(['appointment','promise'],['a marriage commitment','a military encounter','a meeting or appointment']),
'exhibit':(['display','show'],['museum or art display','evidence in court','showing something']),
'foundation':(['base','basis'],['building support','a charity or organisation','makeup or a basis']),
'hearing':(['listening','trial'],['sound and listening','legal proceedings','a hearing aid']),
'host':(['presenter'],['a person receiving guests or presenting','a biological host','a network host']),
'notice':(['observe','announcement'],['a sign or announcement','paying attention','a warning or legal notice']),
'outlet':(['exit','vent'],['a shop','a vent or channel','an electrical socket or creative outlet']),
'passage':(['corridor','excerpt'],['a corridor or route','a section of text','travel by sea']),
'provision':(['supply','condition'],['food and supplies','a clause or condition','making arrangements']),
'reception':(['welcome','greeting'],['welcoming someone','a wedding or other reception','signal reception']),
'reserve':(['keep','stock'],['keeping something back','a nature reserve','military reserves or booking']),
'sentence':(['punishment','statement'],['a grammatical sentence','a legal punishment','sentencing someone']),
'service':(['help','maintenance'],['help or repair','military service','a ceremony, meal or sporting serve']),
'settlement':(['agreement','village'],['a village or town','resolving a dispute','a payment or agreement']),
'solution':(['answer','mixture'],['an answer to a problem','a liquid mixture','solving something']),
'release':(['free','publish'],['freeing a person','publishing film or other work','letting go of a mechanism']),
'remedy':(['cure','correction'],['a cure','correcting a problem','a legal remedy'])}
assert set(entries)==set(rows)-set(held) and len(entries)==27
source='reports/word-pool-freshness-2026-12-28/decisions.json';changed=[]
for w in rests+['ward']:
 d=b['words'][w];old=copy.deepcopy(d.get('review'));d['status']='reserve'
 if w=='ward':group='owner-excluded';basis='Owner requested WARD retirement in the #982 feedback, applied during the explicitly authorised28December pool refresh. Do not nominate in any endpoint position or reintroduce without explicit owner direction.'
 else:group='freshness-rest';basis=('Temporary nomination rest after the owner reported repetitive words. '+('Repeated endpoint use in the last90 permanent definitions. ' if w in repeat else 'Familiar core context associated with repeated played routes. ')+'This is a freshness rest, not a bad-hole rating or a gameplay input restriction. Revisit at a later owner-authorised refresh; do not automatically reintroduce.')
 d['review']={'group':group,'basis':basis,'source':source,'endpointUses':{'wholeArchive':allc[w],'last180':r180[w],'last90':r90[w]},'observedPlayedHoleUses':{'allIndexedExports':len(seen[w]),'lastThreeExports':len(recent[w])},**({'priorReview':old} if old is not None else {})};changed.append(w)
for w,(syn,contexts) in entries.items():
 p=rows[w];assert p['allowed'] and w not in b['words'];b['words'][w]={'ideas':p['ideas'],'synonyms':syn,'status':'active','origin':'freshness-refresh-2026-12-28','ordinaryContexts':contexts,'contextCaution':'Usable frozen ideas: '+', '.join(z['word'] for z in p['results'] if z['result'] in ['inside','near'])+'. Other frozen readings and generic-link geometry remain in the exact word review; do not assume every familiar sense is usable. Actual whole-hole checks and owner play decide admission to the collection.','review':{'source':'reports/word-pool-freshness-2026-12-28/word-review.json','basis':'Owner-authorised familiar-word freshness trial. Reuse all six frozen ideas without replacement. Generic geometry is a caution for actual-hole approval, not a categorical word-only veto. No new hole or successful-play rating is inferred.','notesProvenance':p['provenance']}}
b['pool']=sorted((set(b['pool'])-set(changed))|set(entries));b['reserve']=sorted(set(b['reserve'])|set(changed));b['updated']='2026-12-28';assert len(b['pool'])==1024 and len(b['reserve'])==296 and len(b['words'])==1323
for w,d in before['words'].items():
 if w not in changed:assert b['words'][w]==d
 else:
  assert all(b['words'][w].get(k)==v for k,v in d.items() if k not in ['status','review']);assert b['words'][w]['ideas']==d['ideas'] and b['words'][w]['synonyms']==d['synonyms']
for k in before:
 if k not in ['pool','reserve','words','updated']:assert b[k]==before[k]
assert sha(W/'LEVEL_DESIGN.md')==sha(R/'design-before.md');assert sha(W/'reports/hole-enjoyment/current-catalogue.json')==sha(R/'feedback-before.json')
write(R/'usage-review.json',{'archiveCount':2346,'archiveSource':'/private/tmp/wg-dec27-top600-thirty/static/daily-manifest.mjs','archiveSha256':sha(Path('/private/tmp/wg-dec27-top600-thirty/static/daily-manifest.mjs')),'indexedExports':len(idx['exports']),'exportIndexSha256':sha(W/'data/play-exports/index.json'),'lastThreeExports':[v['file'] for v in idx['exports'][-3:]],'meaning':'Observed played words deduplicated by permanent hole ID across indexed exports. Missing observation is not never played. Endpoint counts include withdrawn definitions.','words':{w:{'wholeArchive':allc[w],'last180':r180[w],'last90':r90[w],'observedPlayedHoles':len(seen[w]),'lastThreeExportsPlayedHoles':len(recent[w])} for w in sorted(set(before['words'])|set(rows)|set(recent))}})
write(P,b)
write(R/'decisions.json',{'applied':True,'authorization':'Okay, no need to change design MD but can you please do a bit of a pool refresh. I am finding so many repeated words it is getting me down.','activeBefore':1054,'activeAfter':1024,'reserveBefore':239,'reserveAfter':296,'recordsBefore':1296,'recordsAfter':1323,'freshTrialsAdded':list(entries),'newWordContexts':{w:d[1] for w,d in entries.items()},'temporaryFreshnessRests':rests,'ownerRetired':['ward'],'heldNewCandidates':held,'priorReserveDecisionsUnchanged':['joint','bond','barrel','chart'],'protectedRecentTrialsUnchanged':protected,'samplingAndManualMultipliersUnchanged':True,'designUnchanged':True,'gameplayVocabularyChanged':False,'selectionChanged':False,'beforeSha256':sha(R/'pool-before.json'),'afterSha256':sha(P),'assessmentSource':'reports/dec28-play-assessment/assessment.json','scope':'Future three-slot nomination only. No holes created, removed or re-ordered; no grading, scoring, model, input-vocabulary or app publication change.'})
print('Applied27 fresh trials;56 temporary freshness rests;WARD retired.1024 active/296 reserve. Design and sampling unchanged.')
