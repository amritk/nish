// Sprites (WP89 S8, on the demo harness since S12): a game over nish/gfx. An
// atlas of two texels, a white rectangle, two still sprites of the atlas and
// one that turns a little each step, drawn by a SpriteBatch through a
// Camera2D. The same file runs natively, in a window or offscreen, and in the
// browser under nish/page/gfx, which calls the exported `start`, then `step`
// and `draw`, itself.
//   NISH_GFX_PREFIX=build/gfx/linux-x86_64 nish examples/gfx/sprites.ts --link build/sprites
//   ./build/sprites                       borderless fullscreen, vsync off
//   ./build/sprites --windowed --vsync    a 512 by 512 window
//   ./build/sprites --offscreen --frames 600 --bench 0
// Natively it takes examples/gfx/demos/harness.ts's flags: `--bench SECONDS`
// prints one JSON line of frame statistics, and F1 shows the HUD of
// examples/gfx/demos/hud.ts. Escape quits.
// tests/gfx/sprites-offscreen.ts runs the same game offscreen on a fake
// clock and prints the colour of four pixels, which tests/gfx.js compares;
// in a page, tests/gfx.js draws it in Chromium with sprites-game.ts's own
// `step` and `draw`, so the page has no HUD. It answers 77 when no GPU
// adapter answers.
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { argv } from "nish:process"
import {
  demoArgs,
  demoFrame,
  demoFrames,
  demoFullscreen,
  demoHeight,
  demoHud,
  demoInput,
  demoOffscreen,
  demoReport,
  demoStart,
  demoTime,
  demoVsync,
  demoWidth,
} from "./demos/harness.ts"
import { hudDraw, hudInput, hudSetup } from "./demos/hud.ts"
import { addAtlas, draw, drawInto, SIZE, step } from "./sprites-game.ts"

/** A native step: the input the harness and the HUD read, then the game's step unless `--time` fixed the clock. */
const tick = (): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  if (demoTime() < 0.0) {
    step()
  }
}

/** A native frame: the game, then the HUD over it, in one batch. */
const frame = (alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(toF64(SIZE), toF64(SIZE)))
  drawInto(batch, demoTime() < 0.0 ? alpha : 0.0)
  hudDraw(batch)
  batch.end()
}

/**
 * Starts the game: what nish/page/gfx calls in a page, which steps and draws
 * through sprites-game.ts's `step` and `draw`.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  addAtlas()
  const app = new App(draw)
  app.step = step
  app.title = "sprites"
  app.width = SIZE * 8
  app.height = SIZE * 8
  return runApp(app)
}

export const main = (): i32 => {
  demoArgs(argv)
  addAtlas()
  hudSetup(demoHud())
  const app = new App(frame)
  app.step = tick
  app.title = "sprites"
  demoStart(SIZE * 8, SIZE * 8)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  // `--time T`: the steps of T seconds, then the clock stands still.
  const time = demoTime()
  for (let i: f64 = 0.0; i < Math.floor(time * app.stepsPerSecond) && i < 1.0e7; i = i + 1.0) {
    step()
  }
  const status = runApp(app)
  if (status === 0) {
    demoReport("sprites")
  }
  return status
}
