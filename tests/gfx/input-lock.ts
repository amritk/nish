// The game tests/gfx/input-lock.mjs plays in headless Chromium. It runs one
// step a second, so nearly every frame runs none, and clears the scene to a
// red that is how far the mouse has turned it: what the page reads from the
// frame's own commands is the look that frame was drawn with.
import { App, runApp } from "nish/gfx"
import { gfxLateLook, gfxLockPointer, gfxReadInput } from "nish/gfx/input"
import { GFX_LOAD_CLEAR, GFX_TARGET_SCENE, gfxPass } from "nish/gfx/pass"

// [0] the steps run, [1] the pixels of motion the steps read.
const PLAYED = new Float64Array(2)
/** The pixels of motion that turn the red from 0 to 1. */
const PIXELS: f64 = 1024.0

/** Counts the step and the motion it was given. */
export const step = (): void => {
  PLAYED[0] = PLAYED[0] + 1.0
  PLAYED[1] = PLAYED[1] + gfxReadInput().lookX
}

/**
 * Draws nothing after the scene.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {}

/**
 * Clears the scene to how far the mouse has turned it.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, (PLAYED[1] + gfxLateLook().x) / PIXELS, 0.0, 0.0, 1.0)
}

/**
 * Tells the page how many steps have run.
 *
 * @returns the count
 */
export const steps = (): f64 => PLAYED[0]

/**
 * Starts the game, asking for the pointer.
 *
 * @returns runApp's status
 */
export const start = (): i32 => {
  const app = new App(draw)
  app.width = 32
  app.height = 32
  app.stepsPerSecond = 1.0
  app.step = step
  app.scene = scene
  gfxLockPointer(true)
  return runApp(app)
}
