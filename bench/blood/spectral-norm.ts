// Ported to Nish from Blood's benchmark suite
// (https://github.com/anomalyco/blood-benchmarks). Copyright (c) 2026 Anomaly.
// Used under the MIT License; see bench/blood/LICENSE.
// Upstream file: benches/clbg-kernels/spectral-norm/main.blood, at commit 0e90979.
// The program is the Computer Language Benchmarks Game's spectral-norm,
// https://benchmarksgame-team.pages.debian.net/benchmarksgame/.
// Copyright (c) 2004-2008 Brent Fulgham, 2005-2025 Isaac Gouy.
// Revised BSD licence; see bench/LICENSE-benchmarksgame.md.
//
import { toFixed } from "nish/text"

// The spectral norm of the infinite matrix A(i, j) by power iteration, with
// A's entries computed as they are read. The denominator is worked out in 64
// bits, as Blood's `u64` is: an i32 one would convert to f64 in fewer
// instructions. The indexes are i32, which the bounds prover follows.

const evalA = (i: i32, j: i32): f64 => {
  const s = toI64(i) + toI64(j)
  const denom = ((s * (s + 1)) >> 1) + toI64(i) + 1
  return 1.0 / toF64(denom)
}

const evalATimesU = (n: i32, u: f64[], au: f64[]): void => {
  if (n > u.length || n > au.length) {
    return
  }
  for (let i: i32 = 0; i < n; i++) {
    let sum: f64 = 0.0
    for (let j: i32 = 0; j < n; j++) {
      sum += evalA(i, j) * u[j]
    }
    au[i] = sum
  }
}

const evalAtTimesU = (n: i32, u: f64[], atu: f64[]): void => {
  if (n > u.length || n > atu.length) {
    return
  }
  for (let i: i32 = 0; i < n; i++) {
    let sum: f64 = 0.0
    for (let j: i32 = 0; j < n; j++) {
      sum += evalA(j, i) * u[j]
    }
    atu[i] = sum
  }
}

const evalAtaTimesU = (n: i32, u: f64[], atau: f64[], tmp: f64[]): void => {
  evalATimesU(n, u, tmp)
  evalAtTimesU(n, tmp, atau)
}

export const main = (): i32 => {
  const args = process.argv
  const n: i32 = args.length > 1 ? parseInt(args[1]) : 2500
  const u = new Array<f64>(n)
  const v = new Array<f64>(n)
  const tmp = new Array<f64>(n)
  for (let i: i32 = 0; i < n; i++) {
    u[i] = 1.0
  }
  for (let iter: i32 = 0; iter < 10; iter++) {
    evalAtaTimesU(n, u, v, tmp)
    evalAtaTimesU(n, v, u, tmp)
  }
  let vbv: f64 = 0.0
  let vv: f64 = 0.0
  for (let i: i32 = 0; i < n; i++) {
    const vi = v[i]
    vbv += u[i] * vi
    vv += vi * vi
  }
  console.log(toFixed(Math.sqrt(vbv / vv), 9))
  return 0
}
