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
//   --held       after the --bench line, print a JSON line of the most arena
//                bytes a step (past gfxReadInput's), the scene hook, the post
//                hook and gfxReadInput each held, over the frames from the
//                third on, then the events the steps read: all of them,
//                the key and mouse ones, the steps a touch was down in, and
//                the --drive steps
//   --drive      each step, push a scripted key press (1 to 4 in turn), a
//                mouse drag and a touch drag into the input ring, so an
//                offscreen run reads input as a played one does
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/raymarch.ts --link build/raymarch
//   ./build/raymarch --windowed
//   ./build/raymarch --offscreen --size 320x180 --time 2 --frames 3 --scale 1 --grid
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { GFX_EVENT_TOUCH, GfxInput, gfxPushInput, gfxReadInput } from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  MOUSE_LEFT,
} from "nish/term"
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
  numberOf,
} from "./harness.ts"
import { hudDraw, hudInput, hudSetup } from "./hud.ts"
import { raymarchCamera, raymarchDraw, raymarchInput, raymarchPick, raymarchSetup } from "./raymarch-scene.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540
const COLUMNS: i32 = 16
const ROWS: i32 = 9

// [0] the clock in steps; [1] the steps a second.
const CLOCK = new Float64Array(2)

// The arena the hooks outside draw hold, for --held: [0] the scene hooks
// run; the most [1] a step held after gfxReadInput, [2] the scene hook, [3]
// the post hook and [4] gfxReadInput itself, whose input std/gfx allocates;
// [5] the input events the steps read, [6] 1 under --drive, [7] its steps,
// and of what the steps read, [8] the key events, [9] the mouse events and
// [10] the steps a touch was down in.
// Each is the arena mark at the hook's end less the one at its start: a
// hook that reads Arena.mark gets no arena scope of its own, so what its
// body allocates, and what a callee returns to it, is still held at its end.
const HELD = new Float64Array(11)
const HELD_SCENES: i32 = 0
const HELD_STEP: i32 = 1
const HELD_SCENE: i32 = 2
const HELD_POST: i32 = 3
const HELD_READ: i32 = 4
const HELD_EVENTS: i32 = 5
const DRIVE: i32 = 6
const DRIVE_STEP: i32 = 7
const HELD_KEYS: i32 = 8
const HELD_MICE: i32 = 9
const HELD_TOUCHES: i32 = 10

/** The drag's pointer `t` moves into it, from the left of the frame to the right. */
const dragX = (t: i32): i32 => 40 + t * 40

/**
 * --drive's input for this step, a 12-step script, short so a run of few
 * steps still reaches its end: a key 1 to 4 pressed and let go, a mouse drag
 * of 3 moves, then a touch drag of 3. It pushes into std/gfx's input ring,
 * as the platform does, and allocates nothing.
 */
const drive = (): void => {
  const step: i32 = toI32(HELD[DRIVE_STEP])
  HELD[DRIVE_STEP] = HELD[DRIVE_STEP] + 1.0
  const t: i32 = step % 12
  if (t === 0) {
    const code: i32 = 49 + ((step / 12) % 4)
    gfxPushInput(EVENT_KEY, KEY_CHAR, code, 0, ACTION_PRESS, 0, 0)
    gfxPushInput(EVENT_KEY, KEY_CHAR, code, 0, ACTION_RELEASE, 0, 0)
  } else if (t === 1) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, dragX(0), 90)
  } else if (t > 1 && t < 5) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_MOVE, dragX(t - 1), 90 + t)
  } else if (t === 5) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, dragX(4), 95)
  } else if (t === 6) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_PRESS, dragX(0), 60)
  } else if (t > 6 && t < 10) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_MOVE, dragX(t - 6), 60 - t)
  } else if (t === 10) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_RELEASE, dragX(4), 50)
  }
}

