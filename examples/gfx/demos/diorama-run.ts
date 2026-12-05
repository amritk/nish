// The diorama demo's run (WP89 S19): the hooks, the clock, --drive's script
// and --held's measures, shared by diorama.ts, the native entry that reads the
// flags and prints the reports, and web/diorama.ts, the gallery's page entry.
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
import { chainDepthInAlpha, chainPost, chainSetup } from "./chain.ts"
import { demoFrame, demoFrameEnd, demoHeight, demoInput, demoTime, demoWidth } from "./harness.ts"
import { hudDraw, hudInput } from "./hud.ts"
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
  dioramaSetup,
  dioramaStep,
} from "./diorama-scene.ts"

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
export const DRIVE_WAIT: i32 = 80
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
export const dioramaRunSetup = (): void => {
  dioramaSetup()
  chainSetup()
  chainDepthInAlpha(true)
}

/**
 * The scene: the camera at the clock, then the set, the cards and the depth of field.
 *
 * @param alpha how far the clock is into the next step
 */
export const dioramaRunScene = (alpha: f64): void => {
  const start = Arena.mark()
  HELD[HELD_SCENES] = HELD[HELD_SCENES] + 1.0
  dioramaCamera(CLOCK[0] / CLOCK[1])
  dioramaDraw()
  holding(HELD_SCENE, start)
}

/**
 * The style chain after the scene, measured as the scene is.
 *
 * @param alpha how far the clock is into the next step
 */
export const dioramaRunPost = (alpha: f64): void => {
  const start = Arena.mark()
  chainPost(alpha)
  holding(HELD_POST, start)
}

/** A step: the input the harness, the HUD and the scene read, the view a step on, and the clock unless `--time` fixed it. */
export const dioramaRunTick = (): void => {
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

/**
 * `--drive`'s step: one a frame, whatever the frame took, so a run of N frames steps N times.
 *
 * @param _seconds the frame's time, which goes unread
 */
export const dioramaRunTickOnce = (_seconds: f64): void => {
  dioramaRunTick()
}

/**
 * A frame: the HUD, the only sprites, over the scene.
 *
 * @param alpha how far the clock is into the next step
 */
export const dioramaRunFrame = (alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/** Turns on `--drive`: each step pushes the script's next input. */
export const dioramaRunDrive = (): void => {
  HELD[DRIVE] = 1.0
}

/**
 * Whether `--drive` is on.
 *
 * @returns true once dioramaRunDrive ran
 */
export const dioramaRunDriving = (): boolean => HELD[DRIVE] !== 0.0

/**
 * Sets the clock: the steps a second, and with `time` at 0 or more, the steps it stands at.
 *
 * @param stepsPerSecond the app's steps a second
 * @param time `--time`'s seconds, or less than 0 for a running clock
 */
export const dioramaRunClock = (stepsPerSecond: f64, time: f64): void => {
  CLOCK[1] = stepsPerSecond
  // `--time T`: the clock stands at T seconds of steps.
  if (time >= 0.0) {
    CLOCK[0] = Math.floor(time * stepsPerSecond)
  }
}

/**
 * `--held`'s JSON line.
 *
 * @returns the arena bytes each hook held, the events and steps the run read, the blend's steps and the storages and computes made
 */
export const dioramaRunHeldLine = (): string =>
  `{"stepArenaBytes":${HELD[HELD_STEP]},"sceneArenaBytes":${HELD[HELD_SCENE]},"postArenaBytes":${HELD[HELD_POST]},"readArenaBytes":${HELD[HELD_READ]},"events":${HELD[HELD_EVENTS]},"keyEvents":${HELD[HELD_KEYS]},"mouseEvents":${HELD[HELD_MICE]},"touchSteps":${HELD[HELD_TOUCHES]},"driveSteps":${HELD[DRIVE_STEP]},"scenes":${HELD[HELD_SCENES]},"space":${dioramaHits(DIORAMA_HIT_SPACE)},"arrow":${dioramaHits(DIORAMA_HIT_ARROW)},"mouseDrag":${dioramaHits(DIORAMA_HIT_MOUSE)},"touchDrag":${dioramaHits(DIORAMA_HIT_ORBIT)},"touchWalk":${dioramaHits(DIORAMA_HIT_WALK)},"tap":${dioramaHits(DIORAMA_HIT_TAP)},"blendSteps":${HELD[BLEND_MOST]},"landings":${HELD[BLEND_LANDED]},"stepsPerSecond":${CLOCK[1]},"storages":${GFX_PASS_STATE[GFX_PASS_STORAGES_AT]},"computes":${GFX_PASS_STATE[GFX_PASS_COMPUTES_AT]}}`
