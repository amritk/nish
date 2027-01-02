import sys,os,glob,shutil,subprocess,json
from concurrent.futures import ThreadPoolExecutor
S='/tmp/scratch'; W=S+'/wt3'
src=open(S+'/scripts/mut3.py').read(); ns={}; exec(src[:src.index('import threading')],ns); M=dict(ns['M']); E='escape.ts'; A='attributes.ts'
txt={f:open(W+'/src/analysis/'+f).read() for f in (E,A)}
for k in list(M):
    f,a,b=M[k]; M[k]=(E if 'escape' in str(f) else A,a,b)
for k in ('o_esc','o_newarg','o_fresh','h_result','h_depth'): M.pop(k,None)
M.update({
'o_ctorold':(E,'args.length === 0 || this.isOld(args[0])\n','args.length === 0 || ok || !ok\n'),
'o_fresh':(E,'g === null || g.returnsFreshPayload) {\n      return false','g === null) {\n      return false'),
'o_answer':(A,'      pointer.payloadFate = PAYLOAD_FREE\n    }\n  }\n}\n\n/** `f` calls one','    }\n  }\n}\n\n/** `f` calls one'),
'clause':(A,'(calleeAllocates || f.allocatesItself) && f.contained','calleeAllocates && f.contained'),
'cf_outl':(A,'      pointer.outlives = false\n      pointer.keptPast = false\n      pointer.payloadFate = PAYLOAD_FREE\n','      pointer.payloadFate = PAYLOAD_FREE\n'),
'cf_visit':(A,'        if (g.confines()) {\n          kept = false','        if (g.confines() && g.index < -5) {\n          kept = false'),
'cf_prop':(A,'calleeFacts.allocEscapes && !calleeFacts.confines() && !f.allocEscapes','calleeFacts.allocEscapes && !f.allocEscapes'),
'cf_loop':(E,'g.allocEscapes && !g.confines()','g.allocEscapes'),
'res_slot':(E,'  if (table.isResult(inner)) {\n    const ok = table.okOf(inner)\n    return (\n      (ok === T_VOID || holdsNo','  if (table.isResult(inner) && type < 0) {\n    const ok = table.okOf(inner)\n    return (\n      (ok === T_VOID || holdsNo'),
'res_slot_ok':(E,'      (ok === T_VOID || holdsNoPointerSlot(program, table, ok)) &&\n','      ok >= 0 &&\n'),
'res_slot_err':(E,'      holdsNoPointerSlot(program, table, table.errOf(inner))\n','      table.errOf(inner) >= 0\n'),
'struct_any':(E,'    if (!isScalarArgument(table, field.type)) {\n      return false\n    }\n  }\n  return true\n}','    if (field.type < -5) {\n      return false\n    }\n  }\n  return true\n}'),
'w_contained':(A,'      this.contained &&\n      this.returnsScalar &&\n      !this.hands','      this.returnsScalar &&\n      !this.hands'),
'w_scalar':(A,'      this.contained &&\n      this.returnsScalar &&\n      !this.hands','      this.contained &&\n      !this.hands'),
'w_argv':(A,'      !this.handsArgv &&\n      !this.feedsTasks &&\n      !this.usesRegion','      !this.feedsTasks &&\n      !this.usesRegion'),
'w_tasks':(A,'      !this.feedsTasks &&\n      !this.usesRegion','      !this.usesRegion'),
'w_region':(A,'      !this.usesRegion &&\n      this.fillsParam < 0\n    )','      this.fillsParam < 0\n    )'),
'w_fills':(A,'      !this.usesRegion &&\n      this.fillsParam < 0\n    )','      !this.usesRegion\n    )'),
'm_relied':(E,'    if (this.reliedOn < depth) {\n      flow = -1\n    }\n    this.reliedOn = Math.min(outer','    this.reliedOn = Math.min(outer'),
'm_place':(E,'    this.heldFlows.push(-1)\n','    this.heldFlows.push(FLOW_LOCAL)\n'),
})
C=sorted(glob.glob(W+'/tests/cases/*result_payload*.ts')+glob.glob(W+'/tests/cases/*arena_payload*.ts')+glob.glob(W+'/tests/cases/mem_*.ts'))
C=sorted(set(C))+sorted(glob.glob(W+'/tests/link/mem_result_payload*/main.ts'))
def sh(a,cwd=W): return subprocess.run(a,cwd=cwd,capture_output=True,text=True,timeout=400)
def key(p): return os.path.basename(os.path.dirname(p)) if p.endswith('/main.ts') else os.path.basename(p)[:-3]
def run(n,tag):
    res={}
    for p in C:
        o=f'{S}/sv/c6/{tag}/{key(p)}'; os.makedirs(o,exist_ok=True)
        for f in glob.glob(o+'/*'): os.remove(f)
        r=sh([n,p,'--allow-panics','-o',o+'/','--emit-arena',o+'/a.json'])
        ll=''.join(open(f).read() for f in sorted(glob.glob(o+'/*.ll')))
        aj=open(o+'/a.json').read() if os.path.exists(o+'/a.json') and r.returncode==0 else ''
        res[key(p)]=(r.returncode,ll,aj if (p.endswith('.ts') and os.path.exists(p[:-3]+'.arena')) or 'confined' in p or 'holder' in p else '')
    return res
def one(k):
    f,a,b=M[k]; t=txt[f]
    if t.count(a)!=1: return f'== {k} PATTERN {t.count(a)}'
    d=f'{S}/mut6/{k}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d+'/build'); shutil.copytree(W+'/src',d+'/src')
    for x in('std','runtime','scripts','package.json','node_modules'): os.symlink(W+'/'+x,d+'/'+x)
    open(d+'/src/analysis/'+f,'w').write(t.replace(a,b))
    p=sh([W+'/build/nish','src/compile.ts','--allow-panics','--link',d+'/build/nish','--profile','debug'],d)
    if p.returncode: return f'== {k} BUILD FAILED '+(p.stdout+p.stderr)[:300]
    r=run(d+'/build/nish',k); out=[x+('(rc)' if r[x][0]!=base[x][0] else '') for x in r if r[x]!=base[x]]
    if k not in ('clause','cf_outl','o_answer','cf_visit','cf_prop','cf_loop','w_region','w_argv','w_tasks','w_fills'): shutil.rmtree(d,ignore_errors=True)
    return f'== {k} {"SURVIVES" if not out else len(out)} '+' '.join(out)[:200]
for k in ('cf_outl','cf_prop','cf_visit','w_fills','h_listing'): M.pop(k,None)
M['w_region']=(A,'      !this.feedsTasks &&\n      !this.usesRegion\n    )','      !this.feedsTasks\n    )')
M['o_recv']=(E,'    if (callee.owner !== null && (receiver === null || !this.isOld(this.readSource(receiver)))) {\n      return false\n    }\n','')
M['h_slice']=(E,'if (!copies || arrayMethodOf(above) !== "slice") {','if (!copies) {')
M['h_method']=(E,'if (method === "push" || method === "join" || method === "indexOf" || method === "includes") {','if (method !== "pop") {')
M.pop('o_recv',None); M.pop('o_ctorold',None)
if __name__=='__main__':
    base=run(S+'/dbg3d/build/nish','base')
    print('base rc!=0',[x for x in base if base[x][0]])
    with ThreadPoolExecutor(3) as ex:
        for l in ex.map(one,sys.argv[1:] or list(M)): print(l,flush=True)
