// The neon trails demo: four light runners on a dark grid arena, each
// leaving a glowing wall behind it. A runner that meets a wall, a block or
// the arena's edge is down; the last one moving takes the round. The frame
// is an HDR scene pass with depth (the sky, a grid floor that fades into
// fog, blocks, runners and the trail ribbons), a five-level bloom chain
// down and up, and one final pass that tone-maps with ACES and encodes
// sRGB once. A and D or the arrows turn; a gamepad's bumpers, d-pad or left
// stick turn; on a touch screen a tap on the left or right half turns. P,
// Escape or Start pause, M mutes; losing focus or unplugging the pad
// pauses. Until a turn is asked for, and after ten seconds with none, a
// bot rides.
//
//   --grid       after the run, print the last frame as a 64 by 36 grid of
//                each cell's mean `r,g,b`, a row a line (offscreen only)
//   --pixels     after the run, print the last frame's RGBA bytes as one
//                line of base64 (offscreen only), for a browser compare
//   --held       after the --bench line, print a JSON line of the score,
//                round and best, the steps run, played by the bot and
//                skipped paused, the turns and pauses, the device the input
//                last came from, the sounds asked and played, the rumbles,
//                the trail writes (how many, their floats, the largest and
//                the last one's byte offset) and the frame's draws, targets,
//                shaders and storage buffers; then a `created B T` line of
//                the GPU buffers and textures the app has made
//   --grey       draw only a mid-grey (0.18 linear) through the bloom chain
//                and the final pass, for the check that pins the encode
//   --resize     after the second frame, resize an offscreen run to 96x54,
//                for the check that counts what a resize remakes
//   --drive D    each step, the bot picks a turn and pushes it into the input
//                ring as device D would: `keys` (A and D), `pad` (pad 0's
//                left stick, unplugged at step 90), `touch` (a tap on a half
//                of the window) or `focus` (keys, with the focus lost at step
//                40); one step a frame, so a run's steps are its frames
//   --bot        the bot rides whatever the input
//   --steps N    run N steps and print the --held line, with no window,
//                GPU or frames: the game, input, sounds and rumble alone
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/trails.ts --link build/trails
//   ./build/trails --windowed
//   ./build/trails --offscreen --size 320x180 --time 2 --frames 3 --grid
//   ./build/trails --steps 600 --drive pad
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { GFX_FRAMEBUFFER_RESIZE } from "nish/gfx/framebuffer"
import { argv } from "nish:process"
import { base64Encode } from "nish/base64"
import { trailsDrawGrey } from "./trails-draw.ts"
import { trailsReset } from "./trails-game.ts"
import {
  trailsRunBot,
  trailsRunClock,
  trailsRunDrive,
  trailsRunDriving,
  trailsRunFrame,
  trailsRunHeldLine,
  trailsRunReset,
  trailsRunScene,
  trailsRunSetup,
  trailsRunSounds,
  trailsRunTick,
  trailsRunTickOnce,
  DRIVE_FOCUS,
  DRIVE_KEYS,
  DRIVE_PAD,
  DRIVE_TOUCH,
} from "./trails-run.ts"
import { demoArgs, demoReport, numberOf } from "./cli.ts"
import {
  demoFrames,
  demoFullscreen,
  demoHeight,
  demoHud,
  demoOffscreen,
  demoStart,
  demoTime,
  demoVsync,
  demoWidth,
} from "./harness.ts"
import { hudSetup } from "./hud.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 64
const ROWS: i32 = 36
// The most --steps a run takes: ten minutes of play.
const STEPS_MAX: f64 = 36000.0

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

// --resize's state: whether it was asked, and the scenes drawn so far.
const RESIZE = new Int32Array(2)
const RESIZE_ON: i32 = 0
const RESIZE_SCENES: i32 = 1
// The scene --resize asks after: the second, so a frame is drawn at each size before and after.
const RESIZE_AFTER: i32 = 2
// The size --resize asks for: no size a check runs at, so the ask always changes it.
const RESIZE_WIDTH: i32 = 96
const RESIZE_HEIGHT: i32 = 54

