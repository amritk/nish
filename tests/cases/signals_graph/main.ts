// std/signals: cut-off, dependencies that change from run to run, nested walks,
// batches, and what a read made straight after a write answers.
import { Handler, Ref, Rt, Signal, signal, Store } from 'nish/signals'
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
  other: Ref<i32> | null = null
  hook: Handler | null = null
  runs: i32 = 0
  seen: i32 = 0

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

const parity = (c: Cx): i32 => c.a.get() & 1

const chained = (c: Cx): i32 => plus(refOf(c.chain), 1)

const both = (c: Cx): i32 => plus(refOf(c.chain), refOf(c.other))

const branch = (c: Cx): i32 => (c.on.get() ? c.a.get() : c.b.get())

const readsButAnswersZero = (c: Cx): i32 => {
  c.a.get()
  refOf(c.chain)
  return 0
}

const see = (c: Cx): void => {
  c.runs = bump(c.runs)
  c.seen = refOf(c.chain)
}

const readB = (c: Cx): void => {
  c.seen = c.b.get()
}

const fires = (c: Cx): void => {
  c.runs = bump(c.runs)
  const h = c.hook
  if (h !== null) {
    h.fire()
  }
}

const twoWrites = (c: Cx): void => {
  c.a.set(plus(c.a.peek(), 1))
  c.b.set(plus(c.b.peek(), 1))
}

const sum = (c: Cx): void => {
  c.runs = bump(c.runs)
  c.seen = plus(c.a.get(), c.b.get())
}

const cutOff = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.chain = s.computedI32(c, parity)
  const e = s.effect(c, see)
  expect('an effect runs when it is made', c.runs === 1 && c.seen === 1)
  c.a.set(1)
  expect('an unchanged write runs nothing', c.runs === 1)
  c.a.set(3)
  expect('a computed whose value did not change stops the wave', c.runs === 1)
  c.a.set(4)
  expect('a changed one runs the effect once', c.runs === 2 && c.seen === 0)
  expect('an effect is disposed once', e.dispose() && !e.dispose())
  c.a.set(5)
  expect('and never runs again', c.runs === 2)
}

const dynamicDeps = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.chain = s.computedI32(c, branch)
  s.effect(c, see)
  c.on.set(false)
  expect('a run reads the other branch', c.seen === 10 && c.runs === 2)
  c.a.set(2)
  expect('a dep the last run did not read is dropped', c.runs === 2)
}

const chainOf = (rt: Rt, s: Store<Cx>, from: Ref<i32>, n: i32): Ref<i32> => {
  let r = from
  for (let i = 0; i < n; i = i + 1) {
    const next = new Cx(rt)
    next.chain = r
    r = s.computedI32(next, chained)
  }
  return r
}

// `both` first reads a short chain, which is settled from inside the walk
// that is settling the long one.
const nestedWalk = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  const top = new Cx(rt)
  top.chain = chainOf(rt, s, s.computedI32(c, branch), 6)
  top.other = chainOf(rt, s, s.computedI32(c, branch), 6)
  const last = new Cx(rt)
  last.chain = s.computedI32(top, both)
  s.effect(last, see)
  expect('two chains of 6 add up', last.seen === 14)
  c.a.set(5)
  expect('and settle once after a write', last.seen === 22 && last.runs === 2)
}

// Settling `mid` settles a chain of its own while the walk above it still has
// siblings to visit: a walk that overwrote the other's stack would miss them.
const walkInWalk = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  const source = s.computedI32(c, branch)
  c.chain = chainOf(rt, s, source, 6)
  const mid = s.computedI32(c, readsButAnswersZero)
  const top = new Cx(rt)
  top.chain = chainOf(rt, s, mid, 3)
  top.other = chainOf(rt, s, source, 2)
  const last = new Cx(rt)
  last.chain = s.computedI32(top, both)
  s.effect(last, see)
  expect('an unchanged chain beside a changed one', last.seen === 6)
  c.a.set(5)
  expect('does not hide the change', last.seen === 10 && last.runs === 2)
}

const batches = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  s.effect(c, sum)
  const h = s.handler(c, twoWrites)
  expect('a handler fires', h.fire())
  expect('and its two writes run the effect once', c.runs === 2 && c.seen === 13)
  h.dispose()
  expect('a disposed handler answers false', !h.fire() && c.runs === 2)
}

const directReads = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  s.effect(c, sum)
  expect('an unchanged write runs no direct reader', c.a.set(1) && c.runs === 1)
  rt.begin()
  c.a.set(2)
  c.a.set(1)
  rt.end()
  expect('one taken back inside a batch still does', c.runs === 2 && c.seen === 11)
}

const handlerReads = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.hook = s.handler(c, readB)
  s.effect(c, fires)
  c.b.set(11)
  expect('a handler fired by an effect adds no dep to it', c.runs === 1)
}

export const main = (): i32 => {
  const t = new Suite('signals_graph')
  SUITE[0] = t
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(updateFirst))
  STORES[0] = s
  cutOff(rt, s)
  dynamicDeps(rt, s)
  nestedWalk(rt, s)
  walkInWalk(rt, s)
  batches(rt, s)
  directReads(rt, s)
  handlerReads(rt, s)
  return t.done()
}
