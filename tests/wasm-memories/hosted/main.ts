// WP59 S2: a host import's strings and windows cross through memory 1's
// exchange area, and a window over exported storage through its mirror.
// tests/run.js links this program over one memory and two and compares what
// the page sees. It declares a host source, so its loader is the guarded one.
import { addInto, doubleI32, measure, quiet, say, sumF64 } from "./host"

export const STORE = new Int32Array(4)

export const sum = (xs: Int32Array): i32 => {
  let s: i32 = 0
  for (const x of xs) {
    s = s + x
  }
  return s
}

export const talk = (n: i32): i32 => {
  say(`n=${n} é`)
  say("")
  return measure("é\u{1D11E}", `#${n}`, n)
}

export const chatter = (n: i32): i32 => {
  let total: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    total = total + quiet("tick")
  }
  return total
}

export const doubled = (): i32 => {
  const xs: i32[] = [1, 2, 3, 4]
  doubleI32(xs, 1, 2)
  return xs[0] * 1000 + xs[1] * 100 + xs[2] * 10 + xs[3]
}

export const stored = (): i32 => {
  STORE[0] = 1
  STORE[1] = 2
  STORE[2] = 3
  STORE[3] = 4
  doubleI32(STORE, 1, 2)
  return STORE[0] * 1000 + STORE[1] * 100 + STORE[2] * 10 + STORE[3]
}

export const overlap = (): i32 => {
  const xs: i32[] = [1, 2, 3, 4, 5]
  addInto(xs, 2, 2, xs, 1, 2)
  return xs[0] * 10000 + xs[1] * 1000 + xs[2] * 100 + xs[3] * 10 + xs[4]
}

export const mean = (): f64 => {
  const xs: f64[] = [0.5, 1.25, 2]
  return sumF64(xs, 0, 3)
}

export const loud = (n: i32): void => {
  let s = "x"
  for (let i: i32 = 0; i < n; i++) {
    s = s + "é"
  }
  panic(s)
}
