/**
 * `nish/gfx/ease` — values that settle into place at one speed on any screen.
 *
 * `value += (target - value) * 0.1` every frame moves more than twice as fast
 * at 144 frames a second as at 60. `dampTo` takes the seconds that passed and
 * gives the answer for them, so a second split into 30 steps, 60 or 144 ends in
 * one place.
 *
 * Everything here is `f64`, as the seconds a hook is given are, and pure
 * arithmetic: no function allocates, which `tests/run.js`'s "nish/gfx/ease: no
 * function allocates" pins on the emitted IR, and none has a panic site.
 */

// Half a turn and a whole one, in radians.
const HALF_TURN: f64 = 3.141592653589793
const TURN: f64 = 6.283185307179586

/**
 * Move a value toward a target, fast at first and slower as it nears: the gap
 * shrinks by the same part in every second. Call it once a frame with the
 * frame's seconds.
 *
 * It never passes the target. With a `rate` or `dt` of 0 or below it stays
 * where it is.
 *
 * @param from the value now
 * @param to the value to settle at
 * @param rate how fast, in parts a second: the gap halves every `0.693 / rate` seconds, so 10 is brisk and 2 is lazy
 * @param dt the seconds since the last call
 * @returns the value after `dt` seconds
 */
export const dampTo = (from: f64, to: f64, rate: f64, dt: f64): f64 =>
  rate > 0.0 && dt > 0.0 ? to + (from - to) * Math.exp(-rate * dt) : from

/**
 * `dampTo` for an angle: it goes the short way round, so a heading of 350
 * degrees sent to 10 turns by 20 and not by 340.
 *
 * The answer carries on from `from` and is not brought back into one turn, so
 * nothing jumps on the way: from 350 degrees it settles at 370, which is 10.
 *
 * @param from the angle now, in radians
 * @param to the angle to settle at, in radians, in any turn
 * @param rate how fast, as `dampTo` takes it
 * @param dt the seconds since the last call
 * @returns the angle after `dt` seconds, in radians
 */
export const dampAngle = (from: f64, to: f64, rate: f64, dt: f64): f64 => {
  const gap = to - from
  const near = gap - TURN * Math.floor((gap + HALF_TURN) / TURN)
  return dampTo(from, from + near, rate, dt)
}

/**
 * A smooth step from 0 to 1 as `x` goes from one edge to the other, flat at
 * both ends: WGSL's and GLSL's `smoothstep`, `t * t * (3 - 2 * t)`.
 *
 * An `edge0` above `edge1` steps down instead of up. With the two equal there is
 * no room to be smooth, and it is 0 below them and 1 from them on.
 *
 * @param edge0 where the answer leaves 0
 * @param edge1 where it reaches 1
 * @param x the value to place between them
 * @returns 0 to 1
 */
export const smoothstep = (edge0: f64, edge1: f64, x: f64): f64 => {
  if (edge0 === edge1) {
    return x < edge0 ? 0.0 : 1.0
  }
  const along = (x - edge0) / (edge1 - edge0)
  const t = Math.min(Math.max(along, 0.0), 1.0)
  return t * t * (3.0 - 2.0 * t)
}
