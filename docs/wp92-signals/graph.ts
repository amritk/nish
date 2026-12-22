// The graph's rules: cut-off, batches, nested effects, ownership, and what a
// disposed, reused or foreign handle answers.

import { expect } from './lib/expect'
import { Rt } from './lib/graph'
import { Effect, Handler, Ref, Scope, Signal, signal, Store, Text } from './lib/signals'
import { TextBuf } from './lib/text'

// One context for every case: signals to read, refs to chain, a count of runs.
class Cx {
  rt: Rt
  a: Signal<i32>
  b: Signal<i32>
  on: Signal<boolean>
  chain: Ref<i32> | null = null
  other: Ref<i32> | null = null
  label: Ref<TextBuf> | null = null
  store: Store<Cx> | null = null
  inner: Effect | null = null
  hook: Handler | null = null
  made: Signal<i32> | null = null
  words: Text | null = null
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
const updateSecond = (_rt: Rt, n: i32): boolean => {
  const s = STORES[1]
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
const writer = (c: Cx): i32 => {
  c.wrote = c.a.set(99) || c.a.dispose() || c.rt.close()
  return 7
}
// Fires a handler, edits a text and makes a signal: none may work in a computed.
const meddler = (c: Cx): i32 => {
  const h = c.hook
  const t = c.words
  c.wrote = (h !== null && h.fire()) || (t !== null && t.splice(0, 1, 'x'))
  c.made = signal(c.rt, 5)
  return c.a.get()
}
const see = (c: Cx): void => {
  c.runs = bump(c.runs)
  c.seen = refOf(c.chain)
}
const seeText = (c: Cx, out: TextBuf): void => out.i32(c.a.get())
const watchText = (c: Cx): void => {
  const t = c.label
  c.runs = bump(c.runs)
  c.seen = t === null ? 0 : t.get().length
}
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

// Disposes its own effect, then makes a node.
const quits = (c: Cx): void => {
  c.runs = bump(c.runs)
  const e = c.inner
  if (c.a.get() === 2 && e !== null) {
    c.wrote = e.dispose()
    c.made = signal(c.rt, 5)
  }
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

// Replaces an effect that waits behind it by another in the same slot.
const replaces = (c: Cx): void => {
  const s = c.store
  const e = c.inner
  if (c.a.get() === 2 && s !== null && e !== null) {
    c.wrote = e.dispose()
    const made = s.effect(c, writesB)
    c.innerRuns = e.node === made.node ? 1 : 0
  }
}
const writesB = (c: Cx): void => {
  if (again(c)) {
    c.b.get()
    next(c.b)
  }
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

const slotReused = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.store = s
  s.effect(c, replaces)
  c.inner = s.effect(c, count)
  c.a.set(2)
  expect('a queued effect may be replaced in its slot', c.wrote && c.innerRuns === 1)
  expect('and its place in the queue does not run the new one', c.runs === 1)
}

const inComputed = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.wrote = true
  const r = s.computedI32(c, writer)
  expect('a write, a dispose or a close inside a computed answers false', r.get() === 7 && !c.wrote)
  expect('and the signal keeps its value', c.a.get() === 1)
}

const isDead = (x: Signal<i32> | null): boolean => x !== null && !x.ref.live()

// On a runtime of its own, so that it is known which nodes are free.
const madeDead = (): void => {
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(updateSecond))
  STORES[1] = s
  const c = new Cx(rt)
  const words = new Text(rt, 'ada')
  c.words = words
  c.hook = s.handler(c, count)
  c.wrote = true
  const r = s.computedI32(c, meddler)
  expect('a computed fires no handler and edits no text', r.get() === 1 && !c.wrote && c.innerRuns === 0)
  expect('so the text keeps its bytes', words.get().toStr() === 'ada')
  expect('a signal made inside a computed is dead', isDead(c.made))
  signal(rt, 0).dispose()
  c.a.set(2)
  expect('also when a freed node waits for one', r.get() === 2 && isDead(c.made))
  rt.close()
  expect('a signal made after the close is dead', isDead(signal(rt, 1)))
  expect('and so is a scope, of which none was freed', !new Scope(rt).enter())
}

const spliced = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  const t = new Text(rt, 'ada')
  c.label = t.ref
  s.effect(c, watchText)
  expect('a splice outside the text answers false', !t.splice(0, 99, 'a') && !t.splice(2, 1, 'a') && !t.splice(-1, 0, 'a'))
  expect('and the text keeps its bytes', t.get().toStr() === 'ada' && c.runs === 1)
  expect('one that writes the same bytes answers true and runs no reader', t.splice(0, 2, 'ad') && c.runs === 1)
  expect('and one that writes others runs them', t.splice(0, 2, 'od') && c.runs === 2 && t.get().toStr() === 'oda')
}

