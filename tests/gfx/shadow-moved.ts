// tests/gfx/shadow-scene.ts's window 0, whose post hook changes
// App.windowDepth in every frame and whose first frame resizes the window:
// `runApp` reads the depth once, before setup, so each of the 4 frames is
// still ready. It prints the scene's counts for tests/gfx/checks/shadow.js.
//
// It is apart from shadow-native.ts because the hook captures the app, which
// changes what a frame leaves in the arena, and that program counts it.
import { App, runApp } from "nish/gfx"
import { GFX_FRAMEBUFFER_RESIZE } from "nish/gfx/framebuffer"
import { runs, shadowCounts, shadowDepth, shadowDraw, shadowPost, shadowSamples, shadowSetup } from "./shadow-scene"

const WIDTH: i32 = 128
const HEIGHT: i32 = 72

/** `shadowDraw`, then the whole size asked for: only the first frame's asking changes it. */
const drawResized = (alpha: f64): void => {
  shadowDraw(alpha)
  GFX_FRAMEBUFFER_RESIZE[0] = WIDTH
  GFX_FRAMEBUFFER_RESIZE[1] = HEIGHT
}

/** Runs the 4 frames and prints the counts, or answers runApp's status when it is not 0. */
export const main = (): i32 => {
  runs(0)
  const app = new App(drawResized)
  app.offscreen = true
  app.width = WIDTH / 2
  app.height = HEIGHT
  app.frames = 4
  app.windowDepth = shadowDepth()
  app.windowSamples = shadowSamples()
  app.setup = shadowSetup
  app.post = (alpha: f64): void => {
    app.windowDepth = 0
    shadowPost(alpha)
  }
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  console.log(shadowCounts())
  return 0
}
