// std/signals: the order and lifetime of what an effect, a scope or a text
// writer does to the graph that is running it. Most of these once looped for
// ever, ran an effect its owner was about to free, or lost a value.
import { Effect, Ref, Rt, Scope, Signal, signal, Store, TextBuf } from 'nish/signals'
import { Suite } from 'nish/testing'

const SUITE = new Array<Suite | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

class Cx {
  rt: Rt
  store: Store<Cx>
  a: Signal<i32>
  b: Signal<i32>
  y: Signal<i32>
  z: Signal<f64>
  other: Cx | null = null
  num: Ref<i32> | null = null
  float: Ref<f64> | null = null
  text: Ref<TextBuf> | null = null
  effect: Effect | null = null
  scope: Scope | null = null
  runs: i32 = 0
  inner: i32 = 0
  ok: boolean = false

  constructor(rt: Rt, store: Store<Cx>) {
    this.rt = rt
    this.store = store
    const nil: i32 = 0
    this.a = signal(rt, nil)
    this.b = signal(rt, nil)
    this.y = signal(rt, nil)
    const none: f64 = 0
    this.z = signal(rt, none)
  }
}

const STORES = new Array<Store<Cx> | null>(2)

const updateFirst = (_rt: Rt, n: i32): boolean => {
  const s = STORES[0]
  return s === null ? false : s.update(n)
}

const updateSecond = (_rt: Rt, n: i32): boolean => {
  const s = STORES[1]
  return s === null ? false : s.update(n)
}

// A graph of its own, so one scenario's nodes never fill another's slots.
const first = (): Cx => {
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(updateFirst))
  STORES[0] = s
  return new Cx(rt, s)
}

const second = (): Cx => {
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(updateSecond))
  STORES[1] = s
  return new Cx(rt, s)
}

const bump = (n: i32): i32 => (n < 1000000000 ? n + 1 : n)

const list = (c: Cx, out: TextBuf): void => {
  for (let i: i32 = c.a.get(); i > 0; i = i - 1) {
    if (out.length > 0) {
      out.str(',')
    }
    out.str('a')
  }
}

const again = (c: Cx, out: TextBuf): void => {
  if (c.a.get() === 0) {
    out.str('ab')
    return
  }
  out.str('Z')
  const self = c.text
  if (self !== null) {
    out.text(self.get())
  }
}

const quote = (c: Cx, out: TextBuf): void => {
  const under = c.text
  out.str('<')
  if (under !== null) {
    out.text(under.get())
  }
  out.str('>')
}

const texts = (): void => {
  const c = first()
  const t = c.store.computedStr(c, list)
  c.a.set(1)
  expect('a writer that asks for the length starts from an empty text', t.get().toStr() === 'a')
  c.a.set(3)
  expect('and so does every later run', t.get().toStr() === 'a,a,a')

  const d = first()
  const self = d.store.computedStr(d, again)
  d.text = self
  expect('a text that reads itself starts out empty', self.get().toStr() === 'ab')
  d.a.set(1)
  expect('and then reads its last value, not what it has written', self.get().toStr() === 'Zab')

  const under = first()
  under.a.set(2)
  const top = new Cx(under.rt, under.store)
  top.text = under.store.computedStr(under, list)
  const quoted = under.store.computedStr(top, quote)
  expect('a text first read by another is written apart from it', quoted.get().toStr() === '<a,a>')
}

const leaf = (c: Cx): void => {
  c.inner = bump(c.inner)
}

const innerOnce = (c: Cx): void => {
  if (c.b.get() === 1 && c.a.peek() === 0) {
    c.a.set(1)
    c.store.effect(c, leaf)
  }
}

const outerOnce = (c: Cx): void => {
  c.a.get()
  c.runs = bump(c.runs)
  if (c.a.peek() === 0) {
    c.store.effect(c, innerOnce)
  }
}

const freedOwner = (): void => {
  const c = first()
  const e = c.store.effect(c, outerOnce)
  c.b.set(1)
  expect('an inner effect that re-runs its owner goes on', c.runs === 2 && c.inner === 1)
  expect('and what it makes after that ends with the owner', e.dispose())
}

const keeps = (c: Cx): void => {
  c.a.get()
  if (c.scope === null) {
    c.scope = new Scope(c.rt)
  }
}

