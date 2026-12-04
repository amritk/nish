// examples/gfx/demos/raymarch.ts in a page (WP89 S19): raymarch-scene.ts's
// courtyard on its spline, restyled by chain.ts (ink by default, Tab steps),
// with the HUD on, for the gallery (examples/gfx/demos/build.mjs). The native
// entry reads its flags through cli.ts, whose argv and printing do not link
// for --profile wasm-host, so this entry wires the same shared modules to the
// hooks nish/page/gfx calls by name. Keys 1 to 4, a mouse drag and a touch
// reach raymarchInput as they do natively.
//
// The page scales the scene by frame time as the native entry does
// (dynamicResolution, docs/wp89-gfx.md §6), from 960 by 540 down to
// PAGE_MIN_SCALE of it, and the gallery stretches the frame to the window.
// Once the scale is at that floor and frames still run slow, this entry
// steps the preset as well: every WINDOW frames at the floor it lowers the
// preset while the window's median frame misses SLOW_MS and raises it, never
// past the last preset it lowered from, while the median is under FAST_MS. A
// key 1 to 4 ends the automatic preset.
import { App, frameScale, frameTimeMs, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { chainDepthInAlpha, chainPost, chainSetup } from "../chain.ts"
import {
  demoDefaultStyle,
  demoFrame,
  demoFrameEnd,
  demoHeight,
  demoInput,
  demoReset,
  demoStart,
  demoWidth,
} from "../harness.ts"
import { hudDraw, hudInput, hudSetup } from "../hud.ts"
import {
  RAYMARCH_KEY_PICKS,
  raymarchCamera,
  raymarchCount,
  raymarchDraw,
  raymarchInput,
  raymarchPick,
  raymarchPreset,
  raymarchSetup,
} from "../raymarch-scene.ts"

// The size the page draws at a scale of 1, the native entry's, and the
// least scale it drops to: 240 by 135, a sixteenth of the pixels.
const PAGE_WIDTH: i32 = 960
const PAGE_HEIGHT: i32 = 540
const PAGE_MIN_SCALE: f64 = 0.25

// The automatic preset: the frames a window holds, the median frame that
// lowers the preset (a 60 Hz frame and a quarter) and the one that raises it.
const WINDOW: i32 = 30
const SLOW_MS: f64 = 20.8
const FAST_MS: f64 = 10.0

// [0] the clock in steps; [1] the steps a second.
const CLOCK = new Float64Array(2)

// The automatic preset's state: [0] the frames in the window, [1] the most
// preset it may raise to, [2] 1 once a key picked a preset.
const AUTO = new Float64Array(3)
const AUTO_FILL: i32 = 0
const AUTO_CEILING: i32 = 1
const AUTO_OFF: i32 = 2

// The window's frame times, in milliseconds.
const FRAMES = new Float64Array(WINDOW)

/** The median of the window's frame times: the one with half the others below it. */
const windowMedian = (): f64 => {
  const half: f64 = Math.floor(toF64(FRAMES.length) / 2.0)
  for (let i: i32 = 0; i < FRAMES.length; i++) {
    let below: f64 = 0.0
    let same: f64 = 0.0
    for (let j: i32 = 0; j < FRAMES.length; j++) {
      if (FRAMES[j] < FRAMES[i]) {
        below = below + 1.0
      } else if (FRAMES[j] === FRAMES[i]) {
        same = same + 1.0
      }
    }
    if (below <= half && half < below + same) {
      return FRAMES[i]
    }
  }
  return 0.0
}

/** Takes the last frame's time into the window while the scale is at its floor and, once the window is full, steps the preset by its median. */
const autoPreset = (): void => {
  if (AUTO[AUTO_OFF] !== 0.0) {
    return
  }
  if (raymarchCount(RAYMARCH_KEY_PICKS) > 0.0) {
    AUTO[AUTO_OFF] = 1.0
    return
  }
  const ms: f64 = frameTimeMs()
  if (!(ms > 0.0) || frameScale() > PAGE_MIN_SCALE) {
    AUTO[AUTO_FILL] = 0.0
    return
  }
  const fill: i32 = toI32(AUTO[AUTO_FILL])
  if (fill >= 0 && fill < FRAMES.length) {
    FRAMES[fill] = ms
  }
  AUTO[AUTO_FILL] = AUTO[AUTO_FILL] + 1.0
  if (AUTO[AUTO_FILL] < toF64(WINDOW)) {
    return
  }
  AUTO[AUTO_FILL] = 0.0
  const median: f64 = windowMedian()
  const preset: i32 = raymarchPreset()
  if (median > SLOW_MS && preset > 1) {
    raymarchPick(preset - 1)
    AUTO[AUTO_CEILING] = toF64(preset - 1)
  } else if (median < FAST_MS && preset >= 1 && preset < 4 && toF64(preset) < AUTO[AUTO_CEILING]) {
    raymarchPick(preset + 1)
  }
}

/** Makes the scene's shader, then the style chain's, before the first frame; ink outlines the depth the scene writes into alpha. */
export const setup = (): void => {
  raymarchSetup()
  chainSetup()
  chainDepthInAlpha(true)
}

/**
 * The scene: the camera at the clock, then the one draw.
 *
 * @param alpha how far the clock is into the next step
 */
export const scene = (alpha: f64): void => {
  raymarchCamera(CLOCK[0] / CLOCK[1])
  raymarchDraw()
}

/**
 * Restyles the scene target with the chain drawn this frame and presents it.
 *
 * @param alpha how far the clock is into the next step
 */
export const post = (alpha: f64): void => {
  chainPost(alpha)
}

/** A step: the input the harness, the HUD and the scene read, then the clock. */
export const step = (): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  raymarchInput(input)
  CLOCK[0] = CLOCK[0] + 1.0
}

/**
 * A frame: the automatic preset a frame on, then the HUD, the only sprites, over the scene.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  autoPreset()
  demoFrame()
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
  demoDefaultStyle("ink")
  hudSetup(true)
  AUTO[AUTO_FILL] = 0.0
  AUTO[AUTO_CEILING] = 4.0
  AUTO[AUTO_OFF] = 0.0
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.scene = scene
  app.post = post
  app.title = "raymarch"
  app.dynamicResolution = true
  app.minScale = PAGE_MIN_SCALE
  demoStart(PAGE_WIDTH, PAGE_HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  CLOCK[1] = app.stepsPerSecond
  return runApp(app)
}
