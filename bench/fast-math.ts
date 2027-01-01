// WP38 S18: an f64 sum and an f64 dot product, the two loops a fast-math flag
// has the most to give (docs/wp38-simd.md §7). Each step of a strict sum waits
// for the add before it, so LLVM can only split the loop into vector lanes
// when it may reassociate the adds. `bench/fast-math.mjs` builds this once per
// flag set and times the builds against each other.
//
//   fast-math [sum | dot]
//
// The arrays are 16 KiB each, inside the L1 data cache or just past it, so the
// loop waits for its adds and not for memory. Each round changes one element:
// without that, LLVM could compute the answer once and reuse it.

const SIZE: i32 = 2048

const sum = (xs: f64[]): f64 => {
  let total: f64 = 0.0
  for (const x of xs) {
    total += x
  }
  return total
}

const dot = (xs: f64[], ys: f64[]): f64 => {
  let total: f64 = 0.0
  for (let i: i32 = 0; i < toI32(xs.length) && i < toI32(ys.length); i++) {
    total += xs[i] * ys[i]
  }
  return total
}

/** `SIZE` values of the logistic map from `seed`: fixed, and none a round number, so every add rounds. */
const cloud = (seed: f64): f64[] => {
  const out: f64[] = []
  let x = seed
  for (let i: i32 = 0; i < SIZE; i++) {
    x = x * 3.9 * (1.0 - x)
    out.push(x)
  }
  return out
}

export const main = (): i32 => {
  const rounds: i32 = 600000 // bench:n
  const dots = process.argv.length > 1 && process.argv[1] === "dot"
  const xs = cloud(0.5)
  const ys = cloud(0.25)
  let total: f64 = 0.0
  for (let r: i32 = 0; r < rounds; r++) {
    const at: i32 = r % SIZE
    if (at >= 0 && at < toI32(xs.length)) {
      xs[at] = 1.0 - xs[at]
    }
    total += dots ? dot(xs, ys) : sum(xs)
  }
  console.log(`${dots ? "dot" : "sum"} ${total}`)
  return 0
}
