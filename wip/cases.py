"""cases.py MUTANT... : which repo payload/arena cases' IR, exit code or arena report moves under each mutant compiler against $S/c/new."""
import sys,glob,os,subprocess
from concurrent.futures import ThreadPoolExecutor
S='/tmp/claude-0/s/373564652662/scratchpad'; W='/home/user/nish'
C=sorted(set(glob.glob(W+'/tests/cases/*result_payload*.ts')+glob.glob(W+'/tests/cases/*arena*.ts')+glob.glob(W+'/tests/cases/mem_*.ts')))+sorted(glob.glob(W+'/tests/link/mem_result_payload*/main.ts'))
key=lambda p:os.path.basename(os.path.dirname(p)) if p.endswith('/main.ts') else os.path.basename(p)[:-3]
def go(t):
    k,p=t; o=f'{S}/cs/{k}/{key(p)}'; os.makedirs(o,exist_ok=True)
    for f in glob.glob(o+'/*'): os.remove(f)
    r=subprocess.run([f'{S}/c/{k}/build/nish',p,'--allow-panics','-o',o+'/','--emit-arena',o+'/a.json'],cwd=W,capture_output=True,text=True)
    return r.returncode,''.join(open(f).read() for f in sorted(glob.glob(o+'/*')))
T=[(k,p) for k in ['new']+sys.argv[1:] for p in C]
with ThreadPoolExecutor(4) as ex: R=dict(zip(T,ex.map(go,T)))
print(len(C),'cases')
for k in sys.argv[1:]:
    d=[key(p)+('(rc %d>%d)'%(R['new',p][0],R[k,p][0]) if R[k,p][0]!=R['new',p][0] else '') for p in C if R[k,p]!=R['new',p]]
    print(k,len(d) or 'SURVIVES',' '.join(d)[:600])
