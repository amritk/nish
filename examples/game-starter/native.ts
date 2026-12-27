// game.ts in a window of its own, through nish/gfx: the same init, step and
// draw the page calls, run by runApp at 60 steps a second. Each step moves the
// window's key, mouse and focus records from nish/gfx/input's ring onto
// nish/host/game's, whose records are the first seven of the window's eight
// words (the eighth is when the event happened), so game.ts reads its keys
// exactly as it does in the browser; a pointer's pixel is scaled from the
// window to the frame. Each frame copies the frame game.ts painted into
// nish/gfx/framebuffer, which runApp stretches over the window. The game is
// silent here: its sounds are queued for a page that never drains them.
//
//   NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish examples/game-starter/native.ts --link game && ./game
//
// tests/gfx/game-starter-offscreen.ts runs the same game offscreen for 5
// frames on a fake clock, and tests/gfx/checks/game.js reads its pixels back.
//
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js links it
import { App, runApp } from "nish/gfx"
import { gfxPresentPixels } from "nish/gfx/framebuffer"
import { GFX_EVENT_WORDS, GFX_INPUT } from "nish/gfx/input"
import { GAME_FRAME, GAME_INPUT, GAME_SOUNDS, gameHeight, gameWidth } from "nish/host/game"
import { ringClear, ringFree, ringPush, ringShift, ringSize } from "nish/host/ring"
import { EVENT_FOCUS, EVENT_KEY, EVENT_MOUSE } from "nish/term"
import { draw, init, step } from "./game"

// game.ts's frame, 320 by 180, drawn three times over in a 960 by 540 window.
const SCALE: i32 = 3
const WINDOW_WIDTH: i32 = 960
const WINDOW_HEIGHT: i32 = 540
const STEP_MS: f64 = 1000.0 / 60.0

// The step clock game.ts reads, in milliseconds: one STEP_MS a step.
const CLOCK = new Float64Array(1)

/** Moves the window's key, mouse and focus records onto the game's ring; the rest are dropped. */
const forwardInput = (): void => {
  const record: i32[] = [0, 0, 0, 0, 0, 0, 0, 0]
  while (ringSize(GFX_INPUT) >= GFX_EVENT_WORDS) {
    for (let i: i32 = 0; i < GFX_EVENT_WORDS; i++) {
      record[i] = ringShift(GFX_INPUT)
    }
    const type: i32 = record[0]
    if (type === EVENT_MOUSE) {
      record[5] = record[5] / SCALE
      record[6] = record[6] / SCALE
    }
    if ((type === EVENT_KEY || type === EVENT_MOUSE || type === EVENT_FOCUS) && ringFree(GAME_INPUT) >= 7) {
      for (let i: i32 = 0; i < 7; i++) {
        ringPush(GAME_INPUT, record[i])
      }
    }
  }
}

/** One fixed step of game.ts, on its own clock. */
const nativeStep = (): void => {
  forwardInput()
  if (CLOCK.length > 0) {
    CLOCK[0] = CLOCK[0] + STEP_MS
    step(CLOCK[0])
  }
  // No page plays the sounds, so the queue is emptied rather than left full.
  ringClear(GAME_SOUNDS)
}

/** One frame of game.ts, painted into its frame and presented. */
const nativeDraw = (alpha: f64): void => {
  draw(alpha, STEP_MS)
  gfxPresentPixels(GAME_FRAME, gameWidth(), gameHeight())
}

export const main = (): number => {
  init(1)
  const app = new App(nativeDraw)
  app.step = nativeStep
  app.title = "game-starter"
  app.width = WINDOW_WIDTH
  app.height = WINDOW_HEIGHT
  return runApp(app)
}
