// WP93 S5, the context form: a small signal graph whose derivations are
// function references with an explicit context. A counter signal, a doubled
// computed, a filtered list computed from the doubled value, and an effect
// that prints all three each time the counter changes. A computed re-runs
// only when the graph's version has moved since it last ran, so the run
// counts printed last show the memoisation. Its twin,
// closure_signals_inline.ts, is the same graph in the closure form and
// prints the same lines; tests/run.js runs both on native and wasm32.
type Derive<C, T> = (ctx: C) => T
type Show = (view: View) => void

class Rt {
  version: i32 = 0
  effects: Effect[] = []
}

class Signal {
  rt: Rt
  value: i32
  constructor(rt: Rt, value: i32) {
    this.rt = rt
    this.value = value
  }
  get(): i32 {
    return this.value
  }
  set(value: i32): void {
    if (value === this.value) {
      return
    }
    this.value = value
    this.rt.version = this.rt.version + 1
    for (const e of this.rt.effects) {
      e.fn(e.view)
    }
  }
}

class Computed<C, T> {
  rt: Rt
  ctx: C
  fn: Derive<C, T>
  value: T
  at: i32
  runs: i32 = 1
  constructor(rt: Rt, ctx: C, fn: Derive<C, T>, value: T) {
    this.rt = rt
    this.ctx = ctx
    this.fn = fn
    this.value = value
    this.at = rt.version
  }
  get(): T {
    if (this.at !== this.rt.version) {
      this.value = this.fn(this.ctx)
      this.at = this.rt.version
      this.runs = this.runs + 1
    }
    return this.value
  }
}

const computed = <C, T>(rt: Rt, ctx: C, fn: Derive<C, T>): Computed<C, T> =>
  new Computed<C, T>(rt, ctx, fn, fn(ctx))

class Source {
  items: i32[]
  doubled: Computed<Signal, i32>
  constructor(items: i32[], doubled: Computed<Signal, i32>) {
    this.items = items
    this.doubled = doubled
  }
}

class View {
  count: Signal
  doubled: Computed<Signal, i32>
  kept: Computed<Source, i32[]>
  constructor(count: Signal, doubled: Computed<Signal, i32>, kept: Computed<Source, i32[]>) {
    this.count = count
    this.doubled = doubled
    this.kept = kept
  }
}

class Effect {
  view: View
  fn: Show
  constructor(view: View, fn: Show) {
    this.view = view
    this.fn = fn
  }
}

const effect = (rt: Rt, view: View, fn: Show): void => {
  rt.effects.push(new Effect(view, fn))
  fn(view)
}

const double = (s: Signal): i32 => s.get() * 2

const keepAbove = (src: Source): i32[] => {
  const floor = src.doubled.get()
  const out: i32[] = []
  for (const x of src.items) {
    if (x > floor) {
      out.push(x)
    }
  }
  return out
}

const list = (xs: i32[]): string => {
  let s = ""
  for (const x of xs) {
    s = s === "" ? `${x}` : `${s},${x}`
  }
  return s
}

const show = (v: View): void => {
  console.log(`count ${v.count.get()} doubled ${v.doubled.get()} kept [${list(v.kept.get())}]`)
}

export const main = (): i32 => {
  const rt = new Rt()
  const count = new Signal(rt, 1)
  const doubled = computed(rt, count, double)
  const kept = computed(rt, new Source([1, 3, 5, 7, 9, 11, 13], doubled), keepAbove)
  effect(rt, new View(count, doubled, kept), show)
  count.set(2)
  count.set(2)
  count.set(4)
  count.set(7)
  console.log(`doubled ran ${doubled.runs} kept ran ${kept.runs} version ${rt.version}`)
  return 0
}
