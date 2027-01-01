// std/signals: one check for each guard in the graph that no other case fails
// without. Every scenario has a graph of its own, so its first computed, text
// and handler sit in slot 0, where a refused creator would land.
import { Effect, Handler, Ref, Rt, Scope, Signal, signal, Store, Text, TextBuf } from 'nish/signals'
import { Suite } from 'nish/testing'

const SUITE = new Array<Suite | null>(1)
const STORE = new Array<Store<Cx> | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

const update = (_rt: Rt, n: i32): boolean => {
  const s = STORE[0]
  return s === null ? false : s.update(n)
}

const bump = (n: i32): i32 => (n < 1000000000 ? n + 1 : n)

class Cx {
  rt: Rt
  store: Store<Cx>
  a: Signal<i32>
  b: Signal<i32>
  m: Signal<i32>
  y: Signal<i32>
  z: Signal<i32>
  on: Signal<boolean>
  num: Ref<i32> | null = null
  effect: Effect | null = null
  scope: Scope | null = null
  runs: i32 = 0
  more: i32 = 0
  ok: boolean = false

  constructor() {
    const rt = new Rt()
    const s = new Store<Cx>(rt, rt.addStore(update))
    STORE[0] = s
    this.rt = rt
    this.store = s
    const nil: i32 = 0
    this.a = signal(rt, nil)
    this.b = signal(rt, nil)
    this.m = signal(rt, nil)
    this.y = signal(rt, nil)
    this.z = signal(rt, nil)
    this.on = signal(rt, false)
  }
}

const readA = (c: Cx): i32 => {
  c.more = bump(c.more)
  return c.a.get()
}

const parity = (c: Cx): i32 => c.a.get() & 1

const writeA = (c: Cx, out: TextBuf): void => {
  out.i32(c.a.get())
}

const nothing = (c: Cx, out: TextBuf): void => {
  out.i32(c.b.peek())
}

const count = (c: Cx): void => {
  c.runs = bump(c.runs)
}

const onZ = (c: Cx): void => {
  c.z.get()
  c.runs = bump(c.runs)
}

const onMany = (c: Cx): void => {
  c.z.get()
  c.y.get()
  c.b.get()
  c.on.get()
}

const freesM = (c: Cx): void => {
  c.a.get()
  c.m.get()
  c.m.dispose()
}

// A signal freed by the effect that read it last takes that effect's last link
// with it, and the freed links beside it belong to other effects.
const freedInside = (): void => {
  const c = new Cx()
  c.store.effect(c, onZ)
  const two = c.store.effect(c, onMany)
  two.dispose()
  c.store.effect(c, onZ)
  c.store.effect(c, freesM)
  c.runs = 0
  c.z.set(1)
  expect('an effect that frees what it read last leaves the others alone', c.runs === 2)
}

const scopeOrder = (): void => {
  const c = new Cx()
  const s = new Scope(c.rt)
  s.enter()
  const a = signal(c.rt, 1)
  const b = signal(c.rt, 2)
  const d = signal(c.rt, 3)
  s.leave()
  b.dispose()
  d.dispose()
  s.dispose()
  expect('a scope still frees its first after its middle and last are gone', !a.ref.live())
}

const onNum = (c: Cx): void => {
  const r = c.num
  if (r !== null) {
    r.get()
    c.runs = bump(c.runs)
  }
}

const equalStops = (): void => {
  const c = new Cx()
  c.a.set(1)
  c.num = c.store.computedI32(c, parity)
  c.store.effect(c, onNum)
  c.store.effect(c, onNum)
  c.a.set(3)
  expect('an equal computed runs none of its two readers', c.runs === 2)
}

class Doc {
  text: Text
  seen: Ref<TextBuf> | null = null
  runs: i32 = 0

  constructor(text: Text) {
    this.text = text
  }
}

const DOCS = new Array<Store<Doc> | null>(1)

const updateDoc = (_rt: Rt, n: i32): boolean => {
  const s = DOCS[0]
  return s === null ? false : s.update(n)
}

const onDoc = (d: Doc): void => {
  d.text.get()
  d.runs = bump(d.runs)
}

const cutTail = (): void => {
  const rt = new Rt()
  const s = new Store<Doc>(rt, rt.addStore(updateDoc))
  DOCS[0] = s
  const d = new Doc(new Text(rt, 'abc'))
  s.effect(d, onDoc)
  d.text.splice(2, 3, '')
  expect('a splice that only cuts the end is a change', d.runs === 2 && d.text.get().toStr() === 'ab')
}

