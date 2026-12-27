// nish/gfx's step moments and touch times, one line a rule, for
// tests/gfx/checks/touch-time.js. It imports nothing the GPU library is
// needed for, so it links with clang alone.
import { FrameClock, GFX_APP, GFX_APP_STEP_AT } from "nish/gfx/clock"
import {
  GFX_EVENT_TOUCH,
  GFX_INPUT,
  GFX_INPUT_EVENTS,
  GFX_TOUCHES,
  GfxInput,
  GfxTouch,
  gfxEventTime,
  gfxPushInput,
  gfxPushWindowEvent,
  gfxReadInput,
} from "nish/gfx/input"
import { GfxDrag } from "nish/gfx/touch"
import { ACTION_PRESS } from "nish/term"

const DOWN: i32 = 9
const UP: i32 = 10
const MOVE: i32 = 11
const RATE: f64 = 100.0
const STEP_MS: f64 = 10.0

/** Pushes finger `id`'s event of `kind`, which happened `ms` after the app opened, or gave no time below 0. */
const finger = (kind: i32, id: i32, ms: f64): i32 =>
  gfxPushWindowEvent([kind, 0, id, 0, 20, 20, 0, 0, 640, 360, ms < 0.0 ? 0 : gfxEventTime(ms)])

/** Reads the step that stands for `ms`. */
const stepAt = (ms: f64): GfxInput => {
  GFX_APP[GFX_APP_STEP_AT] = ms
  return gfxReadInput()
}

/** What a game reads of touch `i`: down, pressed, released, then its two times. */
const say = (rule: string, input: GfxInput, i: i32): void => {
  const t: GfxTouch | null = input.touch(i)
  if (t === null) {
    console.log(`${rule} none`)
    return
  }
  console.log(`${rule} ${t.down} ${t.pressed} ${t.released} ${t.downAt} ${t.changedAt}`)
}

/** Turns `clock` at `nowMs` and prints the moments of the steps it ran. */
const moments = (rule: string, clock: FrameClock, nowMs: f64): void => {
  const steps = clock.advance(nowMs)
  const line: string[] = [rule]
  for (let i: i32 = 0; i < steps; i++) {
    line.push(`${clock.stepAt(i, steps)}`)
  }
  console.log(line.join(" "))
}

/** The moments of a frame's steps: a slow one, the next, a pause cut short and the one after it. */
const clockLines = (): void => {
  const clock = new FrameClock(RATE, 4)
  moments("first frame", clock, 0.0)
  moments("slow frame", clock, 34.0)
  moments("next frame", clock, 46.0)
  moments("cut frame", clock, 1046.0)
  moments("after the cut", clock, 1058.0)
}

/** One finger, landing and lifting inside a step or across several. */
const touchLines = (): void => {
  finger(DOWN, 1, 101.5)
  finger(UP, 1, 104.25)
  say("tap", stepAt(100.0), 0)
  say("after the tap", stepAt(110.0), 0)

  finger(DOWN, 1, 111.0)
  say("landed", stepAt(120.0), 0)
  say("held", stepAt(130.0), 0)
  finger(MOVE, 1, 132.5)
  say("moved", stepAt(140.0), 0)
  finger(UP, 1, 141.125)
  say("lifted", stepAt(150.0), 0)
  say("gone", stepAt(160.0), 0)

  finger(DOWN, 1, 161.0)
  finger(UP, 1, 162.0)
  finger(DOWN, 1, 163.0)
  const twice = stepAt(170.0)
  say("double tap, first", twice, 0)
  say("double tap, second", twice, 1)
  finger(UP, 1, 171.0)
  say("double tap, lifted", stepAt(180.0), 1)
  stepAt(190.0)

  finger(DOWN, 1, -1.0)
  say("no time", stepAt(200.5), 0)
  finger(UP, 1, -1.0)
  say("no time, lifted", stepAt(210.5), 0)
  stepAt(220.0)
}

