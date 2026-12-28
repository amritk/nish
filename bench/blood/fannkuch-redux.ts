// Ported to Nish from Blood's benchmark suite
// (https://github.com/anomalyco/blood-benchmarks). Copyright (c) 2026 Anomaly.
// Used under the MIT License; see bench/blood/LICENSE.
// Upstream file: benches/clbg-kernels/fannkuch-redux/main.blood, at commit 0e90979.
// The program is the Computer Language Benchmarks Game's fannkuch-redux,
// https://benchmarksgame-team.pages.debian.net/benchmarksgame/.
// Copyright (c) 2004-2008 Brent Fulgham, 2005-2025 Isaac Gouy.
// Revised BSD licence; see bench/LICENSE-benchmarksgame.md.
//
// Every permutation of n pancakes in the Benchmarks Game's order, with the
// most flips any of them needs and the alternating checksum. The three vectors
// hold 64-bit elements, as Blood's `[u64]` does.

class Outcome {
  checksum: i64
  maxFlips: i64
  constructor(checksum: i64, maxFlips: i64) {
    this.checksum = checksum
    this.maxFlips = maxFlips
  }
}

const fannkuch = (n: i64): Outcome => {
  const perm = new Array<i64>(n)
  const perm1 = new Array<i64>(n)
  const count = new Array<i64>(n)
  for (let i: i64 = 0; i < n; i++) {
    perm1[i] = i
  }
  let maxFlips: i64 = 0
  let permCount: i64 = 0
  let checksum: i64 = 0
  let r: i64 = n

  while (true) {
    while (r !== 1) {
      count[r - 1] = r
      r -= 1
    }
    for (let i: i64 = 0; i < n; i++) {
      perm[i] = perm1[i]
    }
    let flips: i64 = 0
    while (true) {
      const k = perm[0]
      if (k === 0) {
        break
      }
      const k2 = (k + 1) >> 1
      for (let i: i64 = 0; i < k2; i++) {
        const tmp = perm[i]
        perm[i] = perm[k - i]
        perm[k - i] = tmp
      }
      flips += 1
    }
    if (flips > maxFlips) {
      maxFlips = flips
    }
    if ((permCount & 1) === 0) {
      checksum += flips
    } else {
      checksum -= flips
    }
    while (true) {
      if (r === n) {
        return new Outcome(checksum, maxFlips)
      }
      const perm0 = perm1[0]
      let i: i64 = 0
      while (i < r) {
        const j = i + 1
        perm1[i] = perm1[j]
        i = j
      }
      perm1[r] = perm0
      count[r] -= 1
      if (count[r] > 0) {
        break
      }
      r += 1
    }
    permCount += 1
  }
}

export const main = (): i32 => {
  const args = process.argv
  const n: i64 = args.length > 1 ? toI64(parseInt(args[1])) : 10
  const res = fannkuch(n)
  console.log(`${res.checksum}`)
  console.log(`Pfannkuchen(${n}) = ${res.maxFlips}`)
  return 0
}
