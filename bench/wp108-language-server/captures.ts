// What a stored closure's state costs, per call: four captures in the closure,
// the same four fields behind one captured object, and a captured object that
// also counts. Prints nanoseconds a call and what the arena moved while the
// closures were made and called.
import { monotonicNanos } from "nish:process"

type Handler = (n: i32) => i32

class Route {
  run: Handler
  constructor(run: Handler) {
    this.run = run
  }
}

class State {
  a: i32
  b: i32
  c: i32
  d: i32
  served: i32 = 0
  constructor(a: i32, b: i32, c: i32, d: i32) {
    this.a = a
    this.b = b
    this.c = c
    this.d = d
  }
}

const time = (route: Route, calls: i32): i64 => {
  const start: i64 = monotonicNanos()
  let sum: i32 = 0
  for (let k: i32 = 0; k < calls; k++) {
    sum = (sum + route.run(k & 7)) & 0xffff
  }
  const ns: i64 = monotonicNanos() - start
  return sum < 0 ? 0 : ns
}

export const main = (): i32 => {
  const calls: i32 = 20000000
  const a: i32 = process.argv.length
  const b: i32 = a + 1
  const c: i32 = a + 2
  const d: i32 = a + 3
  const state = new State(a, b, c, d)
  const inline = new Route((n) => a + b + c + d + n)
  const bundle = new Route((n) => state.a + state.b + state.c + state.d + n)
  const counting = new Route((n) => {
    state.served = (state.served + 1) & 0xffff
    return state.a + state.b + state.c + state.d + n
  })
  const mark: i64 = Arena.mark()
  const one: i64 = time(inline, calls)
  const two: i64 = time(bundle, calls)
  const three: i64 = time(counting, calls)
  const moved: i64 = Arena.mark() - mark
  console.log(
    `inline_ps ${(one * 1000) / toI64(calls)} bundle_ps ${(two * 1000) / toI64(calls)} counting_ps ${(three * 1000) / toI64(calls)} moved ${moved}`
  )
  return 0
}
