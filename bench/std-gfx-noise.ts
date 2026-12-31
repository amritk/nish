// What nish/gfx/noise costs a program that asks it where things stand: `n`
// places on a plane, at each the height of the ground in five octaves, a gust
// of wind from a third place that moves on, and the two hashes that say whether
// a stone lies there and how large it is. It prints a sum (mod 2^32) over the
// stones and the heights.
import { noise2, noise3, noiseFbm2, noiseHash2, noiseHash3 } from "nish/gfx/noise"
import { wrappingAdd } from "nish:unsafe"

export const main = (): i32 => {
  const n: i32 = 200000 // bench:n
  let check: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    const x: f64 = toF64(i & 511) * 0.375 - 96.0
    const y: f64 = toF64(i >> 9) * 0.375 - 72.0
    const ground = noiseFbm2(x * 0.125, y * 0.125, 5) + noise2(x, y) * 0.0625
    const wind = noise3(x * 0.25, y * 0.25, toF64(i) * 0.001)
    let size: f64 = 0.0
    if (noiseHash2(x, y) > 0.875) {
      size = noiseHash3(x, y, 1.0)
    }
    check = wrappingAdd(check, toI32((ground + wind + size) * 65536.0))
  }
  console.log(`${check}`)
  return 0
}