const stale = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  c.a.set(42)
  const old = s.computedStr(c, seeText)
  old.get()
  expect('a computed is disposed once', old.dispose() && !old.dispose())
  const reused = s.computedStr(c, seeText)
  expect('its node is reused', reused.node === old.node && reused.get().toStr() === '42')
  expect('the old handle never reads the new text', old.get().length === 0)
  expect('its checked read is an error', !old.read().ok && reused.read().ok)
  expect('and it cannot re-point or free the new node', !s.setCtxStr(old, c) && !old.dispose())
  const sig = c.a
  expect('a disposed signal keeps its last value', sig.dispose() && sig.get() === 42)
  expect('and takes no write', !sig.set(1) && sig.get() === 42)
}

const repointed = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  const same = new Cx(rt)
  const longer = new Cx(rt)
  longer.a.set(100)
  const t = s.computedStr(c, seeText)
  c.label = t
  s.effect(c, watchText)
  expect('re-pointing to the same text runs no reader', s.setCtxStr(t, same) && c.runs === 1)
  expect('and to another text runs it once', s.setCtxStr(t, longer) && c.runs === 2 && c.seen === 3)
  expect('the first context is no longer read', c.a.set(5) && c.runs === 2)
}

const foreign = (rt: Rt, s: Store<Cx>): void => {
  const rt2 = new Rt()
  const s2 = new Store<Cx>(rt2, rt2.addStore(updateSecond))
  STORES[1] = s2
  const c2 = new Cx(rt2)
  const theirs = s2.computedStr(c2, seeText)
  expect('a store refuses another runtime’s handle', !s.setCtxStr(theirs, c2))
  const c = new Cx(rt)
  c.chain = s2.computedI32(c2, parity)
  s.effect(c, see)
  c2.a.set(2)
  expect('a foreign read is right, and is not tracked', c.seen === 1 && c.runs === 1)
  expect('closing answers true, then false', rt2.close() && !rt2.close())
  expect('and every handle of it is stale', !theirs.live() && !c2.a.set(3))
  expect('while the other runtime goes on', c.a.set(3))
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

const unregistered = (rt: Rt): void => {
  const c = new Cx(rt)
  c.b.dispose()
  const none = new Store<Cx>(rt, -1)
  expect('a store the runtime does not know makes a dead handle', !none.computedI32(c, branch).live())
  expect('and one past the last does too', !new Store<Cx>(rt, 1000).computedI32(c, branch).live())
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

export const main = (): void => {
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
  nested(rt, s)
  writtenWhileRunning(rt, s)
  ownWrites(rt, s)
  writtenBelow(rt, s)
  slotReused(rt, s)
  inComputed(rt, s)
  madeDead()
  spliced(rt, s)
  stale(rt, s)
  repointed(rt, s)
  foreign(rt, s)
  scopes(rt, s)
  endedInside(rt, s, 'a nested effect', true)
  endedInside(rt, s, 'an effect run by a write', false)
  unregistered(rt)
  recycled(rt, s)
}
