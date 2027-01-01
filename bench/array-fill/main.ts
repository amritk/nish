// What `new Array<i32>(n)` costs when a counted loop stores every slot right
// after it (WP65 S2): `main` builds such an array of 4096 slots in `fill`,
// `process.argv[1]` times over (default 2000), and prints a checksum of
// every slot it read back (outside the timed part) with the nanoseconds the builds took. A compiler that
// drops the zero fill the loop overwrites (`src/analysis/fill-dead.ts`)
// prints the same checksum as one that keeps it; only the time moves.
//
//   node bench/array-fill/run.mjs [--rounds N] [--base <nish>] [--ir]

const SLOTS: i32 = 4096

/** An array of `n` slots, each stored by the loop before any read. */
const fill = (n: i32, seed: i32): i32[] => {
  const xs = new Array<i32>(n)
  for (let i: i32 = 0; i < xs.length; i++) {
    xs[i] = i ^ seed
  }
  return xs
}

export const main = (): i32 => {
  const asked: i32 = toI32(process.argv.length) > 1 ? toI32(parseInt(process.argv[1])) : 2000
  let sum: i64 = 0
  let elapsed: i64 = 0
  for (let r: i32 = 0; r < asked; r += 1) {
    const t0: i64 = monotonicNanos()
    const xs = fill(SLOTS, r)
    elapsed += monotonicNanos() - t0
    for (const x of xs) {
      sum += toI64(x)
    }
  }
  console.log(`checksum ${sum} arrays ${asked} slots ${SLOTS} ns ${elapsed}`)
  return 0
}
