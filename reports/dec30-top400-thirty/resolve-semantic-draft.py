from pathlib import Path
import json,collections
R=Path(__file__).resolve().parent
source=R/'placement-judgments.txt';draft=source.read_text();pack={r['target']:set(r['words'])for r in json.loads((R/'placement-review-packets.json').read_text())};groups=[];allrows=collections.defaultdict(list)
for line,l in enumerate(draft.splitlines(),1):
 t,r,c,n,ws=l.split('|');t=t.strip();groups.append([t,r,c,n,ws.split()])
 for w in ws.split():allrows[t,w].append((line,r))
# Explicit primary-assistant adjudications of draft conflicts; no pair labels inferred.
chosen={'counter|added':'good','counter|wanted':'very poor','move|far':'fine','move|therefore':'very poor','move|according':'very poor','move|hence':'very poor','move|unfortunately':'very poor','move|supposed':'very poor','move|nobody':'very poor','move|thanks':'very poor','move|anyway':'very poor','move|neither':'very poor','move|news':'poor','move|are':'very poor','move|referring':'very poor','move|resulted':'very poor','move|united':'poor','move|believed':'very poor','move|says':'very poor','move|reportedly':'very poor','day|after':'good','day|past':'good','day|met':'poor','write|knows':'good','write|hoping':'poor','treat|taking':'fine'}
extras={'move':set('move whether'.split()),'day':set('early evening hours midday morning night original ten tomorrow week yesterday'.split()),'treat':{'treat'}}
actualextras={t:set(w for tt,w in allrows if tt==t)-pack[t]for t in pack};assert {t:ws for t,ws in actualextras.items()if ws}==extras
conflicts={t+'|'+w for (t,w),rs in allrows.items()if len({r for _,r in rs})>1};assert conflicts==set(chosen)
seen=set();out=[]
for t,r,c,n,ws in groups:
 kept=[]
 for w in ws:
  if w in extras.get(t,set()):continue
  key=t+'|'+w
  if key in chosen and r!=chosen[key]:continue
  if (t,w)in seen:continue
  seen.add((t,w));kept.append(w)
 if kept:out.append('|'.join([t,r,c,n,' '.join(kept)]))
assert seen=={(t,w)for t,ws in pack.items()for w in ws}
(R/'placement-judgments.draft.txt').write_text(draft)
(R/'placement-draft-adjudications.json').write_text(json.dumps({'decisions':chosen,'duplicateSameLabel':[(t,w)for (t,w),rs in allrows.items()if len(rs)>1 and len({r for _,r in rs})==1],'extrasNotImported':{t:sorted(ws)for t,ws in extras.items()},'meaning':'Resolved before intake; final explicit packet coverage exactly once. Bare scaffolding VP; ordinary and uncertain readings protected.'},indent=2)+'\n')
source.write_text('\n'.join(out)+'\n')
print('Exactly-once explicit authored judgments:',len(seen))
