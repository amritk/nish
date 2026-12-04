// bench/gfx-swarm: the swarm demo's simulation (examples/gfx/demos/swarm-sim.ts)
// with nothing drawn, so it needs no GPU. It seeds `--count` boids (default
// 100,000), runs `--steps` fixed steps (default 100) and prints the swarm's
// hash and the steps' wall time:
//
//   main [--count N] [--steps N] [--threads 1] [--scalar]
//
// `--threads 1` runs step 2 on the calling thread instead of across every
// core with `parallelMapInto`, and `--scalar` a lane at a time instead of
// four. Every mode answers the same hash for the same count and steps, which
// is how bench/gfx-swarm/run.mjs and tests/gfx/checks/swarm.js hold them,
// and bench/gfx-swarm/step.c, its C twin, to one another. Seeding is not
// timed. bench/run.mjs counts one step of 10,000 boids on one thread under
// `--instructions`.
import { argv } from "nish:process"
import { SwarmMode, swarmCount, swarmHash, swarmInit, swarmStep } from "../../examples/gfx/demos/swarm-sim.ts"

/** The boids when `--count` is not given. */
const COUNT: i32 = 100000
/** The steps when `--steps` is not given. */
const STEPS: i32 = 100

/** The number after flag `name` in `args`, or `fallback`. */
const flagNumber = (args: string[], name: string, fallback: i32): i32 => {
  for (let i: i32 = 1; i < toI32(args.length) - 1; i++) {
    if (args[i] === name) {
      const v: f64 = Number(args[i + 1])
      return v >= 0.0 && v <= 1.0e9 ? toI32(v) : fallback
    }
  }
  return fallback
}

/** Whether flag `name` is in `args`. */
const flagGiven = (args: string[], name: string): boolean => {
  for (let i: i32 = 1; i < toI32(args.length); i++) {
    if (args[i] === name) {
      return true
    }
  }
  return false
}

export const main = (): i32 => {
  const args = argv
  const steps: i32 = flagNumber(args, "--steps", STEPS)
  const one: boolean = flagNumber(args, "--threads", 0) === 1
  const scalar: boolean = flagGiven(args, "--scalar")
  let mode: SwarmMode = SwarmMode.SimdParallel
  if (scalar) {
    mode = one ? SwarmMode.Scalar : SwarmMode.ScalarParallel
  } else if (one) {
    mode = SwarmMode.Simd
  }
  swarmInit(flagNumber(args, "--count", COUNT))
  const t0: i64 = monotonicNanos()
  for (let s: i32 = 0; s < steps; s++) {
    swarmStep(mode)
  }
  const t1: i64 = monotonicNanos()
  const ms: f64 = (toF64(t1) - toF64(t0)) / 1.0e6
  const per: f64 = steps > 0 ? ms / toF64(steps) : 0.0
  console.log(
    `swarm count ${swarmCount()} steps ${steps} ${scalar ? "scalar" : "simd"} threads ${one ? "1" : "all"} hash ${swarmHash()} ms ${ms} per-step ${per}`
  )
  return 0
}
