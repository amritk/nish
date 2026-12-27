// A game that logs what each step reads of its first finger, for
// tests/gfx/checks/touch-time.js. `main` turns its loop natively on a clock of
// its own; `start` is what tests/gfx/touch-time-page.mjs starts on a stand-in
// page, whose frames and pointer events happen at the same moments.
import { App, appScheduler, runApp, runFrame } from "nish/gfx"
import { FrameScheduler, GFX_APP, GFX_APP_STEP_AT } from "nish/gfx/clock"
import { gfxEventTime, gfxPushWindowEvent, gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"

/** A step's [at, down, pressed, released, downAt, changedAt], the steps one after the other. */
export const STEP_LOG = new Float64Array(240)
/** [0] the steps logged. */
export const STEPS_LOGGED = new Int32Array(1)
/** [0] the moment the last frame drawn stood for. */
export const DRAWN_AT = new Float64Array(1)
const MAX_LOGGED: i32 = 40

const SECOND_STEPS: f64 = 100.0
const DOWN: i32 = 9
const UP: i32 = 10
const MOVE: i32 = 11

/** Logs what the step reads. */
export const step = (): void => {
  const input = gfxReadInput()
  const t = input.touch(0)
  const n: i32 = STEPS_LOGGED[0]
  if (t === null || n < 0 || n >= MAX_LOGGED) {
    return
  }
  const row: i32 = 6 * n
  STEP_LOG[row] = input.at
  STEP_LOG[row + 1] = t.down ? 1.0 : 0.0
  STEP_LOG[row + 2] = t.pressed ? 1.0 : 0.0
  STEP_LOG[row + 3] = t.released ? 1.0 : 0.0
  STEP_LOG[row + 4] = t.downAt
  STEP_LOG[row + 5] = t.changedAt
  STEPS_LOGGED[0] = n + 1
}

/** Clears the window. */
export const draw = (alpha: f64): void => {
  DRAWN_AT[0] = GFX_APP[GFX_APP_STEP_AT]
  const batch = new SpriteBatch(new Camera2D(64.0, 40.0))
  batch.clear(0.0, 0.0, 0.0)
  batch.end()
}

const game = (): App => {
  const app = new App(draw)
  app.step = step
  app.stepsPerSecond = SECOND_STEPS
  return app
}

/**
 * Starts the game.
 *
 * @returns runApp's status
 */
export const start = (): i32 => runApp(game())

/** Finger 1's event of `kind`, `ms` after the app opened. */
const finger = (kind: i32, ms: f64): void => {
  gfxPushWindowEvent([kind, 0, 1, 0, 8, 8, 0, 0, 64, 40, gfxEventTime(ms)])
}

/**
 * Turns the loop by hand, with no window and no GPU, and prints each step.
 *
 * @returns 0
 */
export const main = (): i32 => {
  const app = game()
  const sched: FrameScheduler = appScheduler(app)
  runFrame(app, sched, 0.0)
  runFrame(app, sched, 14.0)
  finger(DOWN, 21.5)
  finger(UP, 24.25)
  runFrame(app, sched, 46.0)
  console.log(`outside a step ${gfxReadInput().at}`)
  finger(DOWN, 1040.125)
  runFrame(app, sched, 1046.0)
  finger(MOVE, 1050.5)
  runFrame(app, sched, 1056.0)
  finger(UP, 1059.0)
  runFrame(app, sched, 1066.0)
  for (let i: i32 = 0; i < STEPS_LOGGED[0] && i < MAX_LOGGED; i++) {
    const row: i32 = 6 * i
    const words: string[] = []
    for (let j: i32 = 0; j < 6; j++) {
      words.push(`${STEP_LOG[row + j]}`)
    }
    console.log(words.join(" "))
  }
  return 0
}
