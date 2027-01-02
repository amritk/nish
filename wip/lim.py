# One program, several declaration orders: does the payload's fate move?
import random,subprocess,re,sys,json,os,concurrent.futures as cf
S='/tmp/claude-0/s/373564652662/scratchpad/lim/'; N=os.environ.get('NISH','/home/user/nish/build/nish')
def prog(shape,n,order):
    d=list(range(n))
    if order=='rev': d.reverse()
    elif order!='fwd': random.Random(int(order)).shuffle(d)
    decl='\n'.join(f'  const h{i}: string[] = [];' for i in d)
    if shape=='chain': use=['h0.push(r.value);']+[f'h{i}.push(h{i-1}[0]);' for i in range(1,n)]
    elif shape=='fan': use=[f'h{i}.push(r.value);' for i in range(n)]
    else: use=['h0.push(r.value);']+[f'h{i}.push(h{(i-1)//2}[0]);' for i in range(1,n)]
    return f'''const f = (r: Result<string, i32>, labels: string[]): i32 => {{
  if (r.isErr()) {{
    return labels.length;
  }}
{decl}
  {chr(10).join(use)}
  return h{n-1}.length;
}};
const by = (path: string, labels: string[]): i32 => f(readFileSync(path), labels);
export const main = (): i32 => by("package.json", []);
'''
def one(a):
    sh,n,o=a; b=f'{S}{sh}{n}_{o}'; open(b+'.ts','w').write(prog(sh,n,o))
    p=subprocess.run([N,b+'.ts','--allow-panics','-o',b+'.ll','--emit-arena',b+'.json'],capture_output=True,text=True,timeout=110)
    if p.returncode: return a,'rc%d '%p.returncode+p.stderr[:150],None
    t=open(b+'.ll').read(); m=re.search(r'define [^\n]*@[^\n(]*by\b.*?\n}',t,re.S).group(0)
    return a,'released' if 'nish_arena_release' in m or 'arena_keep' in m or 'mark' in m else 'kept',(m,len(t),sorted(t.split('\n')).__hash__() if 0 else tuple(sorted(re.sub(r'(%|h)\d+|\d+:\d+','_',x) for x in t.split('\n') if not x.startswith(('!','source','; ')))))
if __name__=='__main__':
    L=[(s,n,o) for s in sys.argv[1].split(',') for n in map(int,sys.argv[2].split(',')) for o in ('fwd','rev','1','2')]
    R={}
    for a,v,x in cf.ThreadPoolExecutor(2).map(one,L): R.setdefault(a[:2],[]).append((a[2],v,x))
    for k,v in R.items(): print(k,[(o,w) for o,w,_ in v],'by identical:',len({x and x[0] for *_,x in v})==1,'IR multiset identical:',len({x and x[2] for *_,x in v})==1)
