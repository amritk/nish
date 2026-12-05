// The sprites game (examples/gfx/sprites-game.ts) on the demo harness (WP89
// S12): the native entry that takes harness.ts's flags. `--bench SECONDS`
// prints one JSON line of frame statistics, and F1 shows the HUD of hud.ts.
// Escape quits. examples/gfx/sprites.ts stays the page module: a wasm32 build
// has no argv and no stdout, so the harness's entry cannot be one it compiles.
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/sprites.ts --link build/sprites
//   ./build/sprites                       borderless fullscreen, vsync off
//   ./build/sprites --windowed --vsync    a 512 by 512 window
//   ./build/sprites --offscreen --frames 600 --bench 0
// tests/gfx/checks/harness.js runs it offscreen and reads its --bench line.
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { argv } from "nish:process"
import { addAtlas, drawInto, SIZE, step } from "../sprites-game.ts"
import { demoArgs, demoReport } from "./cli.ts"
import {
  demoFrame,
  demoFrameEnd,
  demoFrames,
  demoFullscreen,
  demoHeight,
  demoHud,
  demoInput,
  demoOffscreen,
  demoStart,
  demoTime,
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudDraw, hudInput, hudSetup } from "./hud.ts"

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
  demoFrameEnd()
}

/** Runs the game on the harness: its flags, then the loop, then the --bench line. */
export const main = (): i32 => {
  const bad = demoArgs(argv)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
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
