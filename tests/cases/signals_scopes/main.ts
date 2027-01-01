// std/signals: a scope frees what was made inside it, scopes left out of order are
// refused, and slots are reused.
import { Effect, Ref, Rt, Scope, Signal, signal, Store, TextBuf } from 'nish/signals'
import { Suite } from 'nish/testing'

const SUITE = new Array<Suite | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

// One context for every case: signals to read, refs to chain, a count of runs.
class Cx {
  rt: Rt
  a: Signal<i32>
  b: Signal<i32>
  on: Signal<boolean>
  chain: Ref<i32> | null = null
  inner: Effect | null = null
  made: Signal<i32> | null = null
  runs: i32 = 0
  seen: i32 = 0
  wrote: boolean = false

  constructor(rt: Rt) {
    this.rt = rt
    this.a = signal(rt, 1)
    this.b = signal(rt, 10)
    this.on = signal(rt, true)
  }
}

const STORES = new Array<Store<Cx> | null>(2)

const updateFirst = (_rt: Rt, n: i32): boolean => {
  const s = STORES[0]
  return s === null ? false : s.update(n)
}

const refOf = (r: Ref<i32> | null): i32 => (r === null ? 0 : r.get())

const bump = (n: i32): i32 => (n < 1000000000 ? n + 1 : n)

// The proof a package's `+` needs: both sides bounded here, on locals.
const plus = (a: i32, b: i32): i32 => (a >= 0 && a < 1000 && b >= 0 && b < 1000 ? a + b : 0)

const branch = (c: Cx): i32 => (c.on.get() ? c.a.get() : c.b.get())

const see = (c: Cx): void => {
  c.runs = bump(c.runs)
  c.seen = refOf(c.chain)
}

const seeText = (c: Cx, out: TextBuf): void => out.i32(c.a.get())

// Disposes its own effect, then makes a node.
const quits = (c: Cx): void => {
  c.runs = bump(c.runs)
  const e = c.inner
  if (c.a.get() === 2 && e !== null) {
    c.wrote = e.dispose()
    c.made = signal(c.rt, 5)
  }
}

const scopes = (rt: Rt, s: Store<Cx>): void => {
  const first = new Scope(rt)
  first.enter()
  expect('an entered scope can be disposed', first.dispose())
  const second = new Scope(rt)
  second.enter()
  expect('its node is reused by the next', second.node === first.node)
  expect('and leaving it then answers false', !first.leave())
  const c = new Cx(rt)
  expect('without leaving the next one', second.leave() && second.dispose() && !c.a.ref.live())

  const outside = new Scope(rt)
  const within = new Scope(rt)
  outside.enter()
  within.enter()
  outside.dispose()
  expect('leaving into a disposed owner leaves no owner', within.leave() && rt.current === 0)
  within.dispose()

  const around = new Scope(rt)
  around.enter()
  const d = new Cx(rt)
  d.inner = s.effect(d, quits)
  around.leave()
  d.a.set(2)
  const made = d.made
  expect('an effect may dispose itself', d.wrote && d.runs === 2)
  expect('what it makes after that is its owner’s', made !== null && made.ref.live())
  expect('and goes with it', around.dispose() && made !== null && !made.ref.live())
}

const recycled = (rt: Rt, s: Store<Cx>): void => {
  const nodes = rt.flags.length
  let links = 0
  for (let i = 0; i < 1000; i = i + 1) {
    const scope = new Scope(rt)
    scope.enter()
    const c = new Cx(rt)
    c.chain = s.computedI32(c, branch)
    s.effect(c, see)
    s.computedStr(c, seeText).get()
    scope.leave()
    if (!scope.dispose() || scope.dispose()) {
      expect('a scope is disposed once', false)
    }
    if (i === 0) {
      links = rt.linkDep.length
    }
  }
  expect('1000 scopes use the nodes of one', rt.flags.length <= plus(nodes, 7))
  expect('and the links of one', rt.linkDep.length === links)
}

export const main = (): i32 => {
  const t = new Suite('signals_scopes')
  SUITE[0] = t
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(updateFirst))
  STORES[0] = s
  scopes(rt, s)
  recycled(rt, s)
  return t.done()
}
