// The arena demo: a neon twin-stick shooter on the demo harness. A flat
// vector ship fights waves of diamonds, squares and darts in a walled
// arena; its shots and the sparks they throw light the floor through
// alpha-blended light sprites, synth sounds pan with the action, and a
// HUD keeps the score and lives. WASD or the arrows move, the mouse aims
// and its button fires; a gamepad's left stick moves, its right stick aims
// and its trigger fires, and rumbles on a hit; on a touch screen two
// sticks drawn over the floor move and aim. P, Escape or Start pause, M or
// the speaker box mutes; losing focus or unplugging the pad pauses. Left
// alone for ten seconds, a bot plays.
//
//   --grid       after the run, print the last frame as a 64 by 36 grid of
//                each cell's mean `r,g,b`, a row a line (offscreen only)
//   --pixels     after the run, print the last frame's RGBA bytes as one
//                line of base64 (offscreen only), for a browser compare
//   --held       after the --bench line, print a JSON line of the score,
//                round, wave and lives, the most sprites a frame drew and
//                those the batch dropped, the lights, the sounds asked and
//                played, the rumbles, the pauses, the steps run, played by
//                the bot and skipped paused, the ship's place and the device
//                the action map last read
//   --drive D    each step, the bot picks a move and aim and pushes them into
//                the input ring as device D would: `keys` (WASD and a held
//                mouse button aimed at the target), `pad` (pad 0's sticks and
//                trigger, unplugged at step 90), `touch` (the two on-screen
//                sticks) or `focus` (keys, with the focus lost at step 40);
//                one step a frame, so a run's steps are its frames
//   --bot        the bot plays whatever the input
//   --steps N    run N steps and print the --held line, with no window,
//                GPU or frames: the game, input, sounds and rumble alone
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/arena.ts --link build/arena
//   ./build/arena --windowed
//   ./build/arena --offscreen --size 320x180 --time 4 --frames 3 --grid
//   ./build/arena --steps 600 --drive pad
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { argv } from "nish:process"
import { base64Encode } from "nish/base64"
import { arenaReset } from "./arena-game.ts"
import {
  arenaRunBot,
  arenaRunClock,
  arenaRunDrive,
  arenaRunDriving,
  arenaRunFrame,
  arenaRunHeldLine,
  arenaRunReset,
  arenaRunScene,
  arenaRunSetup,
  arenaRunSounds,
  arenaRunTick,
  arenaRunTickOnce,
  DRIVE_FOCUS,
  DRIVE_KEYS,
  DRIVE_PAD,
  DRIVE_TOUCH,
} from "./arena-run.ts"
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
  arenaReset(0.0)
  let grid: boolean = false
  let raw: boolean = false
  let held: boolean = false
  let bot: boolean = false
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
    arenaRunBot()
  }
  if (drive !== 0) {
    arenaRunDrive(drive)
  }
  arenaRunReset(0.0)
  demoStart(WIDTH, HEIGHT)
  if (steps > 0.0) {
    // No window: the steps alone, at the app's rate, on the clock's first step.
    arenaRunSounds()
    arenaRunClock(60.0, -1.0)
    for (let s: f64 = 0.0; s < steps; s = s + 1.0) {
      arenaRunTick()
    }
    console.log(arenaRunHeldLine())
    return 0
  }
  hudSetup(demoHud())
  const app = new App(arenaRunFrame)
  if (arenaRunDriving()) {
    app.update = arenaRunTickOnce
  } else {
    app.step = arenaRunTick
  }
  app.setup = arenaRunSetup
  app.scene = arenaRunScene
  app.title = "arena"
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  app.offscreen = demoOffscreen()
  app.fullscreen = demoFullscreen()
  app.vsync = demoVsync()
  app.frames = demoFrames()
  arenaRunClock(app.stepsPerSecond, demoTime())
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  demoReport("arena")
  if (held) {
    console.log(arenaRunHeldLine())
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  if (raw && app.offscreen) {
    console.log(base64Encode(app.pixels) ?? "")
  }
  return 0
}
