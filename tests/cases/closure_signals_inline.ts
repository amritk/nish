// WP93 S5, the closure form: closure_signals.ts's graph with each derivation
// written as an arrow that captures what it reads, so no context class is
// declared. A counter signal, a doubled computed, a filtered list computed
// from the doubled value, and an effect that prints all three each time the
// counter changes; it prints the same lines as the context form, on native
// and wasm32 (tests/run.js). The closures carry their captures inline, so
// making them allocates nothing (tests/run.js, "closure_signals_inline").
type Thunk<T> = () => T
type Act = () => void

class Rt {
  version: i32 = 0
  effects: Act[] = []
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
    for (const run of this.rt.effects) {
      run()
    }
  }
}

class Computed<T> {
  rt: Rt
  fn: Thunk<T>
  value: T
  at: i32
  runs: i32 = 1
  constructor(rt: Rt, fn: Thunk<T>, value: T) {
    this.rt = rt
    this.fn = fn
    this.value = value
    this.at = rt.version
  }
  get(): T {
    if (this.at !== this.rt.version) {
      this.value = this.fn()
      this.at = this.rt.version
      this.runs = this.runs + 1
    }
    return this.value
  }
}

const computed = <T>(rt: Rt, fn: Thunk<T>): Computed<T> => new Computed<T>(rt, fn, fn())

const effect = (rt: Rt, run: Act): void => {
  rt.effects.push(run)
  run()
}

const list = (xs: i32[]): string => {
  let s = ""
  for (const x of xs) {
    s = s === "" ? `${x}` : `${s},${x}`
  }
  return s
}

export const main = (): i32 => {
  const rt = new Rt()
  const count = new Signal(rt, 1)
  const items = [1, 3, 5, 7, 9, 11, 13]
  const doubled = computed(rt, (): i32 => count.get() * 2)
  const kept = computed(rt, (): i32[] => {
    const floor = doubled.get()
    const out: i32[] = []
    for (const x of items) {
      if (x > floor) {
        out.push(x)
      }
    }
    return out
  })
  effect(rt, (): void => {
    console.log(`count ${count.get()} doubled ${doubled.get()} kept [${list(kept.get())}]`)
  })
  count.set(2)
  count.set(2)
  count.set(4)
  count.set(7)
  console.log(`doubled ran ${doubled.runs} kept ran ${kept.runs} version ${rt.version}`)
  return 0
}