/** Ten fingers down and an eleventh, then one lifting as another lands. */
const slotLines = (): void => {
  for (let i: i32 = 0; i < GFX_TOUCHES; i++) {
    finger(DOWN, i, 300.0)
  }
  finger(DOWN, 10, 301.0)
  finger(UP, 10, 302.0)
  const full = stepAt(310.0)
  let pressed: f64 = 0.0
  let released: f64 = 0.0
  for (const t of full.touches) {
    pressed += t.pressed ? 1.0 : 0.0
    released += t.released ? 1.0 : 0.0
  }
  console.log(`eleven fingers ${full.touchCount()} ${pressed} ${released}`)
  finger(UP, 3, 311.0)
  finger(DOWN, 11, 312.0)
  const busy = stepAt(320.0)
  say("lifted slot", busy, 3)
  console.log(`its step ${busy.touchCount()}`)
  finger(DOWN, 12, 321.0)
  say("lifted slot, reused", stepAt(330.0), 3)
  finger(UP, 12, 331.0)
  for (let i: i32 = 0; i < GFX_TOUCHES; i++) {
    finger(UP, i, 331.0)
  }
  stepAt(340.0)
  console.log(`all up ${stepAt(350.0).touchCount()}`)
}

/** A lift a full ring refuses: it arrives with the next read, and still says when it happened. */
const keptLines = (): void => {
  finger(DOWN, 1, 401.0)
  stepAt(410.0)
  for (let i: i32 = 0; i < GFX_INPUT_EVENTS; i++) {
    gfxPushInput(GFX_EVENT_TOUCH, 50, 0, 0, ACTION_PRESS, 1, 1)
  }
  console.log(`full ring ${toI32(GFX_INPUT.length)} ${finger(UP, 1, 412.5)}`)
  const late = stepAt(420.0)
  say("kept lift", (late.touch(0)?.released ?? false) ? late : stepAt(430.0), 0)
  // The finger that filled the ring.
  finger(UP, 50, 431.0)
  stepAt(440.0)
}

/** Steps `drag` at `ms` and prints whether it tapped, whether a finger is down, and which. */
const dragStep = (rule: string, drag: GfxDrag, ms: f64): void => {
  drag.update(stepAt(ms), STEP_MS)
  console.log(`${rule} ${drag.tapped} ${drag.down} ${drag.touchId}`)
}

/** What GfxDrag makes of fingers that land and lift inside one step; each rule ends with every finger up. */
const dragLines = (): void => {
  const drag = new GfxDrag(8.0, 500.0)
  drag.update(stepAt(520.0), STEP_MS)
  finger(DOWN, 1, 521.0)
  finger(UP, 1, 522.0)
  dragStep("drag tap", drag, 530.0)
  dragStep("drag tap, after", drag, 540.0)

  // A tap, then a finger that stays.
  finger(DOWN, 1, 541.0)
  finger(UP, 1, 543.0)
  finger(DOWN, 2, 545.0)
  dragStep("tap then land", drag, 550.0)
  finger(UP, 2, 551.0)
  dragStep("tap then land, its lift", drag, 560.0)
  dragStep("tap then land, after", drag, 570.0)

  // Two taps, one after the other.
  finger(DOWN, 1, 571.0)
  finger(UP, 1, 573.0)
  finger(DOWN, 2, 575.0)
  finger(UP, 2, 577.0)
  dragStep("two taps", drag, 580.0)
  dragStep("two taps, after", drag, 590.0)

  // Two fingers down at once, both up again inside the step: no tap, and the next finger starts afresh.
  finger(DOWN, 1, 591.0)
  finger(DOWN, 2, 593.0)
  finger(UP, 1, 595.0)
  finger(UP, 2, 597.0)
  dragStep("two at once", drag, 600.0)
  finger(DOWN, 3, 601.0)
  dragStep("two at once, the next", drag, 610.0)
  finger(UP, 3, 611.0)
  dragStep("two at once, its lift", drag, 620.0)

  // A finger held from an earlier step lifts and lands again.
  finger(DOWN, 1, 621.0)
  dragStep("held", drag, 630.0)
  finger(UP, 1, 631.0)
  finger(DOWN, 1, 633.0)
  dragStep("held, lifts and lands", drag, 640.0)

  // A second finger inside a step ends the drag that is held.
  finger(DOWN, 2, 641.0)
  finger(UP, 2, 642.0)
  drag.update(stepAt(650.0), STEP_MS)
  finger(UP, 1, 651.0)
  dragStep("held, a tap beside it", drag, 660.0)
}

/**
 * Prints every rule's line.
 *
 * @returns 0
 */
export const main = (): i32 => {
  const zero: f64 = 0.0
  clockLines()
  console.log(
    `event time ${gfxEventTime(1.5)} ${gfxEventTime(0.0)} ${gfxEventTime(-5.0)} ${gfxEventTime(0.0 / zero)} ${gfxEventTime(1e12)}`
  )
  touchLines()
  slotLines()
  keptLines()
  dragLines()
  return 0
}
