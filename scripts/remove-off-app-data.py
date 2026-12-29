"""Owner-directed OFF removal from all shipped pair/evidence generations. No source grading changes."""
from pathlib import Path
import json,base64,struct,gzip,hashlib,re,collections
R=Path('reports/off-complete-removal-2026-12-29');R.mkdir(parents=True,exist_ok=True)
ROOT=Path('static/combined-cleverness');D=ROOT/'data';
if any(json.loads(p.read_text()).get('app_word_removal') for p in D.glob('manifest*.json')):raise SystemExit('Already OFF-filtered. Run verify-off-removal-release.mjs; rebuild from frozen f442f809 source, never apply this transform twice.')
words=json.loads(Path('static/model/words.json').read_text());OFF=words.index('off');N=len(words);changes=[];assets={};manifest_map={};recognition_map={}
def sha(b):return hashlib.sha256(b).hexdigest()
def jbytes(x):return (json.dumps(x,separators=(',',':'),ensure_ascii=False)+'\n').encode()
def bad(k,base=65536):return k//base==OFF or k%base==OFF
def badtext(k):return 'off'in k.split('|')
def vint(b,at):
 v=0;m=1
 while True:
  z=b[at];at+=1;v+=(z&127)*m
  if not z&128:return v,at
  m*=128
def enc(v):
 out=bytearray()
 while v>=128:out.append((v%128)|128);v//=128
 out.append(v);return bytes(out)
def keys(b,n):
 a=[];at=0;last=0
 for _ in range(n):v,at=vint(b,at);last+=v;a.append(last)
 assert at==len(b)
 return a
def packkeys(a):
 out=bytearray();p=0
 for x in a:out+=enc(x-p);p=x
 return bytes(out)
def module(p):
 s=p.read_text();m=re.search(r'(export default |export const \w+=)',s);return s[:m.end()],json.loads(s[m.end():].strip().removesuffix(';'))
def write_module(p,head,x,before,removed):
 if not removed:return
 x['app_word_removal']={'version':'off-removed-v1','words':['off'],'source_payload_sha256':sha(before)}
 raw=(head+json.dumps(x,separators=(',',':'),ensure_ascii=False)+';\n').encode();p.write_bytes(raw);changes.append({'file':str(p),'removed':removed,'before':sha(before),'after':sha(raw)})
for p in list(Path('static').glob('unified-pair-data*.mjs'))+[Path('static/contact-pair-table.mjs'),Path('static/contact-recognized-pairs.mjs')]:
 before=p.read_bytes();head,x=module(p);old=x.get('pairs',len(x.get('flags',[])))
 if isinstance(x['keys'],str):
  flags=base64.b64decode(x['flags']);ks=keys(base64.b64decode(x['keys']),len(flags));keep=[i for i,k in enumerate(ks)if not bad(k)];x['keys']=base64.b64encode(packkeys([ks[i]for i in keep])).decode();x['flags']=base64.b64encode(bytes(flags[i]for i in keep)).decode()
  if 'grades'in x:g=base64.b64decode(x['grades']);x['grades']=base64.b64encode(bytes(g[i]for i in keep)).decode()
  if 'pairs'in x:x['pairs']=len(keep)
  removed=len(ks)-len(keep)
 else:
  keep=[i for i,k in enumerate(x['keys'])if not bad(k)];removed=len(x['keys'])-len(keep);x['keys']=[x['keys'][i]for i in keep];x['flags']=[x['flags'][i]for i in keep]
 if 'highPairs'in x:x['highPairs']=[r for r in x['highPairs']if not badtext(r[0])]
 write_module(p,head,x,before,removed)
for p in list(Path('static').glob('dogleg-entry-data*.mjs'))+[Path('static/arrival-pair-data.mjs')]:
 before=p.read_bytes();head,x=module(p);old=len(x['pairs']);x['pairs']=[r for r in x['pairs']if not badtext(r[0])]
 if 'words'in x:x['words']=[w for w in x['words']if w!='off']
 write_module(p,head,x,before,old-len(x['pairs']))
def asset(p,data):
 old=p.name;raw=sha(data)
 if p.read_bytes()==data:
  gz=p.with_name(old+'.gz');packed=gz.read_bytes()if gz.exists()else gzip.compress(data,mtime=0)
  return {'file':old,'gzip':old+'.gz','bytes':len(data),'gzip_bytes':len(packed),'sha256':raw,'gzip_sha256':sha(packed)}
 name=p.stem+'-no-off-'+raw[:12]+p.suffix;new=p.with_name(name);new.write_bytes(data);packed=gzip.compress(data,compresslevel=9,mtime=0);new.with_name(name+'.gz').write_bytes(packed);p.unlink();p.with_name(old+'.gz').unlink(missing_ok=True)
 row={'file':name,'gzip':name+'.gz','bytes':len(data),'gzip_bytes':len(packed),'sha256':raw,'gzip_sha256':sha(packed)};assets[(str(p.parent),old)]=row;return row
