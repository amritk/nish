// `nish/gfx/noise`. The hashes were worked apart from the module, as the finalizer
// of MurmurHash3 on each place's three whole numbers. They are written as the 24
// bits they are, and compared for equality. The smooth values are the corners'
// hashes weighed by hand, and are held to 1e-12.
import { noise2, noise3, noiseFbm2, noiseHash2, noiseHash3 } from "nish/gfx/noise"

const HASHES: f64 = 16777216.0

// How many checks failed.
const failures = new Float64Array(1)

const verdict = (name: string, ok: boolean): void => {
  if (!ok) {
    failures[0] = failures[0] + 1.0
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
}

const checkHash = (name: string, got: f64, want: f64): void => {
  const ok = got * HASHES === want
  verdict(ok ? name : `${name}: ${got * HASHES}, want ${want}`, ok)
}

// A NaN is near nothing: no comparison with it holds.
const checkNear = (name: string, got: f64, want: f64): void => {
  const ok = Math.abs(got - want) <= 0.000000000001
  verdict(ok ? name : `${name}: ${got}, want ${want}`, ok)
}

const hashes = (): void => {
  checkHash("hash: 0, 0", noiseHash2(0.0, 0.0), 6565680.0)
  checkHash("hash: 1, 0", noiseHash2(1.0, 0.0), 16468450.0)
  checkHash("hash: 0, 1", noiseHash2(0.0, 1.0), 16260639.0)
  checkHash("hash: 1, 1", noiseHash2(1.0, 1.0), 789581.0)
  checkHash("hash: a place below 0", noiseHash2(-1.0, -1.0), 5230406.0)
  checkHash("hash: rounded down, not towards 0", noiseHash2(-0.25, -0.75), 5230406.0)
  checkHash("hash: a place inside a square", noiseHash2(3.9, -7.1), 4063910.0)
  checkHash("hash: near the limit", noiseHash2(-16777215.0, 16777215.0), 10000118.0)
  checkHash("hash: in space", noiseHash3(7.5, -2.5, 12.0), 6338812.0)
  checkHash("hash: the plane is the layer at 0", noiseHash3(1.0, 1.0, 0.5), 789581.0)
}

const smooth = (): void => {
  // A whole place is its own hash.
  checkHash("noise2: a corner", noise2(1.0, 0.0), 16468450.0)
  checkHash("noise3: a corner", noise3(0.0, 1.0, 1.0), 12680616.0)
  // Halfway between corners is their mean.
  checkHash("noise2: a middle", noise2(0.5, 0.5), (6565680.0 + 16468450.0 + 16260639.0 + 789581.0) / 4.0)
  checkHash(
    "noise3: a middle",
    noise3(0.5, 0.5, 0.5),
    (6565680.0 + 16468450.0 + 16260639.0 + 789581.0 + 14439170.0 + 4489238.0 + 12680616.0 + 11003203.0) / 8.0
  )
  // A quarter of the way weighs 5/32, and three quarters 27/32.
  const near: f64 = 6565680.0 * 27.0 + 16468450.0 * 5.0
  const far: f64 = 16260639.0 * 27.0 + 789581.0 * 5.0
  checkNear("noise2: off the middle", noise2(0.25, 0.75), (near * 5.0 + far * 27.0) / (1024.0 * HASHES))
  checkNear("noise2: below 0", noise2(-10.8125, 3.375), 0.5510967723773774)
  checkNear("noise3: through space", noise3(5.5, -2.25, 9.75), 0.18932654403033666)
}

const layered = (): void => {
  checkNear("fbm: one layer is the noise", noiseFbm2(1.25, -0.5, 1), noise2(1.25, -0.5))
  checkNear("fbm: five", noiseFbm2(1.25, -0.5, 5), 0.5939836511688847)
  checkNear("fbm: eight", noiseFbm2(1.25, -0.5, 8), 0.5911597221505408)
  checkNear("fbm: none reads as one", noiseFbm2(1.25, -0.5, 0), 0.7542047556489706)
  checkNear("fbm: below none reads as one", noiseFbm2(1.25, -0.5, -7), 0.7542047556489706)
  checkNear("fbm: more than eight reads as eight", noiseFbm2(1.25, -0.5, 99), 0.5911597221505408)
}

// Every answer is from 0 to 1, over places on both sides of 0.
const bounds = (): void => {
  let inside = true
  for (let i: i32 = 0; i < 2000; i++) {
    const x = toF64(i) * 0.37 - 370.0
    const y = 91.0 - toF64(i) * 0.61
    const hash = noiseHash2(x, y)
    const flat = noise2(x, y)
    const deep = noise3(x, y, x + y)
    const layers = noiseFbm2(x, y, 5)
    inside = inside && hash >= 0.0 && hash < 1.0 && flat >= 0.0 && flat <= 1.0
    inside = inside && deep >= 0.0 && deep <= 1.0 && layers >= 0.0 && layers <= 1.0
  }
  verdict("every answer is from 0 to 1", inside)
}

export const main = (): i32 => {
  hashes()
  smooth()
  layered()
  bounds()
  if (failures[0] > 0.0) {
    console.log(`${failures[0]} failed`)
    return 1
  }
  console.log("all passed")
  return 0
}
