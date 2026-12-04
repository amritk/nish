// The raymarch demo (WP89 S14): raymarch-scene.ts's signed-distance
// courtyard on the demo harness. The camera flies its spline; a mouse drag
// or a touch turns the view; keys 1 to 4 pick a preset of march steps,
// shadow samples and reflection bounces, and the HUD (F1) shows the scale
// the frame drew at. Then chain.ts restyles the frame: ink, outlining the
// depth the scene writes into alpha, unless `--style` names another; Tab
// steps through the styles. The scene draws under dynamic resolution, into
// the top left of the scene target, so a slow frame trades pixels for time.
//
//   --style NAME none, neon, ink, pixel, riso or crt (ink by default)
//
//   --scale S    hold the scale at S, 0.25 to 1 in sixteenths
//   --preset N   start on preset N, 1 to 4 (3 by default)
//   --grid       after the run, print the last frame as a 16 by 9 grid of
//                each cell's mean `r,g,b`, a row a line (offscreen only)
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/raymarch.ts --link build/raymarch
//   ./build/raymarch --windowed
//   ./build/raymarch --offscreen --size 320x180 --time 2 --frames 3 --scale 1 --grid
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { argv } from "nish:process"
import { chainDepthInAlpha, chainPost, chainSetup } from "./chain.ts"
import {
  demoArgs,
  demoDefaultStyle,
  demoFrame,
  demoFrameEnd,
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
} from "./harness.ts"
import { hudDraw, hudInput, hudSetup } from "./hud.ts"
import { raymarchCamera, raymarchDraw, raymarchInput, raymarchPick, raymarchSetup } from "./raymarch-scene.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 16
const ROWS: i32 = 9

// [0] the clock in steps; [1] the steps a second.
const CLOCK = new Float64Array(2)

/** Makes the scene's shader, then the style chain's targets and shaders, before the first frame; ink outlines the depth the scene writes into alpha. */
const setup = (): void => {
  raymarchSetup()
  chainSetup()
  chainDepthInAlpha(true)
}

/** The scene: the camera at the clock, then the one draw. */
const scene = (alpha: f64): void => {
  raymarchCamera(CLOCK[0] / CLOCK[1])
  raymarchDraw()
}

/** A step: the input the harness, the HUD and the scene read, and the clock unless `--time` fixed it. */
const tick = (): void => {
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  raymarchInput(input)
  if (demoTime() < 0.0) {
    CLOCK[0] = CLOCK[0] + 1.0
  }
}

/** A frame: the HUD, the only sprites, over the scene. */
const frame = (alpha: f64): void => {
  demoFrame()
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

/** Runs the demo on the harness: its flags, the loop, then the --bench line and, with --grid, the grid. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  demoDefaultStyle("ink")
  let grid: boolean = false
  let scale: f64 = -1.0
  let value: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    if (value) {
      value = false
    } else if (args[i] === "--grid") {
      grid = true
    } else if ((args[i] === "--scale" || args[i] === "--preset") && i + 1 < args.length) {
      const n: f64 = parseFloat(args[i + 1])
      if (args[i] === "--scale") {
        if (!(n >= 0.25 && n <= 1.0)) {
          console.error(`--scale wants a number from 0.25 to 1, not ${args[i + 1]}`)
          return 2
        }
        scale = n
      } else {
        if (!(n === 1.0 || n === 2.0 || n === 3.0 || n === 4.0)) {
          console.error(`--preset wants 1, 2, 3 or 4, not ${args[i + 1]}`)
          return 2
        }
        raymarchPick(toI32(n))
      }
      value = true
    }
  }
  hudSetup(demoHud())
  const app = new App(frame)
  app.step = tick
  app.setup = setup
  app.scene = scene
  app.post = chainPost
  app.title = "raymarch"
  app.dynamicResolution = true
  if (scale > 0.0) {
    app.minScale = scale
    app.maxScale = scale
  }
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  CLOCK[1] = app.stepsPerSecond
  // `--time T`: the clock stands at T seconds of steps.
  const time = demoTime()
  if (time >= 0.0) {
    CLOCK[0] = Math.floor(time * app.stepsPerSecond)
  }
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  demoReport("raymarch")
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
