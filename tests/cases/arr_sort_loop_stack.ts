// A loop that also grows an array from outside it has no scope of its own to
// release, so what a pass makes stays unless it is on the stack. An array whose
// sort's answer is dropped, read, or named and read goes on the stack, as one
// that is only read does. `arr_sort_loop_answer_kept.ts` has the same loops
// with the answer kept.

/**
 * Whether 100 passes kept less than the 32 bytes of elements each one makes:
 * `out` alone grows. `Arena.used()` starts again at a new chunk, so few passes
 * and a check on both sides are what make the answer mean that.
 */
const flat = (name: string, out: i32[], grew: i64): void => {
  console.log(`${name}: flat ${grew >= 0 && grew < 3200} ${out.length} ${out[0]} ${out[1]}`)
}

/** The answer is dropped. */
const dropped = (passes: i32): void => {
  const out: i32[] = []
  const before = Arena.used()
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1, 9, 8, 7, 6, 5]
    xs.sort((a, b) => a - b)
    out.push(xs[0])
  }
  flat("dropped", out, Arena.used() - before)
}

/** The answer is read at once. */
const readAtOnce = (passes: i32): void => {
  const out: i32[] = []
  const before = Arena.used()
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1, 9, 8, 7, 6, 5]
    out.push(xs.sort((a, b) => a - b)[0])
  }
  flat("readAtOnce", out, Arena.used() - before)
}

/** The answer has a name, and the name is only read. */
const named = (passes: i32): void => {
  const out: i32[] = []
  const before = Arena.used()
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1, 9, 8, 7, 6, 5]
    const ys = xs.sort((a, b) => a - b)
    out.push(ys[0] + xs[7])
  }
  flat("named", out, Arena.used() - before)
}

/** The answer has a name, which is handed to a function that only reads it. */
const ends = (xs: i32[]): i32 => {
  return xs[0] * 10 + xs[xs.length - 1]
}
const handedOn = (passes: i32): void => {
  const out: i32[] = []
  const before = Arena.used()
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1, 9, 8, 7, 6, 5]
    const ys = xs.sort((a, b) => a - b)
    out.push(ends(ys))
  }
  flat("handedOn", out, Arena.used() - before)
}

/** A constructor sorts its parameter and stores a number. */
class Sorted {
  n: i32
  constructor(xs: i32[]) {
    xs.sort((a, b) => a - b)
    this.n = xs.length + xs[0]
  }
}
const constructed = (passes: i32): void => {
  const out: i32[] = []
  const before = Arena.used()
  for (let i = 0; i < passes; i++) {
    const xs = [i & 7, 3, 1, 9, 8, 7, 6, 5]
    const sorted = new Sorted(xs)
    out.push(sorted.n)
  }
  flat("constructed", out, Arena.used() - before)
}

export const main = (): i32 => {
  dropped(100)
  readAtOnce(100)
  named(100)
  handedOn(100)
  constructed(100)
  return 0
}
