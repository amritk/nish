// The style chains (WP89 S13): test-scene.ts drawn into the scene target,
// then restyled by chain.ts, the post-process chain every demo on the
// harness uses. Tab steps through the chains, `--style NAME` starts on one,
// and the HUD (F1) names the one drawn; this demo starts on none. The test
// scene writes no depth, so the ink outlines are colour edges: a jump in
// colour between neighbouring pixels.
//
// Setup makes the test scene's shader, then chain.ts's targets and shaders,
// before the first frame. A frame only records, so stepping to another style
// allocates nothing; `--cycle N` steps every N draws, which
// tests/gfx/checks/styles.js runs for 600 frames.
//
//   --grid   after the run, print the last frame as a 16 by 9 grid of each
//            cell's mean `r,g,b`, a row a line (offscreen only)
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/styles.ts --link build/styles
//   ./build/styles --windowed --style neon
//   ./build/styles --offscreen --size 320x180 --time 1 --frames 3 --style ink --grid
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { argv } from "nish:process"
import { chainPost, chainSetup } from "./chain.ts"
import { demoArgs, demoReport } from "./cli.ts"
import {
  demoCycle,
  demoFrame,
  demoFrameEnd,
  demoFrames,
  demoFullscreen,
  demoHeight,
  demoHud,
  demoInput,
  demoNextStyle,
  demoOffscreen,
  demoStart,
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudDraw, hudInput, hudSetup } from "./hud.ts"
import { drawTestScene, testSceneShader } from "./test-scene.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 16
const ROWS: i32 = 9

// The test scene's shader, which setup made.
const SCENE_SHADER = new Int32Array(1)

// [0] the draws since the last style step under --cycle.
const CLOCK = new Float64Array(1)

/** Declares the test scene's shader, then the chain's shaders and targets, before the first frame. */
const setup = (): void => {
  SCENE_SHADER[0] = testSceneShader()
  chainSetup()
}

/** Draws the test scene into the scene target. */
const scene = (alpha: f64): void => {
  drawTestScene(SCENE_SHADER[0])
}

/** A step: the input the harness and the HUD read. */
const tick = (): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
}

/**
 * A frame: the next style every `--cycle` draws, then the HUD, the only
 * sprites, over the styled scene.
 */
const frame = (alpha: f64): void => {
  demoFrame()
  const cycle: i32 = demoCycle()
  if (cycle > 0) {
    CLOCK[0] = CLOCK[0] + 1.0
    if (CLOCK[0] >= toF64(cycle)) {
      CLOCK[0] = 0.0
      demoNextStyle()
    }
  }
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/** `pixels`, an RGBA frame `width` by `height`, as COLUMNS by ROWS cells of each one's mean `r,g,b`. */
const gridOf = (pixels: u8[], width: f64, height: f64): string => {
  const lines: string[] = []
  const count: f64 = toF64(pixels.length)
  for (let row: f64 = 0.0; row < toF64(ROWS); row = row + 1.0) {
    const cells: string[] = []
    const y0: f64 = Math.floor((row * height) / toF64(ROWS))
    const y1: f64 = Math.floor(((row + 1.0) * height) / toF64(ROWS))
    for (let column: f64 = 0.0; column < toF64(COLUMNS); column = column + 1.0) {
      const x0: f64 = Math.floor((column * width) / toF64(COLUMNS))
      const x1: f64 = Math.floor(((column + 1.0) * width) / toF64(COLUMNS))
      let r: f64 = 0.0
      let g: f64 = 0.0
      let b: f64 = 0.0
      let n: f64 = 0.0
      for (let y: f64 = y0; y < y1; y = y + 1.0) {
        for (let x: f64 = x0; x < x1; x = x + 1.0) {
          const at: f64 = (y * width + x) * 4.0
          if (at >= 0.0 && at + 2.0 < count) {
            const i: i32 = toI32(at)
            if (i >= 0 && i < pixels.length - 2) {
              r = r + toF64(pixels[i])
              g = g + toF64(pixels[i + 1])
              b = b + toF64(pixels[i + 2])
              n = n + 1.0
            }
          }
        }
      }
      const d: f64 = n > 0.0 ? n : 1.0
      cells.push(`${Math.round(r / d)},${Math.round(g / d)},${Math.round(b / d)}`)
    }
    lines.push(cells.join(" "))
  }
  return lines.join("\n")
}

/** Runs the style chains on the harness: its flags, the loop, then the --bench line and, with --grid, the grid. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  let grid: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    if (args[i] === "--grid") {
      grid = true
    }
  }
  hudSetup(demoHud())
  const app = new App(frame)
  app.step = tick
  app.setup = setup
  app.scene = scene
  app.post = chainPost
  app.title = "styles"
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  demoReport("styles")
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
