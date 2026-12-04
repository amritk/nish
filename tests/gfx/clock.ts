// nish/gfx/clock's rules on a fake clock, one line a case, which
// tests/gfx/checks/game.js checks and replays through runtime/page-gfx.mjs's
// copy of the clock, so the two loops cannot drift apart. It reads no clock
// and opens no GPU: every frame's time is a number this file hands in.
import { FrameClock, FrameScheduler, GFX_RUN_CONTINUOUS, GFX_RUN_WAIT_EVENTS } from "nish/gfx/clock"

const RATE: f64 = 60.0
const ZERO: f64 = 0.0
const SECOND: f64 = 1000.0
const STEP: f64 = 1000.0 / 60.0
const HOUR: f64 = 3600000.0
const LONG_CAP: i32 = 100

/** Runs the scheduler's frame if one is due, and answers its steps or -1 for a wait. */
const turn = (sched: FrameScheduler, nowMs: f64): i32 => {
  if (!sched.due()) {
    return -1
  }
  return sched.begin(nowMs)
}

export const main = (): number => {
  // The cap: a second's stall is held to 250 ms, 15 steps, and the cap runs 8
  // of them and drops the rest, so the next frame runs 1, not 8 more.
  const capped = new FrameClock(RATE, 8)
  const first = capped.advance(ZERO)
  const stalled = capped.advance(SECOND)
  const stalledMs = toI32(capped.frameMs)
  const next = capped.advance(SECOND + STEP)
  console.log(`cap first ${first} stalled ${stalled} frameMs ${stalledMs} next ${next}`)

  // The clamp alone: with a cap of 100, the same stall runs 15 steps.
  const clamped = new FrameClock(RATE, LONG_CAP)
  clamped.advance(ZERO)
  const fifteen = clamped.advance(SECOND)
  const clampedMs = toI32(clamped.frameMs)
  console.log(`clamp steps ${fifteen} frameMs ${clampedMs}`)

  // Continuous: a frame is due every turn, asked or not.
  const always = new FrameScheduler(RATE, 8, GFX_RUN_CONTINUOUS)
  let due: i32 = 0
  for (let i: i32 = 0; i < 4; i++) {
    if (turn(always, toF64(i) * STEP) >= 0) {
      due++
    }
  }
  console.log(`continuous due ${due} of 4`)

  // Wait-events: the first frame is due, then nothing until asked; three asks
  // are one frame, and the frame after an hour's wait runs no step, and the
  // turn after it waits again.
  const waiting = new FrameScheduler(RATE, 8, GFX_RUN_WAIT_EVENTS)
  const opening = turn(waiting, ZERO)
  let waits: i32 = 0
  for (let i: i32 = 1; i <= 3; i++) {
    if (turn(waiting, toF64(i) * STEP) < 0) {
      waits++
    }
  }
  waiting.request()
  waiting.request()
  waiting.request()
  const woken = turn(waiting, HOUR)
  const quiet = turn(waiting, HOUR)
  console.log(`wait opening ${opening} idle ${waits} woken ${woken} quiet ${quiet}`)

  // An ask the loop takes before it waits runs on the running clock: a step later, one step.
  const busy = new FrameScheduler(RATE, 8, GFX_RUN_WAIT_EVENTS)
  turn(busy, ZERO)
  busy.request()
  const asked = turn(busy, STEP)
  console.log(`wait asked ${asked}`)
  return 0
}