def filter_profiles(b,np,ib,wb):
 # Each retained weight stays identical; observed source masses are not invented or renormalised.
 profiles=[];ids=bytearray();weights=bytearray();ia=44+20*np;wa=ia+ib;removed=0
 for i in range(np):
  h=bytearray(b[44+20*i:64+20*i]);word=struct.unpack_from('<H',h)[0];no,ni=struct.unpack_from('<II',h,12);sides=[]
  for n in[no,ni]:
   side=[];lastid=0;lastweight=0
   for _ in range(n):
    d,ia=vint(b,ia);lastid+=d;z,wa=vint(b,wa);lastweight+=-(z+1)//2 if z&1 else z//2;side.append((lastid,lastweight))
   sides.append(side)
  if word==OFF:removed+=1;continue
  for j,side in enumerate(sides):
   side=[r for r in side if r[0]!=OFF];struct.pack_into('<I',h,12+4*j,len(side));pi=pw=0
   for k,v in side:
    ids.extend(enc(k-pi));delta=v-pw;weights.extend(enc(-2*delta-1 if delta<0 else 2*delta));pi=k;pw=v
  profiles.append(h)
 assert ia==44+20*np+ib and wa==44+20*np+ib+wb
 return b''.join(profiles),bytes(ids),bytes(weights),removed
pack_cache={}
def chunk(p,common_rows):
 if p.name in pack_cache:return pack_cache[p.name]
 b=p.read_bytes();assert b[:4]==b'WGC1';np,n,ib,wb,kb,sb,hb,pb,bb,ub=struct.unpack_from('<10I',b,4);start=44+20*np+ib+wb;ks=keys(b[start:start+kb],n);masks=b[start+kb:start+kb+n];sa=start+kb+n;ha=sa+sb;pa=ha+hb;ba=pa+pb;ua=ba+bb;ends=[ha,pa,ba,ua,ua+ub];assert ends[-1]==len(b)
 streams=[bytearray()for _ in range(5)];outkeys=[];outmasks=bytearray();removed=0;counts=collections.Counter()
 for k,mask in zip(ks,masks):
  parts=[b'']*5
  if mask&1:
   old=sa;code,sa=vint(b,sa)
   if code==common_rows:sa+=8
   else:assert code<common_rows
   parts[0]=b[old:sa]
  for j,bit,size,atname in[(1,2,12,'ha'),(2,4,9,'pa'),(3,8,1,'ba'),(4,16,1,'ua')]:
   if mask&bit:
    at={'ha':ha,'pa':pa,'ba':ba,'ua':ua}[atname];parts[j]=b[at:at+size]
    if atname=='ha':ha+=size
    elif atname=='pa':pa+=size
    elif atname=='ba':ba+=size
    else:ua+=size
  if bad(k,N):removed+=1;continue
  outkeys.append(k);outmasks.append(mask)
  for j,part in enumerate(parts):streams[j].extend(part)
  for bit,name in[(1,'swow'),(2,'human_recognition'),(4,'selected_promotion'),(8,'base_contact'),(16,'supplement_contact')]:
   if mask&bit:counts[name]+=1
  if mask&26:counts['supported']+=1
 assert [sa,ha,pa,ba,ua]==ends
 profiles,pi,pw,profile_removed=filter_profiles(b,np,ib,wb);kk=packkeys(outkeys);head=b'WGC1'+struct.pack('<10I',np-profile_removed,len(outkeys),len(pi),len(pw),len(kk),*[len(s)for s in streams]);new=head+profiles+pi+pw+kk+outmasks+b''.join(streams);row=asset(p,new);counts.update(pairs=len(outkeys),profile_words=np-profile_removed);stats={'file':p.name,'removed_pairs':removed,'removed_profile':profile_removed,'counts':dict(counts)};changes.append(stats);pack_cache[p.name]=(row,counts);return row,counts
