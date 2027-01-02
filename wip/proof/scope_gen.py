#!/usr/bin/env python3
"""scope_gen.py DIR: programs for the scope clause where only `!allocEscapes` holds. Each pairs a source (an
allocation the walk cannot follow: a local assigned twice) with a sink (somewhere older than the call)."""
import sys,os
d=sys.argv[1]; os.makedirs(d,exist_ok=True)
H='class Box {\n  v: string;\n  constructor(v: string) {\n    this.v = v;\n  }\n}\n'
SRC={ # type, body making `s`, empty value, reader of `q`
 'str':('string','let s: string = "none";\n  if (n > 2) {\n    s = `text number ${n} long enough`;\n  }','"none"','q.length'),
 'arr':('string[]','let s: string[] = [];\n  if (n > 2) {\n    s = [`text ${n}`];\n  }\n  s.push(`more ${n}`);','["none"]','q.join("-").length'),
 'obj':('Box','let s: Box = new Box("none");\n  if (n > 2) {\n    s = new Box(`text number ${n}`);\n  }','new Box("none")','q.v.length'),
 'res':('Result<string, number>','let s: Result<string, number> = Ok(`text number ${n}`);\n  s = n > 2 ? s : Ok("none");','Ok("none")','q.unwrapOr("").length'),
 'pay':('string','let s: string = "none";\n  const r = readFileSync("package.json");\n  if (r.isOk()) {\n    s = r.value;\n  }','"none"','q.length'),
}
SINK={ # extra decls, param list, store, setup in main, call args, values read back
 'push':('','into: T[]','into.push(s);','const into: T[] = [];','into','into'),
 'set':('','into: T[]','if (into.length > 0) {\n    into[0] = s;\n  }','const into: T[] = [E];','into','into'),
 'alias':('','into: T[]','const ys = into;\n  ys.push(s);','const into: T[] = [];','into','into'),
 'either':('','into: T[]','const own: T[] = [];\n  const ys = n > 1 ? into : own;\n  ys.push(s);','const into: T[] = [];','into','into'),
 'field':('class Slot {\n  f: T;\n  constructor(f: T) {\n    this.f = f;\n  }\n}\n','o: Slot','o.f = s;','const o = new Slot(E);','o','[o.f]'),
 'deep':('class Slot {\n  f: T[];\n  constructor() {\n    this.f = [];\n  }\n}\nclass Out {\n  i: Slot;\n  constructor() {\n    this.i = new Slot();\n  }\n}\n','o: Out','const t = o.i.f;\n  t.push(s);','const o = new Out();','o','o.i.f'),
 'callee':('const keep = (xs: T[], v: T): void => {\n  xs.push(v);\n};\n','into: T[]','keep(into, s);','const into: T[] = [];','into','into'),
 'calleelet':('const pass = (v: T, w: T, c: boolean): T => (c ? v : w);\n','into: T[]','const e: T = E;\n  let u = pass(s, e, n > 1);\n  if (n > 100) {\n    u = e;\n  }\n  into.push(u);','const into: T[] = [];','into','into'),
 'nested':('','into: T[][]','into.push([s]);','const into: T[][] = [];','into','(into.length > 0 ? into[into.length - 1] : [])'),
 'arrow':('','into: T[]','const z = s;\n  const ks = [1, 2];\n  ks.forEach((k) => {\n    into.push(z);\n  });'.replace('(k)','(_k)'),'const into: T[] = [];','into','into'),
 'fnval':('const keep = (xs: T[], v: T): void => {\n  xs.push(v);\n};\n','into: T[], f: (xs: T[], v: T) => void','f(into, s);','const into: T[] = [];','into, keep','into'),
 'map':('','m: Map<string, T>','m.set("k", s);','const m = new Map<string, T>();','m','[m.get("k") ?? E]'),
}
CALL='  for (let n = 0; n < 6; n++) {\n    t += act(%s, n);\n  }\n'
for sn,(T,mk,E,rd) in SRC.items():
  for kn,(dec,par,st,setup,arg,back) in SINK.items():
    f=lambda x:x.replace('T',T) if x else x
    sub=lambda x:__import__('re').sub(r'\bE\b',E,__import__('re').sub(r'\bT\b',T,x))
    body=f'''{H}{sub(dec)}
const act = ({sub(par)}, n: number): number => {{
  {mk}
  {sub(st)}
  return n;
}};

const churn = (n: number): number => {{
  let t = 0;
  for (let i = 0; i < n; i++) {{
    t += `other bytes ${{i}} over the freed ones`.length;
  }}
  return t;
}};

export const main = (): void => {{
  {sub(setup)}
  let t = 0;
{CALL%arg}  t += churn(50);
  const back: {T}[] = {sub(back)};
  for (const q of back) {{
    t += {rd};
  }}
  console.log(`${{t}}`);
}};
'''
    open(f'{d}/{sn}_{kn}.ts','w').write(body)
    if kn in('push','set','callee','alias'):   # method: the same store through `this`
      pass
  # through `this`
  open(f'{d}/{sn}_this.ts','w').write(f'''{H}class Keep {{
  xs: {T}[];
  constructor() {{
    this.xs = [];
  }}
  act(n: number): number {{
    {mk}
    this.xs.push(s);
    return n;
  }}
}}

export const main = (): void => {{
  const k = new Keep();
  let t = 0;
  for (let n = 0; n < 6; n++) {{
    t += k.act(n);
  }}
  for (const q of k.xs) {{
    t += {rd};
  }}
  console.log(`${{t}}`);
}};
''')
