// std/signals: how deep a chain of computeds goes. Its `Store` states 10,000,
// and this is the check of that figure. A later write may take as much stack
// again, which `Store` says too. In the one graph written here it does not: each
// computed reads the one before it first, then a signal they all read, and one
// effect reads the far end. That chain is five times as deep, and once ran out
// of an 8 MiB stack.
import { Ref, Rt, Signal, signal, Store } from 'nish/signals'
import { Suite } from 'nish/testing'

const DEPTH: i32 = 10000
const SHARED_DEPTH: i32 = 50000

class Step {
  up: Ref<i32>
  runs: i32 = 0

  constructor(up: Ref<i32>) {
    this.up = up
  }
}

class App {
  steps: Store<Step>

  constructor(rt: Rt) {
    this.steps = new Store<Step>(rt, rt.addStore(updateStep))
  }
}

const APP = new Array<App | null>(1)

const updateStep = (_rt: Rt, n: i32): boolean => {
  const app = APP[0]
  return app === null ? false : app.steps.update(n)
}

const bump = (n: i32): i32 => (n < 1000000000 ? n + 1 : n)

const next = (c: Step): i32 => {
  c.runs = bump(c.runs)
  return bump(c.up.get())
}

const see = (c: Step): void => {
  c.up.get()
  c.runs = bump(c.runs)
}

class Pair {
  up: Ref<i32>
  shared: Ref<i32>
  runs: i32 = 0

  constructor(up: Ref<i32>, shared: Ref<i32>) {
    this.up = up
    this.shared = shared
  }
}

class PairApp {
  pairs: Store<Pair>

  constructor(rt: Rt) {
    this.pairs = new Store<Pair>(rt, rt.addStore(updatePair))
  }
}

const PAIR_APP = new Array<PairApp | null>(1)

const updatePair = (_rt: Rt, n: i32): boolean => {
  const app = PAIR_APP[0]
  return app === null ? false : app.pairs.update(n)
}

/** The one before, plus 1 when the shared signal is odd. */
const nextPair = (c: Pair): i32 => {
  c.runs = bump(c.runs)
  const v = c.up.get()
  return (c.shared.get() & 1) === 0 ? v : bump(v)
}

const seePair = (c: Pair): void => {
  c.up.get()
  c.runs = bump(c.runs)
}

// Every computed reads one shared signal after the computed before it. Each is
// read as it is made, so the first reads are not one inside the other.
const sharedSignal = (t: Suite): void => {
  const rt = new Rt()
  const app = new PairApp(rt)
  PAIR_APP[0] = app
  const root: Signal<i32> = signal(rt, 0)
  const shared: Signal<i32> = signal(rt, 0)
  const pairs: Pair[] = []
  let end: Ref<i32> = root.ref
  for (let i: i32 = 0; i < SHARED_DEPTH; i++) {
    const c = new Pair(end, shared.ref)
    pairs.push(c)
    end = app.pairs.computedI32(c, nextPair)
    end.get()
  }
  const last = new Pair(end, shared.ref)
  app.pairs.effect(last, seePair)
  shared.set(1)
  t.eqI32('a write to a signal a whole chain reads reaches its far end', end.get(), SHARED_DEPTH)
  t.eqI32('and its effect ran once more', last.runs, 2)
  let twice: i32 = 0
  for (const c of pairs) {
    if (c.runs === 2) {
      twice = bump(twice)
    }
  }
  t.eqI32('and so did each computed', twice, SHARED_DEPTH)
  shared.set(3)
  t.eqI32('a write that changes no value below it stops at the computeds', last.runs, 2)
}

/** How many steps ran `want` times. */
const ran = (steps: Step[], want: i32): i32 => {
  let n: i32 = 0
  for (const s of steps) {
    if (s.runs === want) {
      n = bump(n)
    }
  }
  return n
}

export const main = (): i32 => {
  const t = new Suite('signals_depth')
  const rt = new Rt()
  const app = new App(rt)
  APP[0] = app
  const root: Signal<i32> = signal(rt, 0)
  const steps: Step[] = []
  let end: Ref<i32> = root.ref
  for (let i: i32 = 0; i < DEPTH; i++) {
    const c = new Step(end)
    steps.push(c)
    end = app.steps.computedI32(c, next)
  }
  t.eqI32('a chain nobody read runs nothing', ran(steps, 0), DEPTH)
  t.eqI32('the first read runs the whole chain, each inside the next', end.get(), DEPTH)
  t.eqI32('once each', ran(steps, 1), DEPTH)
  root.set(1)
  t.eqI32('a write reaches its far end', end.get(), DEPTH + 1)
  t.eqI32('and runs each once more', ran(steps, 2), DEPTH)
  const last = new Step(end)
  const e = app.steps.effect(last, see)
  root.set(2)
  t.eqI32('an effect at the far end follows it', last.runs, 2)
  t.eqI32('each step having run once for it', ran(steps, 3), DEPTH)
  t.ok('disposing the effect lets the whole chain go', e.dispose())
  root.set(3)
  t.eqI32('and a write then runs none of it', ran(steps, 3), DEPTH)
  t.eqI32('until the end is read again', end.get(), DEPTH + 3)
  sharedSignal(t)
  return t.done()
}
