// The diorama demo (WP89 S18): diorama-scene.ts's paper theatre on the
// demo harness. A raymarched set (ground, a water-filled trench, a ridge of
// cliffs, a lit sky) stands under forty cut-out cards, sorted back to front
// each frame and depth tested against the set. The camera orbits in
// perspective with depth of field; Space blends it in one second to an
// orthographic side view, one interpolated projection, where the arrows
// walk the character and the layers slide in parallax; Space again blends
// back. A mouse or touch drag turns the orbit; a tap toggles the view, and
// in the side view a touch held at the left or right third walks. Then
// chain.ts restyles the frame: ink, outlining the depth the scene writes
// into alpha, unless `--style` names another (pixel turns the side view
// retro); Tab steps through the styles.
//
//   --style NAME none, neon, ink, pixel, riso or crt (ink by default)
//
//   --view V     pin the view: 3d the orbit, blend halfway, 2d the side view
//   --scale S    hold the scale at S, a number from 0.25 to 1
//   --ranks      paint each card one flat colour by the place the GPU
//                ranking gave it, so a grid pins the ranking itself
//   --grid       after the run, print the last frame as a 16 by 9 grid of
//                each cell's mean `r,g,b`, a row a line (offscreen only)
//   --held       after the --bench line, print a JSON line of the most arena
//                bytes a step (past gfxReadInput's), the scene hook, the post
//                hook and gfxReadInput each held, over the frames from the
//                third on, the events the steps read, the --drive steps, how
//                many steps each of the scene's input paths ran, and the
//                storages and compute shaders the run made
//   --drive      each step, push the next of a 24-step script into the input
//                ring: a mouse drag, a touch drag, a tap, an arrow held, a
//                touch held at the left, Space, `KEY_CHAR` 32 and a tap in
//                the middle, so an offscreen run reaches every input path;
//                it runs one step a frame, not 60 a second of wall time, so
//                a run's steps are its frames on any GPU; it refuses a step
//                rate of DRIVE_WAIT or more, exit 2
//
//   NISH_GFX_PREFIX=$PWD/build/gfx/linux-x86_64 nish examples/gfx/demos/diorama.ts --link build/diorama
//   ./build/diorama --windowed
//   ./build/diorama --offscreen --size 320x180 --time 2 --frames 3 --scale 1 --grid --view 2d
// smoke: skip links SDL3 and wgpu-native, which the examples job does not install; tests/gfx.js runs it
import { App, runApp } from "nish/gfx"
import { GFX_EVENT_TOUCH, GfxInput, gfxPushInput, gfxReadInput } from "nish/gfx/input"
import { GFX_PASS_COMPUTES_AT, GFX_PASS_STATE, GFX_PASS_STORAGES_AT } from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  KEY_RIGHT,
  KEY_SPACE,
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
import {
  DIORAMA_HIT_ARROW,
  DIORAMA_HIT_MOUSE,
  DIORAMA_HIT_ORBIT,
  DIORAMA_HIT_SPACE,
  DIORAMA_HIT_TAP,
  DIORAMA_HIT_WALK,
  dioramaBlend,
  dioramaCamera,
  dioramaDraw,
  dioramaHits,
  dioramaInput,
  dioramaRanks,
  dioramaSetup,
  dioramaSize,
  dioramaStep,
  dioramaView,
} from "./diorama-scene.ts"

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
const HELD = new Float64Array(14)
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
// The steps the blend has moved on end, and the most it moved on end in one
// run: from Space to landing that is BLEND_SECONDS of steps.
const BLEND_RUN: i32 = 11
const BLEND_MOST: i32 = 12
const BLEND_LANDED: i32 = 13

/** The drag's pointer `t` moves into it, from the left of the frame to the right. */
const dragX = (t: i32): i32 => 40 + t * 40

/** A tap's press and release, the next step's events, at `x`. */
const touchAt = (action: i32, x: i32): void => {
  gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, action, x, 60)
}

// The steps --drive waits after each tap that blends, so the blend lands
// before the next input: more than a second's steps while the app steps
// fewer than DRIVE_WAIT times a second (60 by default); `main` refuses
// --drive at a faster rate. A round is its 24 input steps and the two waits.
const DRIVE_WAIT: i32 = 80
const DRIVE_ROUND: i32 = 184