const entersScope = (c: Cx): i32 => {
  const s = c.scope
  c.ok = s !== null && !s.enter()
  return c.a.get()
}

const leavesScope = (c: Cx): i32 => {
  const s = c.scope
  c.ok = s !== null && !s.leave()
  return c.a.get()
}

const scopeInComputed = (): void => {
  const c = new Cx()
  const s = new Scope(c.rt)
  c.scope = s
  c.store.computedI32(c, entersScope).get()
  expect('a computed may not enter a scope', c.ok)
  s.enter()
  c.store.computedI32(c, leavesScope).get()
  expect('nor leave one', c.ok && s.leave())
}

const ten = (_c: Cx): i32 => 10

const makesI32 = (c: Cx): i32 => {
  c.store.computedI32(c, ten)
  return c.a.get()
}

const makesStr = (c: Cx): i32 => {
  c.store.computedStr(c, nothing)
  return c.a.get()
}

const addsMore = (c: Cx): void => {
  c.more = bump(c.more)
}

const makesHandler = (c: Cx): i32 => {
  c.store.handler(c, addsMore)
  return c.a.get()
}

const makesEffect = (c: Cx): i32 => {
  c.store.effect(c, count)
  return c.a.get()
}

const createInComputed = (): void => {
  const c = new Cx()
  const first = c.store.computedI32(c, readA)
  c.store.computedI32(c, makesI32).get()
  c.a.set(5)
  expect('a computed made inside one takes no other computed\'s place', first.get() === 5)

  const d = new Cx()
  d.a.set(7)
  const text = d.store.computedStr(d, writeA)
  d.store.computedI32(d, makesStr).get()
  d.a.set(8)
  expect('nor a text any other text\'s', text.get().toStr() === '8')
  d.store.computedI32(d, makesStr).get()
  expect('nor the bytes of one that is up to date', text.get().toStr() === '8')

  const e = new Cx()
  const h = e.store.handler(e, count)
  e.store.computedI32(e, makesHandler).get()
  expect('nor a handler any other handler\'s', h.fire() && e.runs === 1 && e.more === 0)

  const f = new Cx()
  const free = signal(f.rt, 1)
  const r = f.store.computedI32(f, makesEffect)
  r.get()
  expect('and an effect made there never runs, and frees nothing', f.runs === 0 && free.ref.live() && f.a.ref.live())
}

const storeZero = (): void => {
  const c = new Cx()
  const s = new Store<Cx>(c.rt, 0)
  expect('store 0 is nobody\'s, so it makes nothing live', !s.computedI32(c, ten).live())
  expect('and its handlers do not fire', !s.handler(c, count).fire() && c.runs === 0)
}

const scopes = (): void => {
  const c = new Cx()
  const s = new Scope(c.rt)
  const once = s.enter()
  const left = s.leave()
  expect('a scope is entered again once it was left', once && left && s.enter() && s.leave())

  const a = new Scope(c.rt)
  const b = new Scope(c.rt)
  b.enter()
  a.enter()
  a.dispose()
  b.leave()
  const x = signal(c.rt, 1)
  b.dispose()
  expect('leaving the outer scope passes over a disposed inner one', x.ref.live())
}

const entersOnly = (c: Cx): void => {
  const s = c.scope
  if (s !== null) {
    s.enter()
  }
}

const leftOpen = (): void => {
  const c = new Cx()
  const s = new Scope(c.rt)
  c.scope = s
  c.store.handler(c, entersOnly).fire()
  const x = signal(c.rt, 1)
  s.dispose()
  expect('a handler that ends leaves the scope it entered', x.ref.live())
}

const unwatched = (): void => {
  const c = new Cx()
  const r = c.store.computedI32(c, readA)
  c.num = r
  const e = c.store.effect(c, onNum)
  e.dispose()
  r.get()
  expect('a computed nobody reads lets go of what it read, and derives anew', c.more === 2)
}

const onA = (c: Cx): void => {
  c.a.get()
  c.runs = bump(c.runs)
}

const nested = (): void => {
  const c = new Cx()
  c.store.effect(c, onA)
  c.rt.begin()
  c.rt.begin()
  c.rt.end()
  c.a.set(2)
  expect('an inner end leaves the outer batch open', c.runs === 1)
  c.rt.end()
  expect('and the outer end runs it', c.runs === 2)
}

