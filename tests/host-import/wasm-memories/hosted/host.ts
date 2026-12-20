// The page's half of tests/host-import/wasm-memories/hosted: each import prints what it
// was handed, so the module's two links, over one memory and two, are told
// apart by their output alone.
import type { f64, i32, u32 } from "nish"

export function say(s: string): void {
  console.log(`say ${JSON.stringify(s)}`)
}

export function quiet(s: string): i32 {
  return s.length
}

export function measure(a: string, b: string, tag: i32): i32 {
  console.log(`measure ${tag} ${JSON.stringify(a)} ${JSON.stringify(b)}`)
  return a.length + b.length
}

export function doubleI32(xs: i32[], at: u32, n: u32): void {
  for (let i = at; i < at + n; i++) xs[i] *= 2
}

export function sumF64(xs: readonly f64[], at: u32, n: u32): f64 {
  let s = 0
  for (let i = at; i < at + n; i++) s += xs[i]
  return s
}

export function addInto(dst: i32[], dAt: u32, dN: u32, src: readonly i32[], sAt: u32, sN: u32): void {
  for (let i = 0; i < dN && i < sN; i++) dst[dAt + i] += src[sAt + i]
}
