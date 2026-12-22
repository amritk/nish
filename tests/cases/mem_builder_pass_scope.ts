// A template appended to a builder older than the loop is formatted straight
// into the builder's own bytes, so each pass's allocations stay the pass's own
// and a million appends leave the arena where it started. `piece` allocates in
// the arena, which is what a pass that lost its scope would leave behind.
// The loop is in a function of its own because one that reads `Arena.used` gets
// no automatic scope. Under Node `Arena.used()` is 0 throughout, so the case prints the same there.
import { Builder, builder } from "nish:string"

const piece = (i: i32): string => `piece ${i % 100}`

const fill = (out: Builder): void => {
  for (let i = 0; i < 1000000; i++) {
    const name = piece(i)
    out.append(`${name}: ${i} ${i % 2 === 0}\n`)
  }
}

export const main = (): i32 => {
  const out = builder()
  out.reserve(1 << 25)
  const before = Arena.used()
  fill(out)
  const after = Arena.used()
  console.log(after === before ? "flat" : "grows")
  console.log(`${out.length}`)
  // No scope gives anything back here, so an append that allocated would show.
  const start = Arena.used()
  out.append(`${out.length} ${out.length > 0} ${1.5}\n`)
  console.log(Arena.used() === start ? "append allocates nothing" : "append allocates")
  return 0
}
