// Ported to Nish from Blood's benchmark suite
// (https://github.com/anomalyco/blood-benchmarks). Copyright (c) 2026 Anomaly.
// Used under the MIT License; see bench/blood/LICENSE.
// Upstream file: benches/clbg-kernels/mandelbrot/main.blood, at commit 0e90979.
// The program is the Computer Language Benchmarks Game's mandelbrot,
// https://benchmarksgame-team.pages.debian.net/benchmarksgame/.
// Copyright (c) 2004-2008 Brent Fulgham, 2005-2025 Isaac Gouy.
// Revised BSD licence; see bench/LICENSE-benchmarksgame.md.
//
// An n x n bitmap of the Mandelbrot set, one bit a pixel, written to stdout
// as a binary PBM (P4) in one write at the end.

const ITER: i32 = 50
const LIMIT_SQ: f64 = 4.0

export const main = (): i32 => {
  const args = process.argv
  const n: i32 = args.length > 1 ? parseInt(args[1]) : 4000
  const header = `P4\n${n} ${n}\n`
  const rowBytes = (n + 7) >> 3
  const out = new Array<u8>(header.length + rowBytes * n)
  let at: i32 = 0
  while (at < header.length) {
    out[at] = toU8(header.charCodeAt(at))
    at += 1
  }

  const invN: f64 = 2.0 / toF64(n)
  const tailShift: i32 = 8 - (n & 7)

  for (let y: i32 = 0; y < n; y++) {
    const ci = toF64(y) * invN - 1.0
    let byteAcc: i32 = 0
    let bitNum: i32 = 0
    for (let x: i32 = 0; x < n; x++) {
      const cr = toF64(x) * invN - 1.5
      let zr: f64 = 0.0
      let zi: f64 = 0.0
      let tr: f64 = 0.0
      let ti: f64 = 0.0
      let i: i32 = 0
      while (i < ITER && tr + ti <= LIMIT_SQ) {
        zi = 2.0 * zr * zi + ci
        zr = tr - ti + cr
        tr = zr * zr
        ti = zi * zi
        i += 1
      }
      byteAcc = byteAcc << 1
      if (tr + ti <= LIMIT_SQ) {
        byteAcc = byteAcc | 1
      }
      bitNum += 1
      if (bitNum === 8) {
        out[at] = toU8(byteAcc)
        at += 1
        byteAcc = 0
        bitNum = 0
      } else if (x === n - 1) {
        byteAcc = byteAcc << tailShift
        out[at] = toU8(byteAcc)
        at += 1
        byteAcc = 0
        bitNum = 0
      }
    }
  }
  return writeBytes(out, 0, toI32(out.length)) < 0 ? 1 : 0
}