/** Counts the step's key and mouse events, and whether a touch is down, for --held. */
const counting = (input: GfxInput): void => {
  for (let i: i32 = 0; i < toI32(input.step.events.length); i++) {
    const type: i32 = input.step.events[i].type
    if (type === EVENT_KEY) {
      HELD[HELD_KEYS] = HELD[HELD_KEYS] + 1.0
    } else if (type === EVENT_MOUSE) {
      HELD[HELD_MICE] = HELD[HELD_MICE] + 1.0
    }
  }
  for (let i: i32 = 0; i < toI32(input.touches.length); i++) {
    if (input.touches[i].down) {
      HELD[HELD_TOUCHES] = HELD[HELD_TOUCHES] + 1.0
      return
    }
  }
}

/** Records the bytes held since `start` as hook `at`'s, once two frames have drawn: the first two hold the pipelines' first use, as the harness's own measure skips them. */
const holding = (at: i32, start: i64): void => {
  const bytes: f64 = toF64(Arena.mark()) - toF64(start)
  if (HELD[HELD_SCENES] > 2.0 && at >= 1 && at <= 4 && bytes > HELD[at]) {
    HELD[at] = bytes
  }
}

/** Makes the scene's shader, then the style chain's targets and shaders, before the first frame; ink outlines the depth the scene writes into alpha. */
const setup = (): void => {
  raymarchSetup()
  chainSetup()
  chainDepthInAlpha(true)
}

/** The scene: the camera at the clock, then the one draw. */
const scene = (alpha: f64): void => {
  const start = Arena.mark()
  HELD[HELD_SCENES] = HELD[HELD_SCENES] + 1.0
  raymarchCamera(CLOCK[0] / CLOCK[1])
  raymarchDraw()
  holding(HELD_SCENE, start)
}

/** The style chain after the scene, measured as the scene is. */
const post = (alpha: f64): void => {
  const start = Arena.mark()
  chainPost(alpha)
  holding(HELD_POST, start)
}

/** A step: the input the harness, the HUD and the scene read, and the clock unless `--time` fixed it. */
const tick = (): void => {
  if (HELD[DRIVE] !== 0.0) {
    drive()
  }
  const read = Arena.mark()
  const input = gfxReadInput()
  holding(HELD_READ, read)
  HELD[HELD_EVENTS] = HELD[HELD_EVENTS] + toF64(input.step.events.length)
  counting(input)
  const start = Arena.mark()
  demoInput(input)
  hudInput(input)
  raymarchInput(input)
  if (demoTime() < 0.0) {
    CLOCK[0] = CLOCK[0] + 1.0
  }
  holding(HELD_STEP, start)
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
  let held: boolean = false
  let scale: f64 = -1.0
  let value: boolean = false
  for (let i: i32 = 1; i < args.length; i++) {
    const flag = args[i]
    if (value) {
      value = false
    } else if (flag === "--grid") {
      grid = true
    } else if (flag === "--held") {
      held = true
    } else if (flag === "--drive") {
      HELD[DRIVE] = 1.0
    } else if (flag === "--scale" || flag === "--preset") {
      if (i + 1 >= args.length) {
        console.error(`${flag} needs a value`)
        return 2
      }
      // numberOf reads `0.5abc` and `3x` as no number, as the harness's flags do.
      const text = args[i + 1]
      const n: f64 = numberOf(text)
      if (flag === "--scale") {
        if (!(n >= 0.25 && n <= 1.0)) {
          console.error(`--scale wants a number from 0.25 to 1, not ${text}`)
          return 2
        }
        scale = n
      } else {
        if (!(n === 1.0 || n === 2.0 || n === 3.0 || n === 4.0)) {
          console.error(`--preset wants 1, 2, 3 or 4, not ${text}`)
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
  app.post = post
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
  if (held) {
    console.log(
      `{"stepArenaBytes":${HELD[HELD_STEP]},"sceneArenaBytes":${HELD[HELD_SCENE]},"postArenaBytes":${HELD[HELD_POST]},"readArenaBytes":${HELD[HELD_READ]},"events":${HELD[HELD_EVENTS]},"keyEvents":${HELD[HELD_KEYS]},"mouseEvents":${HELD[HELD_MICE]},"touchSteps":${HELD[HELD_TOUCHES]},"driveSteps":${HELD[DRIVE_STEP]},"scenes":${HELD[HELD_SCENES]}}`
    )
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
