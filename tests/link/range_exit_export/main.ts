// WP15 §2.4, exit facts (#2223) stop at a module: `inRange` in `fits.ts`
// leaves `0 <= i < xs.length` on every return that answers true, but it is
// exported and in another module, so `pick` takes nothing from it and keeps
// its bounds check (`tests/run.js` counts it in the emitted `main.ll`).
// `arr_bounds_exit_fact` is the same call within one module, proven.
import { inRange } from "./fits"

const pick = (xs: i32[], i: i32): i32 => {
  if (inRange(xs, i)) {
    return xs[i]
  }
  return 0
}

export const main = (): number => {
  const ys: i32[] = [7, 8, 9]
  console.log(`${pick(ys, 2)} ${pick(ys, 3)}`)
  return 0
}