const freedScope = (): void => {
  const c = first()
  c.store.effect(c, keeps)
  const kept = c.scope
  if (kept === null) {
    return
  }
  expect('a scope an effect made is entered from outside', kept.enter())
  c.a.set(2)
  const late = signal(c.rt, 1)
  expect('and once the re-run freed it there is nothing to leave', !kept.leave() && !kept.enter())
  expect('what is made next is live', late.ref.live())
  c.rt.close()
  expect('and ends with the graph', !late.ref.live())
}

const swaps = (c: Cx): void => {
  c.a.get()
  c.runs = bump(c.runs)
  const e = c.effect
  const s = c.scope
  if (e === null || s === null || c.runs !== 2) {
    return
  }
  const gone = e.dispose()
  const back = s.enter()
  const freed = s.dispose()
  const next = new Scope(c.rt)
  c.ok = gone && back && freed && next.dispose()
}

const ownScope = (): void => {
  const c = first()
  const s = new Scope(c.rt)
  c.scope = s
  s.enter()
  c.effect = c.store.effect(c, swaps)
  s.leave()
  c.a.set(2)
  expect('an effect may free itself, then enter and free the scope that held it', c.ok)
  const late = new Scope(c.rt)
  expect('and what is made after it can be freed', late.dispose())
}

const reads = (c: Cx): void => {
  c.a.get()
}

const child = (c: Cx): void => {
  c.a.get()
  c.y.get()
  c.inner = bump(c.inner)
}

const parent = (c: Cx): void => {
  c.runs = bump(c.runs)
  if (c.y.get() === 0) {
    c.store.effect(c, child)
  }
}

const reusedPlace = (): void => {
  const c = first()
  const one = c.store.effect(c, reads)
  const two = c.store.effect(c, reads)
  c.rt.begin()
  c.a.set(1)
  one.dispose()
  two.dispose()
  c.store.effect(c, parent)
  c.y.set(1)
  c.rt.end()
  expect('an effect in a freed slot waits its own turn, after its owner', c.runs === 2 && c.inner === 1)
}

const minus = (c: Cx): f64 => c.z.get() * -1.0

const zero = (): void => {
  const c = first()
  const m = c.store.computedF64(c, minus)
  expect('a first result of -0 keeps its sign', 1.0 / m.get() < 0.0)
}

const one = (_c: Cx): f64 => 1
const negativeZero = (_c: Cx): f64 => -0.0

// A computed in a freed place has no last value to be equal to: a first `-0`
// is kept although the place's cell holds the 0 it was made with.
const reusedCell = (): void => {
  const c = first()
  const a = c.store.computedF64(c, one)
  a.get()
  a.dispose()
  const b = c.store.computedF64(c, negativeZero)
  expect('a first -0 is kept in a place that was used before', 1.0 / b.get() < 0.0)
}

const plain = (c: Cx): i32 => c.b.get()

const readsOther = (c: Cx): void => {
  c.a.get()
  const o = c.other
  if (o !== null) {
    const r = o.num
    if (r !== null) {
      r.get()
    }
  }
}

const drivesOther = (c: Cx): void => {
  c.a.get()
  c.runs = bump(c.runs)
  const o = c.other
  if (o !== null) {
    o.a.set(bump(o.a.peek()))
  }
}

const writesOther = (c: Cx): i32 => {
  const o = c.other
  c.ok = o !== null && o.b.set(9)
  return c.a.get()
}

// Each graph knows only its own running node. These are what the guide says of
// two graphs that call into each other, not something a program should rest on.
const twoGraphs = (): void => {
  const c = first()
  const o = second()
  c.other = o
  o.other = c
  o.num = o.store.computedI32(o, plain)
  c.store.effect(c, readsOther)
  o.store.effect(o, drivesOther)
  expect('two graphs start', o.runs === 1)
  o.b.set(1)
  expect('a read of a graph inside its own running effect is that effect\'s', o.runs === 2)
  const w = c.store.computedI32(c, writesOther)
  w.get()
  expect('a computed is refused a write on its own graph only', c.ok && o.b.get() === 9)
}

export const main = (): i32 => {
  const t = new Suite('signals_regress')
  SUITE[0] = t
  texts()
  freedOwner()
  freedScope()
  ownScope()
  reusedPlace()
  zero()
  reusedCell()
  twoGraphs()
  return t.done()
}
