// What an offscreen resize makes the runner itself remake, for
// tests/gfx/checks/trails.js to take away from what the trails demo remakes:
// an app with a scene hook and no target of its own, four frames at 16x9,
// asked after its second for 96x54 when run with `--resize`. It prints
// `created B T`, the GPU buffers and textures the app made.
// It answers 77 when no GPU adapter answers, which the check reads as a skip.
import { App, runApp } from "nish/gfx"
import { GFX_FRAMEBUFFER_RESIZE } from "nish/gfx/framebuffer"
import { argv } from "nish:process"

// Whether --resize was given, and the scenes drawn so far.
const STATE = new Int32Array(2)
const ASK_AFTER: i32 = 2

/** The scene hook: draws nothing, and asks once for another size under --resize. */
const scene = (alpha: f64): void => {
  const scenes: i32 = STATE[1]
  if (scenes >= ASK_AFTER) {
    return
  }
  STATE[1] = scenes + 1
  if (STATE[0] === 1 && scenes + 1 === ASK_AFTER) {
    GFX_FRAMEBUFFER_RESIZE[0] = 96
    GFX_FRAMEBUFFER_RESIZE[1] = 54
  }
}

/** The frame: no sprite. */
const frame = (alpha: f64): void => {}

export const main = (): i32 => {
  const args = argv
  for (let i: i32 = 0; i < args.length; i++) {
    if (args[i] === "--resize") {
      STATE[0] = 1
    }
  }
  const app = new App(frame)
  app.offscreen = true
  app.width = 16
  app.height = 9
  app.frames = 4
  app.scene = scene
  const ran = runApp(app)
  if (ran !== 0) {
    return ran
  }
  console.log(`created ${app.buffersCreated} ${app.texturesCreated}`)
  return 0
}
