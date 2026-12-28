// Ported to Nish from Blood's benchmark suite
// (https://github.com/anomalyco/blood-benchmarks). Copyright (c) 2026 Anomaly.
// Used under the MIT License; see bench/blood/LICENSE.
// Upstream file: benches/clbg-kernels/nbody/main.blood, at commit 0e90979.
// The program is the Computer Language Benchmarks Game's nbody,
// https://benchmarksgame-team.pages.debian.net/benchmarksgame/.
// Copyright (c) 2004-2008 Brent Fulgham, 2005-2025 Isaac Gouy.
// Revised BSD licence; see bench/LICENSE-benchmarksgame.md.
//
import { toFixed } from "nish/text"

// The Sun and the four outer planets under a symplectic Euler step: 5 bodies
// as seven columns of 5 numbers, the layout Blood's and C's version share.
// Prints the energy before and after n steps.

const PI: f64 = 3.141592653589793
const SOLAR_MASS: f64 = 4.0 * PI * PI
const DAYS_PER_YEAR: f64 = 365.24

class System {
  x: f64[]
  y: f64[]
  z: f64[]
  vx: f64[]
  vy: f64[]
  vz: f64[]
  mass: f64[]
  constructor() {
    this.x = [0.0, 4.8414314424647209, 8.34336671824457987, 12.894369562139131, 15.3796971148509165]
    this.y = [0.0, -1.16032004402742839, 4.12479856412430479, -15.1111514016986312, -25.9193146099879641]
    this.z = [0.0, -0.103622044471123109, -0.403523417114321381, -0.223307578892655734, 0.179258772950371181]
    this.vx = [
      0.0,
      1.66007664274403694e-3 * DAYS_PER_YEAR,
      -2.76742510726862411e-3 * DAYS_PER_YEAR,
      2.96460137564761618e-3 * DAYS_PER_YEAR,
      2.68067772490389322e-3 * DAYS_PER_YEAR,
    ]
    this.vy = [
      0.0,
      7.69901118419740425e-3 * DAYS_PER_YEAR,
      4.99852801234917238e-3 * DAYS_PER_YEAR,
      2.3784717395948095e-3 * DAYS_PER_YEAR,
      1.62824170038242295e-3 * DAYS_PER_YEAR,
    ]
    this.vz = [
      0.0,
      -6.90460016972063023e-5 * DAYS_PER_YEAR,
      2.30417297573763929e-5 * DAYS_PER_YEAR,
      -2.96589568540237556e-5 * DAYS_PER_YEAR,
      -9.5159225451971587e-5 * DAYS_PER_YEAR,
    ]
    this.mass = [
      SOLAR_MASS,
      9.54791938424326609e-4 * SOLAR_MASS,
      2.85885980666130812e-4 * SOLAR_MASS,
      4.36624404335156298e-5 * SOLAR_MASS,
      5.15138902046611451e-5 * SOLAR_MASS,
    ]
  }
}

const offsetMomentum = (s: System): void => {
  let px: f64 = 0.0
  let py: f64 = 0.0
  let pz: f64 = 0.0
  for (let i: i32 = 0; i < 5; i++) {
    px += s.vx[i] * s.mass[i]
    py += s.vy[i] * s.mass[i]
    pz += s.vz[i] * s.mass[i]
  }
  s.vx[0] = -px / SOLAR_MASS
  s.vy[0] = -py / SOLAR_MASS
  s.vz[0] = -pz / SOLAR_MASS
}

const energy = (s: System): f64 => {
  let e: f64 = 0.0
  for (let i: i32 = 0; i < 5; i++) {
    e += 0.5 * s.mass[i] * (s.vx[i] * s.vx[i] + s.vy[i] * s.vy[i] + s.vz[i] * s.vz[i])
    for (let j: i32 = i + 1; j < 5; j++) {
      const dx = s.x[i] - s.x[j]
      const dy = s.y[i] - s.y[j]
      const dz = s.z[i] - s.z[j]
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
      e -= (s.mass[i] * s.mass[j]) / dist
    }
  }
  return e
}

const advanceSteps = (s: System, n: i32, dt: f64): void => {
  const { x, y, z, vx, vy, vz, mass } = s
  // Blood's and C's columns are 5 long by their type. Tested once here, the
  // length proves every index below, so the loop has no bounds checks.
  if (x.length < 5 || y.length < 5 || z.length < 5 || mass.length < 5) {
    return
  }
  if (vx.length < 5 || vy.length < 5 || vz.length < 5) {
    return
  }
  for (let step: i32 = 0; step < n; step++) {
    for (let i: i32 = 0; i < 5; i++) {
      const xi = x[i]
      const yi = y[i]
      const zi = z[i]
      const mi = mass[i]
      for (let j: i32 = i + 1; j < 5; j++) {
        const dx = xi - x[j]
        const dy = yi - y[j]
        const dz = zi - z[j]
        const dsquared = dx * dx + dy * dy + dz * dz
        const distance = Math.sqrt(dsquared)
        const mag = dt / (dsquared * distance)
        const mjm = mass[j] * mag
        const mim = mi * mag
        vx[i] -= dx * mjm
        vy[i] -= dy * mjm
        vz[i] -= dz * mjm
        vx[j] += dx * mim
        vy[j] += dy * mim
        vz[j] += dz * mim
      }
    }
    for (let i: i32 = 0; i < 5; i++) {
      x[i] += dt * vx[i]
      y[i] += dt * vy[i]
      z[i] += dt * vz[i]
    }
  }
}

export const main = (): i32 => {
  const args = process.argv
  const n: i32 = args.length > 1 ? parseInt(args[1]) : 5000000
  const s = new System()
  offsetMomentum(s)
  console.log(toFixed(energy(s), 9))
  advanceSteps(s, n, 0.01)
  console.log(toFixed(energy(s), 9))
  return 0
}
