// examples/gfx/sprites.ts offscreen: FRAMES frames on a fake 60 Hz clock,
// then the steps and frames run and four pixels of the last frame, which
// tests/gfx/checks/game.js compares; then the same game under
// GFX_RUN_WAIT_EVENTS for as many turns, which draws its first frame and
// waits out the rest, since nothing asks for another. It answers 77 when no GPU adapter
// answers, which the check reads as a skip.
import { App, runApp } from "nish/gfx"
import { GFX_RUN_WAIT_EVENTS } from "nish/gfx/clock"
import { addAtlas, drawFrame, SIZE, step } from "../../examples/gfx/sprites-game.ts"

const FRAMES: i32 = 5
const FRAME_MS: f64 = 1000.0 / 60.0

/** `"r,g,b,a"` of the pixel at `x`, `y` of an RGBA frame `SIZE` pixels wide. */
const pixelAt = (pixels: u8[], x: i32, y: i32): string => {
  const at: i32 = (y * SIZE + x) * 4
  if (at < 0 || at + 3 >= toI32(pixels.length)) {
    return "none"
  }
  return `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]},${pixels[at + 3]}`
}

export const main = (): number => {
  addAtlas()
  const app = new App(drawFrame)
  app.step = step
  app.offscreen = true
  app.width = SIZE
  app.height = SIZE
  app.frames = FRAMES
  app.fakeFrameMs = FRAME_MS
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  console.log(`frames ${app.framesDrawn} steps ${app.stepsRun}`)
  console.log(`background ${pixelAt(app.pixels, 32, 2)}`)
  console.log(`rect ${pixelAt(app.pixels, 8, 8)}`)
  console.log(`red ${pixelAt(app.pixels, 48, 16)}`)
  console.log(`green ${pixelAt(app.pixels, 16, 48)}`)

  const idle = new App(drawFrame)
  idle.step = step
  idle.offscreen = true
  idle.width = SIZE
  idle.height = SIZE
  idle.frames = FRAMES
  idle.fakeFrameMs = FRAME_MS
  idle.mode = GFX_RUN_WAIT_EVENTS
  const idled = runApp(idle)
  if (idled !== 0) {
    return idled
  }
  console.log(`wait frames ${idle.framesDrawn} waits ${idle.waits} steps ${idle.stepsRun}`)
  return 0
}
