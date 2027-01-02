// `AtomicI32Array` and `AtomicI64Array` through every method, a scope's tasks
// and a parallel body, so the written TypeScript answers under Node what the
// native build answers: each update hands back the element's old value, an
// `i32` element wraps at 32 bits and an `i64` one keeps what a double cannot.
import { irem, checkedMul } from "nish/runtime"
import type { i32, i64 } from "nish/runtime"
import {
  AtomicI32Array,
  AtomicI64Array,
  atomicI32ArrayChecked,
  atomicI64ArrayChecked,
  parallelMap,
  scope
} from "./nish/threads.ts"

const tally = (counts: AtomicI32Array): i32 => {
  for (let i: i32 = 0; i < 100; i++) {
    counts.add(irem(i, counts.length), 1)
  }
  return 0
}

const total = (sums: AtomicI64Array): i64 => {
  for (let i: i32 = 0; i < 100; i++) {
    sums.add(1, 3000000000n)
  }
  return 0n
}

const words = (): void => {
  const a = new AtomicI32Array(3)
  a.store(0, 2147483647)
  console.log(`${a.length} ${a.load(0)} ${a.load(2)}`)
  console.log(`${a.add(0, 1)} ${a.load(0)}`)
  console.log(`${a.sub(1, 5)} ${a.load(1)}`)
  console.log(`${a.min(1, -9)} ${a.max(1, 4)} ${a.load(1)}`)
  console.log(`${a.min(1, 5)} ${a.load(1)} ${a.max(1, 3)} ${a.load(1)}`)
  console.log(`${a.exchange(2, 7)} ${a.load(2)}`)
  console.log(`${a.compareExchange(2, 6, 1)} ${a.load(2)}`)
  console.log(`${a.compareExchange(2, 7, 1)} ${a.load(2)}`)
}

const longs = (): void => {
  const a = new AtomicI64Array(3)
  a.store(0, 9007199254740992n)
  console.log(`${a.length} ${a.load(0)} ${a.load(2)}`)
  console.log(`${a.add(0, 1n)} ${a.load(0)}`)
  console.log(`${a.sub(1, 5000000000n)} ${a.load(1)}`)
  console.log(`${a.min(1, -9000000000n)} ${a.max(1, 4000000000n)} ${a.load(1)}`)
  console.log(`${a.min(1, 5000000000n)} ${a.load(1)} ${a.max(1, 3000000000n)} ${a.load(1)}`)
  console.log(`${a.exchange(2, 7n)} ${a.load(2)}`)
  console.log(`${a.compareExchange(2, 6n, 1n)} ${a.load(2)}`)
  console.log(`${a.compareExchange(2, 7n, 1n)} ${a.load(2)}`)
}

const checked = (length: i32): void => {
  const a = atomicI32ArrayChecked(length)
  console.log(a.ok ? `ok ${a.value.length}` : a.error)
  const b = atomicI64ArrayChecked(length)
  console.log(b.ok ? `ok ${b.value.length}` : b.error)
}

export const main = (): i32 => {
  words()
  longs()
  checked(2)
  checked(-1)
  const counts = new AtomicI32Array(3)
  const sums = new AtomicI64Array(2)
  const done: i32[] = [0, 0]
  const seen: i64[] = [0n, 0n]
  {
    using s = scope()
    s.spawn(tally, counts, done, 0)
    s.spawn(tally, counts, done, 1)
    s.spawn(total, sums, seen, 0)
    s.spawn(total, sums, seen, 1)
  }
  console.log(`${counts.load(0)} ${counts.load(1)} ${counts.load(2)}`)
  console.log(`${sums.load(0)} ${sums.load(1)}`)
  const xs: i32[] = [1, 2, 3, 4]
  const ys = parallelMap(xs, (x: i32): i32 => {
    counts.add(0, x)
    return checkedMul(x, 2)
  })
  console.log(`${ys.length} ${counts.load(0)}`)
  return 0
}
