// Every spelling the signals API cannot use, with the code the compiler gives.
//   node docs/wp92-signals/refused.mjs [--compiler <nish>]
// Exits 1 when a spelling is refused by another code, or is accepted.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SIG = `class Sig {
  v: i32 = 3
  get(): i32 { return this.v }
}
`

const REF = `class Ref<T> {
  value: T
  constructor(value: T) { this.value = value }
}
class Box {
  gap: i32 = 0
  bindGap(r: Ref<i32>): Box {
    this.gap = r.value
    return this
  }
}
`

const TODO = `type Derive<C, T> = (ctx: C) => T
class Rt {
  links: i32[] = []
  track(d: i32): void { this.links.push(d) }
}
class Todo {
  n: i32 = 0
  rt: Rt
  constructor(rt: Rt) { this.rt = rt }
  get(): i32 {
    this.rt.track(1)
    return this.n
  }
}
class Slot {
  len: i32 = 0
  bytes: u8[]
  constructor() { this.bytes = new Array<u8>(64) }
  assign(s: string): void {
    const b = this.bytes
    for (let i = 0; i < s.length && i < b.length; i = i + 1) {
      b[i] = toU8(s.charCodeAt(i))
    }
    this.len = s.length
  }
}
const label = (t: Todo): string => \`item \${t.get()}\`
const other = (t: Todo): string => \`thing \${t.get()}\`
class Node {
  ctx: Todo
  fn: Derive<Todo, string>
  slot: Slot
  constructor(ctx: Todo, fn: Derive<Todo, string>) {
    this.ctx = ctx
    this.fn = fn
    this.slot = new Slot()
  }
}
`

const REFUSED = [
  {
    name: 'a value or a signal in one parameter',
    code: 'NL1053',
    source: `${SIG}const gap = (v: i32 | Sig): i32 => 1
export const main = (): i32 => gap(8)
`,
  },
  {
    name: 'overloads over a number and a string',
    code: 'NL1053',
    source: `function text(v: i32): i32
function text(v: string): i32
function text(v: i32 | string): i32 { return 1 }
export const main = (): i32 => text(8)
`,
  },
  {
    name: 'an f64 ref where an i32 ref is wanted',
    code: 'NL2117',
    source: `${REF}export const main = (): i32 => {
  const width = new Ref<f64>(toF64(8))
  return new Box().bindGap(width).gap
}
`,
  },
  {
    name: 'an inline function type on a method parameter',
    code: 'NL2338',
    source: `class T { n: i32 = 2 }
class Box {
  n: i32 = 0
  put(t: T, f: (t: T) => string): string { return f(t) }
}
const show = (t: T): string => \`n \${t.n}\`
export const main = (): i32 => {
  console.log(new Box().put(new T(), show))
  return 0
}
`,
  },
  {
    name: 'a method as a function reference',
    code: 'NL2732',
    source: `${SIG}type Run = () => i32
class H {
  f: Run
  constructor(f: Run) { this.f = f }
}
export const main = (): i32 => {
  const s = new Sig()
  const h = new H(s.get)
  return h.f()
}
`,
  },
  {
    name: 'an app held by a module constant',
    code: 'NL2026',
    source: `${SIG}const S: Sig = new Sig()
export const main = (): i32 => S.v
`,
  },
  {
    name: 'a store that extends a table',
    code: 'NL2278',
    source: `class Table {
  n: i32 = 0
  update(i: i32): boolean { return false }
}
class Store<C> extends Table {
  ctx: C[] = []
  update(i: i32): boolean { return i < this.ctx.length }
}
export const main = (): i32 => new Store<i32>().update(0) ? 1 : 0
`,
  },
  {
    name: 'explicit type arguments on a call',
    code: 'NL2303',
    source: `class Signal<T> {
  value: T
  constructor(value: T) { this.value = value }
}
const signal = <T>(value: T): Signal<T> => new Signal<T>(value)
export const main = (): i32 => signal<f64>(0).value > 1 ? 1 : 0
`,
  },
  {
    name: '`this` as a context before the last field is set',
    code: 'NL2161',
    source: `class Cell {
  app: App
  constructor(app: App) { this.app = app }
}
class App {
  n: i32 = 0
  ink: Cell
  constructor() { this.ink = new Cell(this) }
}
export const main = (): i32 => new App().ink.app.n
`,
  },
  {
    name: 'a runtime that closes with `using`',
    code: 'NL2393',
    source: `class Rt {
  open: boolean = true;
  [Symbol.dispose](): void { this.open = false }
}
export const main = (): i32 => {
  using rt = new Rt()
  return rt.open ? 0 : 1
}
`,
  },
  {
    name: 'JSX',
    code: 'NL0001',
    source: `export const main = (): i32 => {
  const a = <row gap={8}></row>
  return 0
}
`,
  },
  {
    name: 'a derivation that links, inside an arena block',
    code: 'NL2424',
    source: `${TODO}const update = (n: Node): void => {
  using a = arena()
  n.slot.assign(n.fn(n.ctx))
}
export const main = (): i32 => {
  const t = new Todo(new Rt())
  const one = new Node(t, label)
  const two = new Node(t, other)
  update(one)
  update(two)
  return one.slot.len
}
`,
  },
  {
    name: 'a string out of a region',
    code: 'NL2611',
    source: `import { enter, free, region, Region } from 'nish:region'
class Row {
  id: i32 = 7
}
const make = (): Row => new Row()
const label = (r: Row): string => \`row \${r.id}\`
export const main = (): i32 => {
  const r = region(make)
  const text = enter(r, label)
  free(r)
  return text.length
}
`,
  },
  {
    name: 'a derivation that links, inside a region',
    code: 'NL2615',
    source: `import { enter, free, regionWith, Region } from 'nish:region'
${TODO}const derive = (n: Node): Slot => {
  const s = new Slot()
  s.assign(n.fn(n.ctx))
  return s
}
const size = (s: Slot): i32 => s.len
export const main = (): i32 => {
  const t = new Todo(new Rt())
  const one = new Node(t, label)
  const two = new Node(t, other)
  const r = regionWith(one, derive)
  const q = regionWith(two, derive)
  const n = enter(r, size)
  free(r)
  free(q)
  return n
}
`,
  },
]

/** The first diagnostic of each case as the compiler at `nish` gives it: `{ name, want, code, message }`. */
export const refusals = (nish) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp92-refused-'))
  try {
    return REFUSED.map(({ name, code: want, source }) => {
      const file = path.join(dir, 'case.ts')
      fs.writeFileSync(file, source)
      const run = spawnSync(nish, ['--json', file, '-o', path.join(dir, 'case.ll')], {
        encoding: 'utf8',
        timeout: 60000,
      })
      const text = `${run.stdout ?? ''}${run.stderr ?? ''}`
      const line = text.split('\n').find((l) => l.startsWith('{') && l.includes('"error"'))
      const first = line ? JSON.parse(line) : { code: 'accepted', message: '' }
      return { name, want, code: first.code, message: first.message }
    })
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--compiler')
  const root = fileURLToPath(new URL('../..', import.meta.url))
  const nish = at > 0 ? process.argv[at + 1] : path.join(root, 'build/seed/bin/nish')
  const all = refusals(nish)
  for (const r of all) {
    console.log(`${r.code === r.want ? 'ok  ' : 'FAIL'} ${r.name}: ${r.code} ${r.message}`)
  }
  process.exitCode = all.every((r) => r.code === r.want) ? 0 : 1
}
