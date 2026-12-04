// examples/gfx/demos/diorama.ts in a page (WP89 S19): diorama-scene.ts's paper
// theatre, restyled by chain.ts (ink by default, Tab steps), with the HUD on,
// for the gallery (examples/gfx/demos/build.mjs). The native entry reads its
// flags through cli.ts, whose argv and printing do not link for --profile
// wasm-host, so this entry wires diorama-run.ts's hooks, the ones the native
// entry runs, to the names nish/page/gfx calls. Space, the arrows, a drag and
// a tap reach the scene as they do natively; --view, --scale, --ranks, --grid,
// --held and --drive are flags, so the page has none of them.
//
// The page has no dynamic resolution (docs/wp89-gfx.md §6: the wasm32 twin
// holds the scale at 1), where the native entry scales by frame time, so this
// entry draws at a fixed backing size, PAGE_WIDTH by PAGE_HEIGHT, which the
// gallery stretches to the window. The size is set in `start` alone, so a page
// with dynamic resolution swaps only that.
import { App, runApp } from "nish/gfx"
import {
  dioramaRunClock,
  dioramaRunFrame,
  dioramaRunPost,
  dioramaRunScene,
  dioramaRunSetup,
  dioramaRunTick,
} from "../diorama-run.ts"
import { dioramaSize } from "../diorama-scene.ts"
import { demoDefaultStyle, demoHeight, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"

// The backing size the page draws at: a ninth of 960 by 540's pixels, a
// frame SwiftShader draws in about 200 ms where 480 by 270 took 430
// (docs/wp89-gfx.md §20).
const PAGE_WIDTH: i32 = 320
const PAGE_HEIGHT: i32 = 180

/** Makes the scene's shaders and target, then the style chain's, before the first frame. */
export const setup = (): void => {
  dioramaRunSetup()
}

/**
 * The scene: the camera at the clock, then the set, the cards and the depth of field.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  dioramaRunScene(alpha)
}

/**
 * Restyles the scene target with the chain drawn this frame and presents it.
 *
 * @param alpha how far the clock is into the next step
 */
export const post = (alpha: f64): void => {
  dioramaRunPost(alpha)
}

/** A step: the input the harness, the HUD and the scene read, the view a step on, and the clock. */
export const step = (): void => {
  dioramaRunTick()
}

/**
 * A frame: the HUD, the only sprites, over the scene.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  dioramaRunFrame(alpha)
}

/**
 * Starts the demo in the page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  demoReset()
  demoDefaultStyle("ink")
  hudSetup(true)
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.scene = scene
  app.post = post
  app.title = "diorama"
  demoStart(PAGE_WIDTH, PAGE_HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  dioramaRunClock(app.stepsPerSecond, -1.0)
  dioramaSize(app.width, app.height)
  return runApp(app)
}
