// examples/gfx/demos/styles.ts in a page (WP89 S19): the test scene restyled
// by chain.ts, with the HUD on, for the gallery (examples/gfx/demos/build.mjs).
// The native entry reads its flags through cli.ts, whose argv and printing do
// not link for --profile wasm-host, so this entry wires the same shared
// modules to the hooks nish/page/gfx calls by name. It cycles the styles every
// CYCLE draws, as `--cycle` does natively, so a visitor sees every chain; Tab
// still steps by hand.
import { App, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { chainPost, chainSetup } from "../chain.ts"
import {
  OPT,
  OPT_CYCLE,
  demoCycle,
  demoFrame,
  demoFrameEnd,
  demoHeight,
  demoInput,
  demoNextStyle,
  demoReset,
  demoStart,
  demoWidth,
} from "../harness.ts"
import { hudDraw, hudInput, hudSetup } from "../hud.ts"
import { drawTestScene, testSceneShader } from "../test-scene.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540

// The draws between style steps: three seconds at 60 frames a second.
const CYCLE: f64 = 180.0

// [0] the test scene's shader, which setup made; [1] the draws since the last style step.
const STATE = new Float64Array(2)

/** Makes the test scene's shader, then the chain's shaders and targets, before the first frame. */
export const setup = (): void => {
  STATE[0] = toF64(testSceneShader())
  chainSetup()
}

/**
 * Draws the test scene into the scene target.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  drawTestScene(toI32(STATE[0]))
}

/**
 * Restyles the scene target with the chain drawn this frame and presents it.
 *
 * @param alpha how far the clock is into the next step
 */
export const post = (alpha: f64): void => {
  chainPost(alpha)
}

/** A step: the input the harness and the HUD read. */
export const step = (): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
}

/**
 * A frame: the next style every CYCLE draws, then the HUD over the styled scene.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  demoFrame()
  const cycle: i32 = demoCycle()
  if (cycle > 0) {
    STATE[1] = STATE[1] + 1.0
    if (STATE[1] >= toF64(cycle)) {
      STATE[1] = 0.0
      demoNextStyle()
    }
  }
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/**
 * Starts the demo in the page, which draws the frames itself.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  demoReset()
  OPT[OPT_CYCLE] = CYCLE
  hudSetup(true)
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.scene = scene
  app.post = post
  app.title = "styles"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  return runApp(app)
}