class Line {
  n: Signal<i32>
  text: Ref<TextBuf> | null = null
  runs: i32 = 0

  constructor(n: Signal<i32>) {
    this.n = n
  }
}

const LINES = new Array<Store<Line> | null>(1)

const updateLine = (_rt: Rt, n: i32): boolean => {
  const s = LINES[0]
  return s === null ? false : s.update(n)
}

const digits = (l: Line, out: TextBuf): void => {
  out.i32(l.n.get())
}

const onLine = (l: Line): void => {
  const t = l.text
  if (t !== null) {
    t.get()
    l.runs = bump(l.runs)
  }
}

const shorter = (): void => {
  const rt = new Rt()
  const s = new Store<Line>(rt, rt.addStore(updateLine))
  LINES[0] = s
  const start: i32 = 10
  const n = signal(rt, start)
  const l = new Line(n)
  l.text = s.computedStr(l, digits)
  s.effect(l, onLine)
  n.set(1)
  expect('a text that became its own beginning is a change', l.runs === 2)
  n.set(2)
  expect('and so is another text of its length', l.runs === 3)
}

const buffers = (): void => {
  const b = new TextBuf()
  const f: f64 = 1.5
  b.str('x=')
  b.f64(f)
  expect('f64 writes after what is there', b.toStr() === 'x=1.5')
  const t = new Text(new Rt(), 'abc')
  t.set('a')
  expect('byte reads 0 past the end, where an older text was longer', t.get().byte(2) === 0 && t.get().byte(0) === 97)
}

const peeks = (c: Cx): void => {
  const r = c.num
  if (r !== null) {
    r.peek()
  }
  c.b.peek()
  c.runs = bump(c.runs)
}

const peeking = (): void => {
  const c = new Cx()
  const r = c.store.computedI32(c, readA)
  c.num = r
  c.store.effect(c, peeks)
  c.b.set(1)
  expect('a signal an effect peeks at does not run it', c.runs === 1)
  c.a.set(1)
  expect('nor does a computed', c.runs === 1)
  r.get()
  c.a.set(5)
  expect('and a peek is up to date', r.peek() === 5)
}

const swapped = (c: Cx): i32 => {
  if (c.on.get()) {
    const b = c.b.get()
    c.a.get()
    return b
  }
  c.a.get()
  return c.b.get()
}

const swappedEffect = (c: Cx): void => {
  swapped(c)
  c.runs = bump(c.runs)
}

const reordered = (): void => {
  const c = new Cx()
  const r = c.store.computedI32(c, swapped)
  r.get()
  c.on.set(true)
  r.get()
  c.b.set(4)
  expect('a computed that read in another order still follows both', r.get() === 4)

  // In a graph of its own: a run of either kind would tell the other's reads apart.
  const d = new Cx()
  d.store.effect(d, swappedEffect)
  d.on.set(true)
  d.runs = 0
  d.b.set(4)
  expect('and so does an effect', d.runs === 1)
  d.a.set(4)
  expect('down to the last it read', d.runs === 2)
}

const onM = (c: Cx): void => {
  c.m.get()
  c.runs = bump(c.runs)
}

const freesOther = (c: Cx): void => {
  c.a.get()
  const e = c.effect
  if (e !== null) {
    e.dispose()
  }
}

const freed = (): void => {
  const c = new Cx()
  c.store.effect(c, onM)
  c.m.dispose()
  const n = signal(c.rt, 0)
  n.set(6)
  expect('a signal in a freed one\'s place has none of its readers', c.runs === 1)

  const d = new Cx()
  d.store.effect(d, freesOther)
  d.effect = d.store.effect(d, onA)
  d.a.set(1)
  expect('an effect freed while it waits does not run', d.runs === 1)
}

const foreign = (): void => {
  const c = new Cx()
  const other = new Store<Cx>(c.rt, c.rt.addStore(update))
  const mine = c.store.computedI32(c, readA)
  other.computedI32(c, ten)
  expect('a store updates no node of another store', !other.update(mine.node) && !other.update(c.a.ref.node))
  expect('and it did not run', c.more === 0)
}

export const main = (): i32 => {
  const t = new Suite('signals_guards')
  SUITE[0] = t
  freedInside()
  scopeOrder()
  equalStops()
  cutTail()
  scopeInComputed()
  createInComputed()
  storeZero()
  scopes()
  leftOpen()
  unwatched()
  nested()
  shorter()
  buffers()
  peeking()
  reordered()
  freed()
  foreign()
  return t.done()
}
