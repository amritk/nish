// WP59 S2: a host import's strings and windows cross through memory 1's
// exchange area, and a window over exported storage through its mirror.
// tests/run.js links this program over one memory and two and compares what
// the page sees. It declares a host source, so its loader is the guarded one.
import { addInto, doubleI32, fail, measure, quiet, say, sumF64, write } from "./host"
import { GFX_PASS_COMMANDS, GFX_PASS_SHADER_BYTES } from "nish/gfx/pass"
import { GFX_RUNS } from "nish/gfx/sprite"
import { GFX_TEXELS } from "nish/gfx/texture"

// These four are arrays a call copies only what it touches of (WP114 S7). `write`
// and `fail` in host.ts store to them while a call is running.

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

const peek = (xs: Int32Array, i: i32): i32 => xs[i]

const lentAcross = (xs: Int32Array, v: i32): i32 => {
  const before = xs[19999]
  write(v)
  return before * 1000 + xs[19999]
}

const readTouched = (): i32 => GFX_PASS_SHADER_BYTES[1000]

const readUntouched = (): i32 => GFX_TEXELS[1000]

/** `write` stores `v` to each storage: one touched before it, one only after, one lent across it. */
export const written = (v: i32): i32[] => {
  const before = readTouched()
  GFX_PASS_SHADER_BYTES[0] = v + 1
  const lent = lentAcross(GFX_RUNS, v)
  return [before, readTouched(), GFX_PASS_SHADER_BYTES[0], readUntouched(), lent, peek(GFX_RUNS, 0)]
}

/** The host doubles a pair in its window: this call wrote the first and the page the second. */
export const windowed = (v: i32): i32[] => {
  GFX_RUNS[15000] = v
  doubleI32(GFX_RUNS, 15000, 2)
  return [GFX_RUNS[15000], GFX_RUNS[15001]]
}

/** The same pair, from a function that names the storage in the host call alone. */
export const windowAlone = (): void => {
  doubleI32(GFX_RUNS, 15000, 2)
}

/** `write` stores to the command its own answer is stored beside. */
export const recorded = (v: i32): f64[] => {
  GFX_PASS_COMMANDS[7] = toF64(write(v))
  return [GFX_PASS_COMMANDS[6], GFX_PASS_COMMANDS[7], GFX_PASS_COMMANDS[3071]]
}

/** `fail` stores to three storages and throws, and only GFX_PASS_SHADER_BYTES is one this call has touched. */
export const failed = (v: i32): void => {
  GFX_PASS_SHADER_BYTES[0] = v
  fail(v + 1)
}

/** `fail` throws before the element its answer would be stored in is touched. */
export const failedRecord = (v: i32): void => {
  GFX_PASS_COMMANDS[7] = toF64(fail(v))
}

/** Panics once it has touched GFX_PASS_SHADER_BYTES alone, and the page's `onPanic` writes to it and to GFX_TEXELS. */
export const panicked = (v: i32): void => {
  GFX_PASS_SHADER_BYTES[0] = v
  panic("stop")
}