/**
 * --drive's input for this step, a script of 24 input steps that starts and
 * ends in the orbit and reaches each of the scene's input paths once a round:
 * a mouse drag of 3 moves, a touch drag of 3, a tap that blends to the side
 * view, the right arrow held for 3 steps, a touch held at the left for 2,
 * Space back to the orbit, `KEY_CHAR` 32 to the side view and a tap in the
 * middle back. Each of the two taps is followed by DRIVE_WAIT steps with no
 * input, so its blend lands. It pushes into std/gfx's input ring, as the
 * platform does, and allocates nothing.
 */
const drive = (): void => {
  const step: i32 = toI32(HELD[DRIVE_STEP])
  HELD[DRIVE_STEP] = HELD[DRIVE_STEP] + 1.0
  const raw: i32 = step % DRIVE_ROUND
  let t: i32 = -1
  if (raw < 12) {
    t = raw
  } else if (raw >= 12 + DRIVE_WAIT && raw < 24 + DRIVE_WAIT) {
    t = raw - DRIVE_WAIT
  }
  if (t === 0) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, dragX(0), 90)
  } else if (t > 0 && t < 4) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_MOVE, dragX(t), 90 + t)
  } else if (t === 4) {
    gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, dragX(4), 95)
  } else if (t === 5) {
    touchAt(ACTION_PRESS, dragX(0))
  } else if (t > 5 && t < 9) {
    gfxPushInput(GFX_EVENT_TOUCH, 1, 0, 0, ACTION_MOVE, dragX(t - 5), 60 - t)
  } else if (t === 9) {
    touchAt(ACTION_RELEASE, dragX(4))
  } else if (t === 10) {
    touchAt(ACTION_PRESS, dragX(1))
  } else if (t === 11) {
    touchAt(ACTION_RELEASE, dragX(1))
  } else if (t === 12) {
    gfxPushInput(EVENT_KEY, KEY_RIGHT, 0, 0, ACTION_PRESS, 0, 0)
  } else if (t === 15) {
    gfxPushInput(EVENT_KEY, KEY_RIGHT, 0, 0, ACTION_RELEASE, 0, 0)
  } else if (t === 16) {
    touchAt(ACTION_PRESS, 4)
  } else if (t === 18) {
    touchAt(ACTION_RELEASE, 4)
  } else if (t === 19) {
    gfxPushInput(EVENT_KEY, KEY_SPACE, 0, 0, ACTION_PRESS, 0, 0)
    gfxPushInput(EVENT_KEY, KEY_SPACE, 0, 0, ACTION_RELEASE, 0, 0)
  } else if (t === 20) {
    gfxPushInput(EVENT_KEY, KEY_CHAR, 32, 0, ACTION_PRESS, 0, 0)
    gfxPushInput(EVENT_KEY, KEY_CHAR, 32, 0, ACTION_RELEASE, 0, 0)
  } else if (t === 21) {
    touchAt(ACTION_PRESS, toI32(demoWidth() * 0.5))
  } else if (t === 22) {
    touchAt(ACTION_RELEASE, toI32(demoWidth() * 0.5))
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

/** Counts the steps of a blend that moved from `was` to `now`, and whether it landed on the side view or the orbit. */
const blending = (was: f64, now: f64): void => {
  if (now === was) {
    HELD[BLEND_RUN] = 0.0
    return
  }
  HELD[BLEND_RUN] = HELD[BLEND_RUN] + 1.0
  if (now === 0.0 || now === 1.0) {
    HELD[BLEND_LANDED] = HELD[BLEND_LANDED] + 1.0
    HELD[BLEND_MOST] = Math.max(HELD[BLEND_MOST], HELD[BLEND_RUN])
    HELD[BLEND_RUN] = 0.0
  }
}

/** Makes the scene's shaders and target, then the style chain's, before the first frame; ink outlines the depth the scene writes into alpha. */
const setup = (): void => {
  dioramaSetup()
  chainSetup()
  chainDepthInAlpha(true)
}

/** The scene: the camera at the clock, then the set, the cards and the depth of field. */
const scene = (alpha: f64): void => {
  const start = Arena.mark()
  HELD[HELD_SCENES] = HELD[HELD_SCENES] + 1.0
  dioramaCamera(CLOCK[0] / CLOCK[1])
  dioramaDraw()
  holding(HELD_SCENE, start)
}

/** The style chain after the scene, measured as the scene is. */
const post = (alpha: f64): void => {
  const start = Arena.mark()
  chainPost(alpha)
  holding(HELD_POST, start)
}

/** A step: the input the harness, the HUD and the scene read, the view a step on, and the clock unless `--time` fixed it. */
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
  dioramaInput(input)
  const was: f64 = dioramaBlend()
  dioramaStep(1.0 / CLOCK[1])
  blending(was, dioramaBlend())
  if (demoTime() < 0.0) {
    CLOCK[0] = CLOCK[0] + 1.0
  }
  holding(HELD_STEP, start)
}

