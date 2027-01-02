#!/usr/bin/env python3
"""run.py NAME=COMPILER[,NAME=COMPILER...] FILE... : each program under ASan, per compiler, in i32 and f64.
Run from the repository root. Prints asan verdict and a hash of stdout; a twin that is unsafe says so in its name."""
import sys,os,subprocess,hashlib,re
from concurrent.futures import ThreadPoolExecutor
out=os.environ.get('OUT','build/proof'); comps=dict(x.split('=') for x in sys.argv[1].split(',')); files=sys.argv[2:]
def job(t):
    f,c,m=t; n=os.path.basename(os.path.dirname(f)) if f.endswith('/main.ts') else os.path.basename(f)[:-3]
    d=os.path.abspath(f'{out}/{c}/{m}'); os.makedirs(d,exist_ok=True); w=f'{d}/nish.sh'
    open(w,'w').write(f'#!/bin/sh\nexec {os.path.abspath(comps[c])} "$@" --number-mode {m} --allow-panics\n') if not os.path.exists(w) else 0; os.chmod(w,0o755)
    a=['node','tests/differential/asan.js',f,'--compiler',w,'--exe',f'{d}/{n}']+(['--threads'] if 'thr' in n else [])
    try: r=subprocess.run(a,capture_output=True,text=True,timeout=300)
    except subprocess.TimeoutExpired: return 'TIMEOUT'
    open(f'{d}/{n}.log','w').write(r.stdout+r.stderr); v=(r.stdout+r.stderr).strip().split('\n')[0][:150]
    if os.path.exists(f'{d}/{n}') and not v.startswith('rejected'):
        q=subprocess.run([f'{d}/{n}'],capture_output=True,text=True,timeout=120); v+=' ['+' '.join(q.stdout.split())[:40]+']'
    return v
T=[(f,c,m) for f in files for m in ('i32','f64') for c in comps]
for c in comps:
    for m in ('i32','f64'): os.makedirs(f'{out}/{c}/{m}',exist_ok=True); p=f'{out}/{c}/{m}/nish.sh'; os.path.exists(p) and os.remove(p)
first=job(T[0])
with ThreadPoolExecutor(3) as ex: R=dict(zip(T,ex.map(job,T)))
for f in files:
    for m in ('i32','f64'): print(f.split('/')[-2] if f.endswith('/main.ts') else os.path.basename(f),m,' | '.join(f'{c}: {R[(f,c,m)]}' for c in comps))
