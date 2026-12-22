// std/signals: effects made inside effects, effects that write, and effects ended
// while they run.
import { Effect, Ref, Rt, Scope, Signal, signal, Store } from 'nish/signals'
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
  store: Store<Cx> | null = null
  inner: Effect | null = null
  made: Signal<i32> | null = null
  runs: i32 = 0
  innerRuns: i32 = 0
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

const both = (c: Cx): i32 => plus(refOf(c.chain), refOf(c.other))

const branch = (c: Cx): i32 => (c.on.get() ? c.a.get() : c.b.get())

const count = (c: Cx): void => {
  c.a.get()
  c.innerRuns = bump(c.innerRuns)
}

const outer = (c: Cx): void => {
  c.runs = bump(c.runs)
  c.on.get()
  const s = c.store
  if (s !== null) {
    c.inner = s.effect(c, count)
  }
}

const readB = (c: Cx): void => {
  c.seen = c.b.get()
}

// Disposes the effect that is running around this one.
const quitsOuter = (c: Cx): void => {
  const e = c.inner
  if (c.b.get() === 20 && e !== null) {
    c.wrote = e.dispose()
  }
}

// Ends inside the effect it makes, then makes a signal.
const endedByNested = (c: Cx): void => {
  const s = c.store
  if (c.a.get() === 2 && s !== null) {
    s.effect(c, quitsOuter)
    c.made = signal(c.rt, 5)
  }
}

// Ends inside an effect its write runs, which it does not own, then makes a signal.
const endedByWrite = (c: Cx): void => {
  if (c.a.get() === 2) {
    c.b.set(20)
    c.made = signal(c.rt, 5)
  }
}

// Reads `a`, then makes the inner effect that writes it.
const readsThenNests = (c: Cx): void => {
  c.runs = bump(c.runs)
  c.seen = c.a.get()
  const s = c.store
  if (s !== null) {
    s.effect(c, writesA)
  }
}

const writesA = (c: Cx): void => {
  c.a.set(c.b.get())
}

// Each of these stops at 20 runs, so a rule that is broken fails and does not hang.
const next = (x: Signal<i32>): boolean => x.set(plus(x.peek(), 1))

const again = (c: Cx): boolean => {
  c.runs = bump(c.runs)
  return c.runs < 20
}

// Makes a reader of `a`, then writes `a`, and does the same with its own `b`.
const readsAndWrites = (c: Cx): void => {
  const s = c.store
  if (again(c) && s !== null) {
    s.effect(c, count)
    next(c.a)
    c.b.get()
    next(c.b)
  }
}

// Writes what it reads itself, and leaves an inner effect on `b`.
const writesItsOwn = (c: Cx): void => {
  const s = c.store
  if (again(c) && s !== null) {
    s.effect(c, readB)
    c.a.get()
    next(c.a)
  }
}

// Reads `a` through computeds, then writes it.
const writesBelow = (c: Cx): void => {
  if (again(c)) {
    c.seen = refOf(c.chain)
    next(c.a)
  }
}

const nested = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.store = s
  s.effect(c, outer)
  const old = c.inner
  c.a.set(2)
  expect('an inner effect runs alone', c.runs === 1 && c.innerRuns === 2)
  rt.begin()
  c.a.set(3)
  c.on.set(false)
  rt.end()
  expect('the outer one runs first and replaces the inner', c.runs === 2 && c.innerRuns === 3)
  expect('which disposed the old inner effect', old !== null && !old.dispose())
}

const writtenWhileRunning = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.store = s
  const e = s.effect(c, readsThenNests)
  expect('a write an effect’s own child makes does not run it again', c.runs === 1 && c.seen === 1 && c.a.get() === 10)
  c.a.set(5)
  expect('and the next change does', c.runs === 2 && c.seen === 5 && c.a.get() === 10)
  e.dispose()
}

const ownWrites = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.store = s
  s.effect(c, readsAndWrites)
  expect('an effect that made a reader of what it writes does not run again', c.runs === 1 && c.innerRuns === 2)
  next(c.b)
  expect('and runs once for the next change', c.runs === 2)

  const batched = new Cx(rt)
  batched.store = s
  rt.begin()
  s.effect(batched, readsAndWrites)
  rt.end()
  expect('nor does one made inside a batch', batched.runs === 1 && batched.innerRuns === 2)

  const own = new Cx(rt)
  own.store = s
  s.effect(own, writesItsOwn)
  next(own.b)
  expect('a write of its own is forgotten when an inner effect runs', own.runs === 1 && own.seen === 11)
  next(own.a)
  expect('and a write from outside is not', own.runs === 2)
}

const writtenBelow = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  const sides = new Cx(rt)
  sides.chain = s.computedI32(c, branch)
  sides.other = s.computedI32(c, branch)
  c.chain = s.computedI32(sides, both)
  s.effect(c, writesBelow)
  expect('an effect reads two computeds and writes below them', c.runs === 1 && c.seen === 2)
  c.a.set(5)
  expect('and the next change below still reaches it', c.runs === 2 && c.seen === 10)
}

// Ends an effect inside another one's run, and asks where its next node goes.
const endedInside = (rt: Rt, s: Store<Cx>, how: string, nested: boolean): void => {
  const c = new Cx(rt)
  c.store = s
  if (nested) {
    c.b.set(20)
  } else {
    s.effect(c, quitsOuter)
  }
  const around = new Scope(rt)
  around.enter()
  c.inner = s.effect(c, nested ? endedByNested : endedByWrite)
  around.leave()
  c.a.set(2)
  const made = c.made
  expect(`${how} may dispose the one it interrupts`, c.wrote && made !== null && made.ref.live())
  expect('and what that makes next still goes with its owner', around.dispose() && made !== null && !made.ref.live())
}

// Reads three signals, and on its next run ends the last before it reads the first.
const endsItsLast = (c: Cx): void => {
  c.runs = bump(c.runs)
  const m = c.made
  if (c.wrote && m !== null) {
    m.dispose()
    c.a.get()
    return
  }
  c.wrote = true
  c.a.get()
  c.b.get()
  if (m !== null) {
    m.get()
  }
}

const endedDependency = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.made = signal(rt, 3)
  s.effect(c, endsItsLast)
  c.a.set(2)
  expect('an effect may dispose the last signal it read', c.runs === 2)
  c.b.set(20)
  expect('and then no longer follows what it stopped reading', c.runs === 2)
  c.a.set(3)
  expect('but still follows what it reads', c.runs === 3)
}

// Always 0, so a write to `b` runs it and changes nothing above it.
const flat = (c: Cx): i32 => (c.b.get() < 0 ? 1 : 0)

const flatThenA = (c: Cx): void => {
  c.runs = bump(c.runs)
  c.seen = refOf(c.chain)
  c.a.get()
}

const settledSignal = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.chain = s.computedI32(c, flat)
  s.effect(c, flatThenA)
  c.a.set(5)
  expect('an effect follows the signal it reads after a computed', c.runs === 2)
  c.b.set(20)
  expect('and that write is not seen again when the computed stays the same', c.runs === 2)
}

export const main = (): i32 => {
  const t = new Suite('signals_effects')
  SUITE[0] = t
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(updateFirst))
  STORES[0] = s
  nested(rt, s)
  writtenWhileRunning(rt, s)
  ownWrites(rt, s)
  writtenBelow(rt, s)
  endedInside(rt, s, 'a nested effect', true)
  endedInside(rt, s, 'an effect run by a write', false)
  endedDependency(rt, s)
  settledSignal(rt, s)
  return t.done()
}
