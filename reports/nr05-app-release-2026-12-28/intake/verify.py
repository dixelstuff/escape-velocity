"""Verify the exact approved NR05 scope and optionally complete native runtime exports."""
import argparse,json
from pathlib import Path
from hashlib import sha256
from copy import deepcopy
HERE=Path(__file__).resolve().parent;ROOT=next(p for p in HERE.parents if (p/'AGENTS.md').exists())
SURFACES=['contact_incoming','contact_outgoing','arrival','cleverness','generic_word_pair_exemptions','recognition_predictions']
def read(p):return json.loads(Path(p).read_text())
def sha(p):return sha256(Path(p).read_bytes()).hexdigest()
def require(ok,message):
 if not ok:raise ValueError(message)
def bound(ref):
 p=ROOT/ref['path'];require(sha(p)==ref['sha256'],'Changed bound source: '+str(p));return read(p)
def scope():
 m=read(HERE/'manifest.json')
 for name in ['baseline','delta','recognition_support','linguistic_evidence','canonical_state','owner_authority','owner_verification']:bound(m[name])
 d=bound(m['delta']);p=bound(m['recognition_support'])['rows'];a=bound(m['owner_authority'])['decisions'];numeric=d['numerical_updates']
 require(len(numeric)==15 and len(d['recognition_addition_keys'])==11 and len(d['control_ruling_keys'])==4 and not d['membership_exclusions'],'Scope counts differ')
 require(set(numeric)==set(p)==set(a),'Evidence keys differ')
 for ref in bound(m['canonical_state']).values():require(sha(ROOT/ref['path'])==ref['sha256'],'Canonical state drift: '+ref['path'])
 master=bound(read(ROOT/'reports/pair-grading/master-pair-catalogue.json'))['rows'];research=bound(read(ROOT/'reports/pair-grading/current-reviewed-catalogue.json'))['rows'];locks=read(ROOT/'reports/pair-grading/editorial-locks.json')['pairs'];ex=read(ROOT/'reports/pair-grading/pair-membership-exclusions.json')['pairs']
 for k,v in numeric.items():
  require(v['grade']==a[k]['grade']==master[k]['effective_grade']==p[k]['grade'],'Grade mismatch: '+k)
  require(v['basic'] and v['high']==(v['grade']>=4) and master[k]['reviewed'] and master[k]['in_scope'] and not master[k]['held'] and k not in ex,'Invalid active decision: '+k)
  require(master[k]['locked']==v['permanent_numerical_lock'],'Lock mismatch: '+k)
  if v['permanent_numerical_lock']:require(locks[k]['grade']==v['grade'],'Protected grade mismatch: '+k)
  require(p[k]==research[k]['recognition_prediction'],'Approved recognition evidence changed: '+k)
 require(numeric['bite|down']['grade']==numeric['flesh|one']['grade']==3,'Owner corrections missing')
 return m,d,p
def compare(before,after,d,support):
 require(before['schema']==after['schema']=='word-golf-active-pair-export-v2','Export schema differs')
 allowed=set(d['numerical_updates']);numeric=d['numerical_updates'];require(set(before['permission_surfaces'])==set(after['permission_surfaces'])==set(SURFACES),'Incomplete permission surfaces')
 for surface in ['rows']+SURFACES:
  a=before['rows'] if surface=='rows' else before['permission_surfaces'][surface];b=after['rows'] if surface=='rows' else after['permission_surfaces'][surface]
  require({k:v for k,v in a.items() if k not in allowed}=={k:v for k,v in b.items() if k not in allowed},'Outside-scope mutation: '+surface)
 for k,v in numeric.items():require(after['rows'].get(k)=={f:v[f] for f in ['grade','basic','high']},'Wrong active primary row: '+k)
 require(not (set(d['recognition_addition_keys'])|{'flesh|one','eternal|student'})&after['permission_surfaces']['arrival'].keys(),'Low grade gained/retained high-tier arrival permission')
 for k,p in support.items():
  x=after['approved_recognition_support'].get(k);require(x is not None and x['grade']==p['grade'] and not x['editorial_flag'],'Missing approved support: '+k)
  if p['predicted_support'] is not None:require(x['measured_support'] is None and x['predicted_support'] is not None and abs(x['predicted_support']-p['predicted_support'])<=.000001,'Incorrect prediction: '+k)
  else:
   old=before['approved_recognition_support'].get(k);require(old is not None and old['measured_support'] is not None and x['measured_support']==old['measured_support'],'Measured evidence changed/invented: '+k)
 return {'numeric_rows_checked':15,'outside_scope_maps_exact':True,'low_grade_arrival_permissions_absent':True,'recognition_support_checked':15}
def test(d,support):
 outside='fixture|outside';before={'schema':'word-golf-active-pair-export-v2','rows':{outside:{'grade':2,'basic':True,'high':False}},'permission_surfaces':{x:{outside:True} for x in SURFACES},'approved_recognition_support':{}};after=deepcopy(before)
 for k,v in d['numerical_updates'].items():
  after['rows'][k]={f:v[f] for f in ['grade','basic','high']};p=support[k];x={'grade':p['grade'],'predicted_support':p['predicted_support'],'measured_support':None,'editorial_flag':False}
  if p['predicted_support'] is None:x['measured_support']=.7;before['approved_recognition_support'][k]=deepcopy(x)
  after['approved_recognition_support'][k]=x
 compare(before,after,d,support)
 bad=deepcopy(after);bad['rows'][outside]['grade']=5
 bad2=deepcopy(after);bad2['permission_surfaces']['arrival']['flesh|one']=4
 bad3=deepcopy(after);bad3['rows']['bite|down']['grade']=4
 for x in [bad,bad2,bad3]:
  try:compare(before,x,d,support)
  except ValueError:continue
  raise ValueError('Invalid mutation accepted')
 return {'positive_fixture_passed':True,'unrelated_change_rejected':True,'ONE_FLESH_high_tier_resurrection_rejected':True,'BITE_DOWN_original4_resurrection_rejected':True,'not_native_app_certification':True}
def main():
 parser=argparse.ArgumentParser();parser.add_argument('--self-test',action='store_true');parser.add_argument('--before');parser.add_argument('--after');args=parser.parse_args();m,d,p=scope();result={'scope':'passed','owner_decisions':15}
 sums=HERE/'SHA256SUMS'
 if sums.exists():
  for line in sums.read_text().splitlines():h,name=line.split('  ',1);require(sha(HERE/name)==h,'Checksum mismatch: '+name)
 if args.self_test:result['self_test']=test(d,p)
 if args.before or args.after:require(bool(args.before and args.after),'Both native exports are required');result['native_exports']=compare(read(args.before),read(args.after),d,p)
 print(json.dumps(result))
if __name__=='__main__':main()
