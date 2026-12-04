// examples/gfx/demos/diorama-sort.ts's order on sets it can get wrong: a
// shuffled set of distinct depths, ties, a reversed set, one already sorted,
// a count short of the array and an id past the keys. Each case prints one
// line, "ok <name>" or "bad <name>", and the program exits 1 on any "bad";
// tests/gfx/checks/diorama.js runs it and reads each line.
import { dioramaKey, dioramaSort } from "../../../examples/gfx/demos/diorama-sort.ts"

// A fixed shuffle of 0 to 39: each place swapped with one a seeded LCG picks.
const SIZE: i32 = 40

/** Fills `order` with 0 to n - 1 shuffled by the LCG from `seed`. */
const shuffle = (order: Int32Array, n: i32, seed: i32): void => {
  for (let i: i32 = 0; i < n && i < toI32(order.length); i++) {
    put(order, i, i)
  }
  let s: u32 = toU32(seed)
  for (let i: i32 = 0; i < n && i < toI32(order.length); i++) {
    s = s * toU32(1664525) + toU32(1013904223)
    const j: i32 = toI32((s >> toU32(8)) % 40)
    if (j >= 0 && j < toI32(order.length)) {
      const t: i32 = order[i]
      order[i] = order[j]
      order[j] = t
    }
  }
}

/** Whether the first `n` ids of `order` fall in depth, farthest first. */
const falls = (order: Int32Array, keys: Float64Array, n: i32): boolean => {
  for (let i: i32 = 1; i < n && i < toI32(order.length); i++) {
    if (dioramaKey(keys, order[i - 1]) < dioramaKey(keys, order[i])) {
      return false
    }
  }
  return true
}

/** Whether the first `n` ids of `order` are 0 to n - 1, each once. */
const permutes = (order: Int32Array, n: i32): boolean => {
  const seen = new Int32Array(64)
  for (let i: i32 = 0; i < n && i < toI32(order.length); i++) {
    const id: i32 = order[i]
    if (id < 0 || id >= n || id >= toI32(seen.length) || seen[id] !== 0) {
      return false
    }
    seen[id] = 1
  }
  return true
}

const BAD = new Int32Array(1)

/** `order[i]`, or -1 outside it. */
const at = (order: Int32Array, i: i32): i32 => (i >= 0 && i < toI32(order.length) ? order[i] : -1)

/** Sets `order[i]`, or nothing outside it. */
const put = (order: Int32Array, i: i32, v: i32): void => {
  if (i >= 0 && i < toI32(order.length)) {
    order[i] = v
  }
}

/** Sets `keys[i]`, or nothing outside it. */
const putKey = (keys: Float64Array, i: i32, v: f64): void => {
  if (i >= 0 && i < toI32(keys.length)) {
    keys[i] = v
  }
}

/** Prints the case's line and counts a failure. */
const report = (name: string, ok: boolean): void => {
  if (ok) {
    console.log(`ok ${name}`)
  } else {
    console.log(`bad ${name}`)
    BAD[0] = 1
  }
}

export const main = (): i32 => {
  const order = new Int32Array(SIZE)
  const keys = new Float64Array(SIZE)

  // Distinct depths, a view's worth: id i stands at depth 3 + 0.37 i mod 17.
  for (let i: i32 = 0; i < SIZE; i++) {
    const depth: f64 = ((toF64(i) * 7.3) % 17.0) + 3.0
    putKey(keys, i, depth)
  }
  shuffle(order, SIZE, 12345)
  dioramaSort(order, keys, SIZE)
  report("shuffled: falls farthest first", falls(order, keys, SIZE))
  report("shuffled: keeps every id once", permutes(order, SIZE))
  let far: f64 = 0.0
  for (let i: i32 = 0; i < SIZE; i++) {
    const k: f64 = dioramaKey(keys, i)
    far = k > far ? k : far
  }
  report("shuffled: farthest first", dioramaKey(keys, at(order, 0)) === far)

  // Ties keep their order: ids 0 to 39 in four depths, sorted from 0 to 39.
  for (let i: i32 = 0; i < SIZE; i++) {
    putKey(keys, i, toF64(i % 4))
    put(order, i, i)
  }
  dioramaSort(order, keys, SIZE)
  let stable: boolean = falls(order, keys, SIZE)
  for (let i: i32 = 1; i < SIZE; i++) {
    if (dioramaKey(keys, at(order, i - 1)) === dioramaKey(keys, at(order, i)) && at(order, i - 1) > at(order, i)) {
      stable = false
    }
  }
  report("ties: equal depths keep their order", stable)

  // Reversed: nearest first, the sort's worst case.
  for (let i: i32 = 0; i < SIZE; i++) {
    putKey(keys, i, toF64(i))
    put(order, i, i)
  }
  dioramaSort(order, keys, SIZE)
  report("reversed: falls farthest first", falls(order, keys, SIZE) && at(order, 0) === SIZE - 1)

  // Already sorted: left as it is.
  for (let i: i32 = 0; i < SIZE; i++) {
    put(order, i, SIZE - 1 - i)
  }
  dioramaSort(order, keys, SIZE)
  let same: boolean = true
  for (let i: i32 = 0; i < SIZE; i++) {
    if (at(order, i) !== SIZE - 1 - i) {
      same = false
    }
  }
  report("sorted: left as it is", same)

  // A count short of the array sorts only its head.
  for (let i: i32 = 0; i < SIZE; i++) {
    put(order, i, i)
  }
  dioramaSort(order, keys, 10)
  let head: boolean = at(order, 0) === 9 && at(order, 9) === 0
  for (let i: i32 = 10; i < SIZE; i++) {
    if (at(order, i) !== i) {
      head = false
    }
  }
  report("count: sorts only the first n", head)

  // An id past the keys sorts as depth 0, last, and a count past the
  // array sorts all of it.
  for (let i: i32 = 0; i < SIZE; i++) {
    put(order, i, i)
  }
  put(order, 0, 99)
  dioramaSort(order, keys, 1000)
  report("outside: an id past the keys sorts last", at(order, SIZE - 1) === 99 && falls(order, keys, SIZE))

  return BAD[0] === 0 ? 0 : 1
}
