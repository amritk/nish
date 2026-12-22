// What a read through a handle costs. `read.ts <mode> <passes>` reads 1,000
// signals a pass: mode 0 loads the field, 1 checks the handle's generation
// first, 2 calls `get()` with nothing recording. `run.mjs` times them.

import { Rt } from '../lib/graph'
import { Ref, signal } from '../lib/signals'

const readAll = (refs: Ref<i32>[], mode: i32): i32 => {
  let sum = 0
  if (mode === 0) {
    for (const r of refs) {
      sum = sum ^ r.value
    }
  } else if (mode === 1) {
    for (const r of refs) {
      sum = sum ^ (r.live() ? r.value : 0)
    }
  } else {
    for (const r of refs) {
      sum = sum ^ r.get()
    }
  }
  return sum
}

export const main = (): void => {
  const args = process.argv
  const mode = args.length > 1 ? parseInt(args[1]) : 2
  const passes = args.length > 2 ? parseInt(args[2]) : 1000
  const rt = new Rt()
  const refs: Ref<i32>[] = []
  for (let i = 0; i < 1000; i++) {
    refs.push(signal(rt, i * 7).ref)
  }
  // Each pass writes one value, so no pass can be folded into the one before.
  let sum = 0
  for (let p = 0; p < passes; p++) {
    sum = sum ^ readAll(refs, mode)
    if (refs.length > 0) {
      refs[0].value = sum ^ p
    }
  }
  console.log(`read ${sum}`)
}
