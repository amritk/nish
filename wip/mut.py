"""mut.py OUT NAME... : a debug compiler per mutant of src/ in the current tree, built by the seed, 2 at a time."""
import sys,os,shutil,subprocess
from concurrent.futures import ThreadPoolExecutor
W='/home/user/nish'; E='escape.ts'; A='attributes.ts'
CF='this.contained && this.returnsScalar && !this.handsArgv && !this.feedsTasks && !this.usesRegion'
def cf(drop): assert drop in CF; return (A,'return '+CF,'return '+CF.replace(drop,'').strip(' &'))
M={
'm_roots':(A,'ownBody && !opts.holdsRoots && rootsHoldNoPointer','ownBody && rootsHoldNoPointer'),
'm_params':(A,'!opts.holdsRoots && rootsHoldNoPointer(program, table, sig)','!opts.holdsRoots'),
'm_scalar':cf(' && this.returnsScalar'),'m_argv':cf(' && !this.handsArgv'),
'm_tasks':cf(' && !this.feedsTasks'),'m_region':cf(' && !this.usesRegion'),
'res_slot_ok':(E,'(ok === T_VOID || holdsNoPointerSlot(program, table, ok)) &&','ok >= 0 &&'),
'res_slot_err':(E,'holdsNoPointerSlot(program, table, table.errOf(inner))','table.errOf(inner) >= 0'),
'm_relied':(E,'    if (this.reliedOn < depth) {\n      flow = -1\n    }\n',''),
'o_cond':(E,'this.answersOld(call.children[1]) && this.answersOld(call.children[2])','this.answersOld(call.children[1]) || this.answersOld(call.children[2])'),
'o_args':(E,'if (program.nodeTypes[arg.id] !== T_STRING && !this.isOld(this.readSource(arg))) {','if (arg.id < 0) {'),
'o_fresh':(E,'g === null || g.returnsFreshPayload) {','g === null) {'),
's_escape':(A,'|| !f.allocEscapes) && f.fillsParam','|| true) && f.fillsParam'),
'h_slice':(E,'if (!copies || arrayMethodOf(above) !== "slice") {','if (!copies) {'),
'h_method':(E,'if (method === "push" || method === "join" || method === "indexOf" || method === "includes") {','if (method !== "pop") {'),
}
def one(a):
    o,k=a; f,x,y=M[k]; t=open(f'{W}/src/analysis/{f}').read()
    if t.count(x)!=1: return f'{k}: PATTERN {t.count(x)}'
    d=f'{o}/{k}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d+'/build'); shutil.copytree(W+'/src',d+'/src')
    for n in('std','runtime','scripts','package.json','node_modules'): os.symlink(f'{W}/{n}',f'{d}/{n}')
    open(f'{d}/src/analysis/{f}','w').write(t.replace(x,y))
    p=subprocess.run([W+'/build/seed/bin/nish','src/compile.ts','--allow-panics','--link',d+'/build/nish','--profile','debug'],cwd=d,capture_output=True,text=True)
    return f'{k}: '+('built' if p.returncode==0 else 'FAILED '+(p.stdout+p.stderr)[:300])
with ThreadPoolExecutor(3) as ex:
    for l in ex.map(one,[(sys.argv[1],k) for k in (sys.argv[2:] or M)]): print(l,flush=True)
