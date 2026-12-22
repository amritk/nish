// std/signals: how deep a chain of computeds goes. Its `Store` states 10,000,
// and this is the check of that figure.
import { Ref, Rt, Signal, signal, Store } from 'nish/signals'
import { Suite } from 'nish/testing'

const DEPTH: i32 = 10000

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
  return t.done()
}
