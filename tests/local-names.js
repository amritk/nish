/**
 * The programs that hold the compiler to one rule: a local function is the
 * function its author wrote, whatever its name. `docs/security/codegen.md`,
 * CG-20, is what happens when an analysis forgets it: a local arrow called
 * `uncheckedGet` was read as the builtin, and a bounds check the program needed
 * was dropped.
 *
 * Every pass that knows a builtin knows it by a string in `src/`, so the names
 * to try are read from there, and a builtin added later is tried without being
 * listed here. Each name gets one function per entry of `SHAPES`, and the
 * same functions again with the local called `zz<name>`, which no pass knows.
 * The two must compile to the same IR.
 */
import fs from "node:fs"
import path from "node:path"

/** Names that TypeScript or Nish refuses for a local, so no program has them. */
const NOT_LOCAL_NAMES = new Set(
  (
    "Function Proxy Reflect Symbol arguments break class const continue debugger default do " +
    "else enum eval export extends false finally for function globalThis if implements import in " +
    "instanceof interface let new null package private protected public return static super " +
    "switch this throw true try typeof undefined var void while with yield await delete case catch"
  ).split(" ")
)

/**
 * One function each, around a local arrow called `name`. A shape is a place
 * where taking the call for a builtin would change the code: a length test the
 * call undoes, a guard the call does not end, a value that outlives the call.
 * No variable here has a name of its own that a builtin could also have.
 */
const SHAPES = [
  (name) => `(zt: i32[]): i32 => {
  const ${name} = (za: i32[], zi: i32): i32 => { za.pop(); return zi; };
  if (zt.length < 2) { return 0; }
  const zr = ${name}(zt, 0);
  return zr + zt[1];
}`,
  (name) => `(zt: i32[]): i32 => {
  const ${name} = (za: i32[], zi: i32, zv: i32): void => { za.pop(); };
  if (zt.length < 2) { return 0; }
  ${name}(zt, 0, 1);
  return zt[1];
}`,
  (name) => `(zt: i32[]): i32 => {
  const ${name} = (zi: i32): i32 => { zt.pop(); return zi + 5; };
  if (zt.length < 2) { return 0; }
  const zr = ${name}(0);
  return zr + zt[1];
}`,
  (name) => `(zb: ZBox): i32 => {
  const ${name} = (zi: i32): void => { zb.items.pop(); };
  let zs: i32 = 0;
  for (let zi: i32 = 0; zi < zb.items.length; zi++) { ${name}(zi); zs += zb.items[zi]; }
  return zs;
}`,
  (name) => `(zt: i32[], zi: i32): i32 => {
  const ${name} = (zc: i32): void => { console.log("ignored"); };
  if (zi < 0 || zi >= zt.length) { ${name}(3); }
  return zt[zi];
}`,
  (name) => `(zt: i32[], zi: i32): i32 => {
  const ${name} = (zm: string): void => { console.log(zm); };
  if (zi < 0 || zi >= zt.length) { ${name}("no"); }
  return zt[zi];
}`,
  (name) => `(): string[] => {
  const ${name} = (zm: string): string => zm + "!";
  const zo: string[] = [];
  for (let zi: i32 = 0; zi < 4; zi++) { zo.push(${name}(\`q\${zi}\`)); }
  return zo;
}`,
  (name) => `(zb: ZBox, zt: i32[]): i32 => {
  const ${name} = (za: i32[]): i32[] => za;
  const zl: i32[] = [1, 2, zt.length];
  zb.items = ${name}(zl);
  return zb.items.length;
}`,
  (name) => `(zn: i32): Result<i32, string> => {
  const ${name} = (zv: i32): Result<i32, string> => Ok(zv + 900);
  return ${name}(zn & 3);
}`,
  (name) => `(zb: ZBox): void => {
  const ${name} = (zc: ZBox): ZBox => { zb.items = zc.items; return zc; };
  const zd = new ZBox([1, 2, 3]);
  ${name}(zd);
}`,
  (name) => `(zx: f64): i32 => {
  const ${name} = (zv: f64): i32 => 2000000;
  const zl: i32[] = [1, 2, 3];
  const zi = ${name}(zx);
  if (zi < 0) { return 0; }
  return zl[zi & 3];
}`,
  (name) => `(zt: i32[], zu: i32[]): i32 => {
  const ${name} = (za: i32[], zc: i32[], zo: i32, zl: i32): i32 => { zc.pop(); za.push(1); return zl; };
  let zs: i32 = 0;
  for (let zi: i32 = 0; zi < zt.length; zi++) { zs += ${name}(zu, zt, 0, 1) + zt[zi]; }
  return zs;
}`,
  (name) => `(zb: ZBox): i32 => {
  const ${name} = (zm: string): string => { zb.text = zm; return zm; };
  for (let zi: i32 = 0; zi < 3; zi++) { const zr = ${name}(\`v\${zi}\`); if (zr.length > 9) { return 1; } }
  return zb.text.length;
}`,
]

/** Every string literal of the compiler's source that could be a local's name. */
export const namesInCompiler = (root) => {
  const src = path.join(root, "src")
  const names = new Set()
  for (const file of fs.readdirSync(src, { recursive: true })) {
    if (file.endsWith(".ts")) {
      const text = fs.readFileSync(path.join(src, file), "utf8")
      for (const [, name] of text.matchAll(/"([A-Za-z_][A-Za-z0-9_]*)"/g)) {
        names.add(name)
      }
    }
  }
  return [...names].filter((name) => !NOT_LOCAL_NAMES.has(name)).sort()
}

/** One module with every shape for every name, the local called `prefix + name`. */
export const localNamesModule = (names, prefix) =>
  [
    'class ZBox { items: i32[]; text: string = ""; constructor(items: i32[]) { this.items = items; } }',
    ...names.flatMap((name, n) =>
      SHAPES.map((shape, s) => `export const zf${n}_${s} = ${shape(prefix + name)};`)
    ),
    "",
  ].join("\n")

/**
 * The names whose functions differ between the two modules' IR, each with the
 * first line that does. `ir` is the module with the names, `twin` the one with
 * `zz` before them.
 */
export const namesThatDiffer = (names, ir, twin) => {
  const functionsOf = (text) => {
    const found = new Map()
    for (const [body, symbol] of text.matchAll(/^define [^@]*@"?(zf\d+_\d+)\b[\s\S]*?^}$/gm)) {
      found.set(symbol, (found.get(symbol) ?? "") + body)
    }
    return found
  }
  const mine = functionsOf(ir)
  const theirs = functionsOf(twin)
  const wrong = []
  names.forEach((name, n) => {
    for (let s = 0; s < SHAPES.length; s++) {
      const got = mine.get(`zf${n}_${s}`)
      const want = theirs.get(`zf${n}_${s}`)?.replaceAll(`zz${name}`, name)
      if (got === undefined || got !== want) {
        const lines = (want ?? "").split("\n")
        const at = (got ?? "").split("\n").findIndex((line, i) => line !== lines[i])
        wrong.push(`${name}, shape ${s}: ${(got ?? "no such function").split("\n")[at] ?? "a shorter body"}`)
      }
    }
  })
  return wrong
}
