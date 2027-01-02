import glob,os,re,subprocess,sys,collections,json,concurrent.futures as c
S='/tmp/scratch';W,A,B,out=sys.argv[1:5]
g=lambda p:sorted(glob.glob(W+'/'+p))
fs=g('tests/cases/*.ts')+g('examples/*.ts')+g('examples/*/main.ts')+g('tests/link/*/main.ts')+g('std/*.ts')+g('bench/*.ts')
def fns(d):
  r={}
  for p in glob.glob(d+'/**/*.ll',recursive=True):
    n=None
    for l in open(p,errors='replace'):
      if l.startswith('define '): n=re.search(r'@("[^"]*"|[\w.$]+)\(',l).group(1);b=[]
      if n: b.append(re.sub(r' #\d+|!\d+','',l))
      if n and l.startswith('}'): r[(os.path.relpath(p,d),n)]=b;n=None
  return r
def one(i):
  f=fs[i];o=[];e=[]
  for t,n in(('a',A),('b',B)):
    d=f'{S}/mvs/{os.path.basename(out)}{t}{i}';os.makedirs(d,exist_ok=True)
    try:e.append(subprocess.run([n,f,'--allow-panics','-o',d+'/'],capture_output=True,timeout=120).returncode)
    except Exception:e.append(-9)
    o.append(fns(d));subprocess.run(['rm','-rf',d])
  a,b=o;m=[k for k in sorted(set(a)|set(b)) if a.get(k)!=b.get(k)]
  kinds=[]
  for k in m:
    ma=sum('nish_arena_mark' in l for l in a.get(k,[]));mb=sum('nish_arena_mark' in l for l in b.get(k,[]))
    kinds.append((k[0],k[1],mb-ma,len(a.get(k,[])),len(b.get(k,[]))))
  return f.replace(W+'/',''),e,kinds
with c.ThreadPoolExecutor(2) as e:R=list(e.map(one,range(len(fs))))
json.dump(R,open(out,'w'))
mv=[r for r in R if r[2]];x=[r[0] for r in R if r[1][0]!=r[1][1]]
print(len(R),'moved',len(mv),'exit differs',len(x),x[:5])
mainonly=[r for r in mv if all(k[1]=='main' for k in r[2])]
print('only main',len(mainonly));cn=collections.Counter(k[1]=='main' for r in mv for k in r[2]);print(cn)
u=sorted({(k[1]) for r in mv for k in r[2] if k[1]!='main'});print(len(u),u[:80])
