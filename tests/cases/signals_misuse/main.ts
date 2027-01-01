// std/signals: every misuse of a handle has an answer and none of them panics. One
// group of checks a row of the table in docs/wp92-signals.md, section 5.
import { Effect, Handler, Ref, Rt, Scope, Signal, signal, Store, Text, TextBuf } from 'nish/signals'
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

const branch = (c: Cx): i32 => (c.on.get() ? c.a.get() : c.b.get())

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

// Closes a batch it did not open, and notes how often the effect had run by then.
const closer = (c: Cx): i32 => {
  c.rt.end()
  c.seen = c.innerRuns
  return c.a.get()
}

const opener = (c: Cx): i32 => {
  c.rt.begin()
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

// Each of these stops at 20 runs, so a rule that is broken fails and does not hang.
const next = (x: Signal<i32>): boolean => x.set(plus(x.peek(), 1))

const again = (c: Cx): boolean => {
  c.runs = bump(c.runs)
  return c.runs < 20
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

const batchInComputed = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  s.effect(c, count)
  const r = s.computedI32(c, closer)
  rt.begin()
  c.a.set(2)
  expect('a computed cannot close a batch, so no effect runs inside it', r.get() === 2 && c.seen === 1)
  expect('and the batch is still open after it', c.innerRuns === 1)
  rt.end()
  expect('until its own end', c.innerRuns === 2)
  expect('nor can a computed open one', s.computedI32(c, opener).get() === 2 && c.a.set(3) && c.innerRuns === 3)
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
  expect('nor a second dispose', !sig.dispose())
  s.effect(c, count)
  const heir = signal(rt, 0)
  expect('an effect that reads it does not follow its node', heir.ref.node === sig.ref.node && heir.set(1) && c.innerRuns === 1)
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
  expect('and a read after the write sees it', refOf(c.chain) === 0)
  expect('closing answers true, then false', rt2.close() && !rt2.close())
  expect('and every handle of it is stale', !theirs.live() && !c2.a.set(3))
  expect('while the other runtime goes on', c.a.set(3))
}

// The bridge finds no store in its slot, so what is made then never runs.
const unplaced = (): void => {
  STORES[1] = null
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(updateSecond))
  const c = new Cx(rt)
  const early = s.computedI32(c, branch)
  c.chain = early
  s.effect(c, see)
  expect('a computed read before its store is placed gives zero', early.get() === 0)
  expect('and an effect made then does not run', c.runs === 0)
  STORES[1] = s
  c.a.set(4)
  expect('placing the store afterwards wakes neither', early.get() === 0 && c.runs === 0)
  expect('while what is made afterwards works', s.computedI32(c, branch).get() === 4)
}

const own = (c: Cx): i32 => plus(refOf(c.chain), c.a.get())

const selfRead = (rt: Rt, s: Store<Cx>): void => {
  const c = new Cx(rt)
  const r = s.computedI32(c, own)
  c.chain = r
  expect('a computed that reads itself sees its last value', r.get() === 1)
  expect('and runs once for a write', c.a.set(5) && r.get() === 6 && r.get() === 6)
}

const unregistered = (rt: Rt): void => {
  const c = new Cx(rt)
  c.b.dispose()
  const none = new Store<Cx>(rt, -1)
  expect('a store the runtime does not know makes a dead handle', !none.computedI32(c, branch).live())
  expect('and one past the last does too', !new Store<Cx>(rt, 1000).computedI32(c, branch).live())
}

export const main = (): i32 => {
  const t = new Suite('signals_misuse')
  SUITE[0] = t
  const rt = new Rt()
  const s = new Store<Cx>(rt, rt.addStore(updateFirst))
  STORES[0] = s
  slotReused(rt, s)
  inComputed(rt, s)
  batchInComputed(rt, s)
  madeDead()
  stale(rt, s)
  repointed(rt, s)
  unplaced()
  selfRead(rt, s)
  foreign(rt, s)
  unregistered(rt)
  return t.done()
}
