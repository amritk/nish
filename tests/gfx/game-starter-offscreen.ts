// examples/game-starter/game.ts offscreen, as examples/game-starter/native.ts
// runs it in a window: game.ts's step on its own 60 Hz step clock, and each
// frame game.ts paints presented through nish/gfx/framebuffer. The run is
// FRAMES frames on a fake 60 Hz clock at the game's own 320 by 180, so each
// pixel read back is the one game.ts painted. It prints the frames drawn,
// the steps run and three pixels of the last frame, which
// tests/gfx/checks/game.js compares. The ball waits on the paddle for a
// serve all run. It answers 77 when no GPU adapter answers, which the check
// reads as a skip.
import { App, runApp } from "nish/gfx"
import { gfxPresentPixels } from "nish/gfx/framebuffer"
import { GAME_FRAME, GAME_SOUNDS, gameHeight, gameWidth } from "nish/host/game"
import { ringClear } from "nish/host/ring"
import { draw, init, step } from "../../examples/game-starter/game.ts"

const WIDTH: i32 = 320
const HEIGHT: i32 = 180
const FRAMES: i32 = 5
const STEP_MS: f64 = 1000.0 / 60.0

// The step clock game.ts reads, in milliseconds: one STEP_MS a step.
const CLOCK = new Float64Array(1)

/** `"r,g,b,a"` of the pixel at `x`, `y` of an RGBA frame `WIDTH` pixels wide. */
const pixelAt = (pixels: u8[], x: i32, y: i32): string => {
  const at: i32 = (y * WIDTH + x) * 4
  if (at < 0 || at + 3 >= toI32(pixels.length)) {
    return "none"
  }
  return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]},${pixels[at + 3]}`
}

/** One fixed step of game.ts, on its own clock; its sounds are dropped, as native.ts drops them. */
const offscreenStep = (): void => {
  if (CLOCK.length > 0) {
    CLOCK[0] = CLOCK[0] + STEP_MS
    step(CLOCK[0])
  }
  ringClear(GAME_SOUNDS)
}

/** One frame of game.ts, painted into its frame and presented. */
const offscreenDraw = (alpha: f64): void => {
  draw(alpha, STEP_MS)
  gfxPresentPixels(GAME_FRAME, gameWidth(), gameHeight())
}

export const main = (): number => {
  init(1)
  const app = new App(offscreenDraw)
  app.step = offscreenStep
  app.offscreen = true
  app.width = WIDTH
  app.height = HEIGHT
  app.frames = FRAMES
  app.fakeFrameMs = STEP_MS
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  console.log(`frames ${app.framesDrawn} steps ${app.stepsRun}`)
  // Inside the paddle, 48 wide at 136 to 184 and 4 tall at 164.
  console.log(`paddle ${pixelAt(app.pixels, 160, 166)}`)
  // The ball's centre, parked at 160, 159 on the paddle.
  console.log(`ball ${pixelAt(app.pixels, 160, 159)}`)
  // The top-left corner, under the gradient and nothing else.
  console.log(`corner ${pixelAt(app.pixels, 0, 0)}`)
  return 0
}