/** The App's scene under --resize: the demo's, then one ask for an offscreen frame of another size. */
const sceneResized = (alpha: f64): void => {
  trailsRunScene(alpha)
  const scenes: i32 = RESIZE[RESIZE_SCENES]
  if (scenes >= RESIZE_AFTER) {
    return
  }
  RESIZE[RESIZE_SCENES] = scenes + 1
  if (scenes + 1 === RESIZE_AFTER) {
    GFX_FRAMEBUFFER_RESIZE[0] = RESIZE_WIDTH
    GFX_FRAMEBUFFER_RESIZE[1] = RESIZE_HEIGHT
  }
}

/** --drive's mode named `text`, or 0 for none. */
const driveOf = (text: string): i32 => {
  if (text === "keys") {
    return DRIVE_KEYS
  }
  if (text === "pad") {
    return DRIVE_PAD
  }
  if (text === "touch") {
    return DRIVE_TOUCH
  }
  if (text === "focus") {
    return DRIVE_FOCUS
  }
  return 0
}

/** Runs the demo on the harness: its flags, the loop, then the --bench line and, with --grid, the grid. */
export const main = (): i32 => {
  const args = argv
  const bad = demoArgs(args)
  if (bad !== "") {
    console.error(bad)
    return 2
  }
  trailsReset(0.0)
  let grid: boolean = false
  let raw: boolean = false
  let held: boolean = false
  let bot: boolean = false
  let grey: boolean = false
  let drive: i32 = 0
  let steps: f64 = 0.0
  let value: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    const flag = args[i]
    if (value) {
      value = false
    } else if (flag === "--grid") {
      grid = true
    } else if (flag === "--pixels") {
      raw = true
    } else if (flag === "--held") {
      held = true
    } else if (flag === "--bot") {
      bot = true
    } else if (flag === "--grey") {
      grey = true
    } else if (flag === "--resize") {
      RESIZE[RESIZE_ON] = 1
    } else if (flag === "--drive" || flag === "--steps") {
      if (i + 1 >= args.length) {
        console.error(`${flag} needs a value`)
        return 2
      }
      const text = args[i + 1]
      if (flag === "--drive") {
        drive = driveOf(text)
        if (drive === 0) {
          console.error(`--drive wants keys, pad, touch or focus, not ${text}`)
          return 2
        }
      } else {
        // numberOf reads `0.5abc` and `3x` as no number, as the harness's flags do.
        steps = numberOf(text)
        if (!(steps >= 1.0 && steps <= STEPS_MAX && steps === Math.floor(steps))) {
          console.error(`--steps wants a whole number from 1 to ${STEPS_MAX}, not ${text}`)
          return 2
        }
      }
      value = true
    }
  }
  if (bot) {
    trailsRunBot()
  }
  trailsDrawGrey(grey)
  if (drive !== 0) {
    trailsRunDrive(drive)
  }
  trailsRunReset(0.0)
  demoStart(WIDTH, HEIGHT)
  if (steps > 0.0) {
    // No window: the steps alone, at the app's rate, on the clock's first step.
    trailsRunSounds()
    trailsRunClock(60.0, -1.0)
    for (let s: f64 = 0.0; s < steps; s = s + 1.0) {
      trailsRunTick()
    }
    console.log(trailsRunHeldLine())
    return 0
  }
  hudSetup(demoHud())
  const app = new App(trailsRunFrame)
  if (trailsRunDriving()) {
    app.update = trailsRunTickOnce
  } else {
    app.step = trailsRunTick
  }
  app.setup = trailsRunSetup
  app.scene = RESIZE[RESIZE_ON] === 1 ? sceneResized : trailsRunScene
  app.title = "trails"
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  trailsRunClock(app.stepsPerSecond, demoTime())
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  demoReport("trails")
  if (held) {
    console.log(trailsRunHeldLine())
    console.log(`created ${app.buffersCreated} ${app.texturesCreated}`)
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  if (raw && app.offscreen) {
    console.log(base64Encode(app.pixels) ?? "")
  }
  return 0
}