# All manifests are shipped, including older scoring generations. Purge each shared stream once.
for p in sorted(D.glob('manifest*.json')):
 m=json.loads(p.read_text());common=(D/m['common_tuple_asset']['file']).read_bytes();common_rows=struct.unpack_from('<I',common,4)[0];counts=collections.Counter();out=[]
 for a in m['assets']:
  row,c=chunk(D/a['file'],common_rows);counts.update(c);out.append({'id':a['id'],**row})
 m['assets']=out
 prom=m['promotion_asset'];oldkey=(str(D),prom['file'])
 if oldkey in assets:row=assets[oldkey]
 else:
  pp=D/prom['file'];b=pp.read_bytes();assert b[:4]==b'WPP1';n=struct.unpack_from('<I',b,4)[0];records=[b[8+13*i:21+13*i]for i in range(n)];kept=[r for r in records if not bad(struct.unpack_from('<I',r)[0],N)];row=asset(pp,b'WPP1'+struct.pack('<I',len(kept))+b''.join(kept));changes.append({'file':prom['file'],'removed_promotions':n-len(kept)})
 m['promotion_asset']=row
 if m.get('gameplay_asset'):
  a=m['gameplay_asset'];key=(str(D),a['file'])
  if key in assets:m['gameplay_asset']=assets[key]
  else:
   pp=D/a['file'];b=pp.read_bytes();assert b[:4]==b'WPC1';v,n,kb,fb=struct.unpack_from('<4I',b,4);ks=keys(b[20:20+kb],n);flags=b[20+kb:20+kb+n];keep=[i for i,k in enumerate(ks)if not bad(k)];kk=packkeys([ks[i]for i in keep]);m['gameplay_asset']=asset(pp,b'WPC1'+struct.pack('<4I',v,len(keep),len(kk),fb)+kk+bytes(flags[i]for i in keep)+b[20+kb+n:])
 m['counts'].update(counts);m['app_word_removal']={'version':'off-removed-v1','words':['off']};data=jbytes(m);p.write_bytes(data);manifest_map['data/'+p.name]={'file':'data/'+p.name,'sha256':sha(data)}
# Recognition sidecars: replace every generation and remove old copies.
for p in sorted((ROOT/'recognition').glob('predictions-*.json')):
 x=json.loads(p.read_text());old=len(x['rows']);x['rows']=[r for r in x['rows']if not badtext(r[0])and not(r[-1]and isinstance(r[-1],list)and badtext(r[-1][0]))];data=jbytes(x);h=sha(data);name='predictions-no-off-'+h[:16]+'.json';q=p.with_name(name);q.write_bytes(data);packed=gzip.compress(data,compresslevel=9,mtime=0);q.with_name(name+'.gz').write_bytes(packed);recognition_map[p.name]={'version':x['version'],'file':name,'sha256':h,'bytes':len(data),'gzip':name+'.gz','gzip_sha256':sha(packed),'gzip_bytes':len(packed),'rows':len(x['rows'])};p.unlink();p.with_name(p.name+'.gz').unlink(missing_ok=True);changes.append({'file':str(p),'removed_recognition':old-len(x['rows'])})
# Rebind all public release readers to the actual pruned files. Formula/model coefficients stay exact.
for p in ROOT.glob('release*.mjs'):
 s=p.read_text();x=json.loads(s.split('Object.freeze(',1)[1].strip().removesuffix(');'));x['catalogue']=manifest_map[x['catalogue']['file']]
 rec=x.get('recognition_experiment')
 if rec:
  rec['binding']=recognition_map[rec['binding']['file']];rec['approvedGrades']={k:v for k,v in rec.get('approvedGrades',{}).items()if not badtext(k)}
 x['app_word_removal']={'version':'off-removed-v1','words':['off']};del x['release_sha256'];x['release_sha256']=sha(json.dumps(x,separators=(',',':'),ensure_ascii=False).encode());p.write_text('// OFF removed from every app evidence generation by owner direction.\nexport const RELEASE=Object.freeze('+json.dumps(x,separators=(',',':'),ensure_ascii=False)+');\n')
p=ROOT/'recognition/binding.mjs';s=p.read_text();x=json.loads(s.split('Object.freeze(',1)[1].strip().removesuffix(');'));x=recognition_map[x['file']];p.write_text('// Owner-directed OFF-free recognition catalogue.\nexport const RECOGNITION_PREDICTIONS=Object.freeze('+json.dumps(x,separators=(',',':'))+');\n')
(R/'purge.json').write_text(json.dumps({'version':'off-removed-v1','offModelIndex':OFF,'modelIndexSlotsPreserved':N,'logicalCatalogueIds':'Retain original source-catalogue IDs; app_word_removal and current asset SHA256 bind the filtered payloads. No OFF compatibility rows remain.','changes':changes,'manifests':manifest_map,'recognition':recognition_map},indent=2)+'\n');print(json.dumps({'OFF':OFF,'modules':sum('removed'in x for x in changes),'uniqueEvidenceChunks':len(pack_cache),'manifests':len(manifest_map),'recognitionGenerations':len(recognition_map),'changedAssets':len(assets)}))