/** `--drive`'s step: one a frame, whatever the frame took, so a run of N frames steps N times; `_seconds`, the frame's time, goes unread. */
const tickOnce = (_seconds: f64): void => {
  tick()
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
    } else if (flag === "--ranks") {
      dioramaRanks(true)
    } else if (flag === "--view") {
      if (i + 1 >= args.length) {
        console.error(`${flag} needs a value`)
        return 2
      }
      const name = args[i + 1]
      if (name === "3d") {
        dioramaView(0)
      } else if (name === "blend") {
        dioramaView(1)
      } else if (name === "2d") {
        dioramaView(2)
      } else {
        console.error(`--view wants 3d, blend or 2d, not ${name}`)
        return 2
      }
      value = true
    } else if (flag === "--scale") {
      if (i + 1 >= args.length) {
        console.error(`${flag} needs a value`)
        return 2
      }
      // numberOf reads `0.5abc` and `3x` as no number, as the harness's flags do.
      const text = args[i + 1]
      const n: f64 = numberOf(text)
      if (!(n >= 0.25 && n <= 1.0)) {
        console.error(`--scale wants a number from 0.25 to 1, not ${text}`)
        return 2
      }
      scale = n
      value = true
    }
  }
  hudSetup(demoHud())
  const app = new App(frame)
  if (HELD[DRIVE] !== 0.0) {
    app.update = tickOnce
  } else {
    app.step = tick
  }
  app.setup = setup
  app.scene = scene
  app.post = post
  app.title = "diorama"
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
  if (HELD[DRIVE] !== 0.0 && CLOCK[1] >= toF64(DRIVE_WAIT)) {
    console.error(
      `--drive waits ${DRIVE_WAIT} steps for a blend of a second, so it wants fewer steps a second, not ${CLOCK[1]}`
    )
    return 2
  }
  dioramaSize(app.width, app.height)
  // `--time T`: the clock stands at T seconds of steps.
  const time = demoTime()
  if (time >= 0.0) {
    CLOCK[0] = Math.floor(time * app.stepsPerSecond)
  }
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  demoReport("diorama")
  if (held) {
    console.log(
      `{"stepArenaBytes":${HELD[HELD_STEP]},"sceneArenaBytes":${HELD[HELD_SCENE]},"postArenaBytes":${HELD[HELD_POST]},"readArenaBytes":${HELD[HELD_READ]},"events":${HELD[HELD_EVENTS]},"keyEvents":${HELD[HELD_KEYS]},"mouseEvents":${HELD[HELD_MICE]},"touchSteps":${HELD[HELD_TOUCHES]},"driveSteps":${HELD[DRIVE_STEP]},"scenes":${HELD[HELD_SCENES]},"space":${dioramaHits(DIORAMA_HIT_SPACE)},"arrow":${dioramaHits(DIORAMA_HIT_ARROW)},"mouseDrag":${dioramaHits(DIORAMA_HIT_MOUSE)},"touchDrag":${dioramaHits(DIORAMA_HIT_ORBIT)},"touchWalk":${dioramaHits(DIORAMA_HIT_WALK)},"tap":${dioramaHits(DIORAMA_HIT_TAP)},"blendSteps":${HELD[BLEND_MOST]},"landings":${HELD[BLEND_LANDED]},"stepsPerSecond":${CLOCK[1]},"storages":${GFX_PASS_STATE[GFX_PASS_STORAGES_AT]},"computes":${GFX_PASS_STATE[GFX_PASS_COMPUTES_AT]}}`
    )
  }
  if (grid && app.offscreen) {
    console.log(gridOf(app.pixels, toF64(app.width), toF64(app.height)))
  }
  return 0
}
