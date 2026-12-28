"""Reuse frozen target/pool passes, then one frozen 15% queue for genuinely new pools."""
import os
for k in ['OMP_NUM_THREADS','OPENBLAS_NUM_THREADS','MKL_NUM_THREADS','VECLIB_MAXIMUM_THREADS']:os.environ[k]='1'
from pathlib import Path
import json,sys,hashlib,math,importlib.util
import numpy as np,joblib
R=Path(__file__).resolve().parent;ROOT=Path('/Users/andrew/Documents/Codex/escape velocity');REPORTS=ROOT/'reports';BANK=REPORTS/'dogleg-full-shared-bank-2026-12-25';MODEL=BANK/'selector42'
read=lambda p:json.loads(Path(p).read_text());sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
def dump(f,v):
 p=R/f;assert not p.exists();p.write_text(json.dumps(v,indent=2,allow_nan=False)+'\n')
sys.path.insert(0,str(REPORTS/'dogleg-review-cache-2026-12-25'));from review_cache import ReviewCache,key
cachefile=REPORTS/'dec27-top600-thirty/assessment-cache.json';assert sha(cachefile)=='f5a60743edccb19c7ec7e00e848072237eee596c753791276944f07020daeb55';cache=ReviewCache.load(cachefile)
ownerfile=BANK/'owner-decisions.json';assert sha(ownerfile)=='91402ae5efe3f79d1efeb44683f9df69263a656717dfb6e01b87805ab4150494';owner=read(ownerfile)
native=read(R/'placement-native-extra.json');native['targets']=list({t['target']:t for t in native['targets']}.values());known={};held=[];unknown=[];reused=[]
for t in native['targets']:
 for w in t['eligibleWords']:
  k=key(w,t['target']);v=cache.lookup(w,t['target'])
  if v['needsLLMReview']:
   if not t['matched']:unknown.append({'word':w,'target':t['target']})
  else:
   known[k]=cache.records[k]
   if v['status']=='owner_hold':held.append({'word':w,'target':t['target']})
 if t['matched']:reused.append({'target':t['target'],'eligibleSha256':t['eligibleSha256'],'source':t['completedPool']})
assert len({(p['word'],p['target']) for p in unknown})==len(unknown)
assert sha(MODEL/'selector.joblib')=='46f62ad3da85c60520aaabbca3c6a9a5df73037e24cb9ca23b439d60864ed83e'
model=joblib.load(MODEL/'selector.joblib');sys.path.insert(0,str(REPORTS/'dogleg-vp95-recall-2026-12-25'));from features import PairFeatures
factory=PairFeatures();sp=importlib.util.spec_from_file_location('dictionary',REPORTS/'dogleg-domain-arrival-2026-12-25/dictionary/build.py');dm=importlib.util.module_from_spec(sp);sp.loader.exec_module(dm);dictionary=dm.load();counts=dict(zip(model['historyWords'],model['historyCounts']));freq=read(REPORTS/'dogleg-frequency-priority-2026-12-25/native-frequency.json')['frequencies']
if unknown:
 X=factory.matrix(unknown);D=np.array([dictionary.features(p['word'],p['target']) for p in unknown]);raw=np.array([counts.get(p['word'],np.zeros(3)) for p in unknown]);obs,weak,vp=raw.T;H=np.column_stack((np.log1p(obs),np.log1p(weak),np.log1p(vp),(weak+1)/(obs+2),(vp+1)/(obs+20),(obs==0).astype(float)));score=model['model'].predict_proba(np.column_stack((X,H,D)))[:,1];rank=[float(s*10**(.5*(freq[p['word']]-4.5))) for p,s in zip(unknown,score)];n=math.floor(len(unknown)*15/100)
 order=sorted(range(len(unknown)),key=lambda i:(-rank[i],hashlib.sha256((unknown[i]['target']+'|'+unknown[i]['word']).encode()).hexdigest()));chosen=set(order[:n]);audit=[{**p,'modelScore':float(score[i]),'zipf':freq[p['word']],'priority':rank[i],'selected':i in chosen} for i,p in enumerate(unknown)]
else:
 n=0;chosen=set();audit=[]
packets=[{'target':t['target'],'words':sorted([p['word'] for i,p in enumerate(unknown) if i in chosen and p['target']==t['target']],key=lambda w:hashlib.sha256((t['target']+'|'+w+'|semantic-review').encode()).hexdigest())} for t in native['targets'] if not t['matched']]
dump('placement-ranking-audit-extra.json',audit);dump('placement-review-packets-extra.json',packets);dump('placement-reused-records-extra.json',known);dump('placement-owner-decisions-extra.json',owner)
dump('placement-screen-extra.json',{'nativeSha256':sha(R/'placement-native-extra.json'),'seedCacheSha256':sha(cachefile),'ownerSha256':sha(ownerfile),'selectorSha256':sha(MODEL/'selector.joblib'),'completedPoolsReused':reused,'priorRecords':len(known),'heldNotRegraded':held,'newPoolUnknownPairs':len(unknown),'selectedReviewPairs':n,'unselectedNormal':len(unknown)-n,'budget':'floor15% of pooled unknown pairs for fixed provisional candidates; unchanged completed pools spend zero','reviewPacketsSha256':sha(R/'placement-review-packets-extra.json'),'rankingSha256':sha(R/'placement-ranking-audit-extra.json')});print(json.dumps({'reusedTargets':len(reused),'newPools':len(packets),'newReviewPairs':n}))
