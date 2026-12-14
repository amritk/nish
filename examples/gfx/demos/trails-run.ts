// The neon trails demo's run: the action map that reads the keyboard and
// gamepads, the two tap regions that read touches, the attract-mode bot,
// pause, mute, the synth sounds and rumble each step's events ask for,
// --drive's scripts and --held's measures, shared by trails.ts, the native
// entry, and web/trails.ts, the gallery's page entry.
// smoke: skip the module has no main; trails.ts links it, and tests/gfx.js runs that
import { GFX_DEVICE_NONE, GFX_DEVICE_TOUCH, GfxActionMap } from "nish/gfx/actions"
import { gfxAddSound, gfxMute, gfxMuted, gfxPlaySound, gfxSoundsPlayed } from "nish/gfx/audio"
import {
  GFX_AXIS_LEFT_X,
  GFX_EVENT_PAD_AXIS,
  GFX_EVENT_PAD_CONNECTED,
  GFX_EVENT_TOUCH,
  GFX_PAD_DPAD_LEFT,
  GFX_PAD_DPAD_RIGHT,
  GFX_PAD_LEFT_SHOULDER,
  GFX_PAD_RIGHT_SHOULDER,
  GFX_PAD_START,
  GfxInput,
  gfxPadRumble,
  gfxPushInput,
  gfxReadInput,
} from "nish/gfx/input"
import {
  GFX_PASS_DRAWS_AT,
  GFX_PASS_SHADERS_AT,
  GFX_PASS_STATE,
  GFX_PASS_STORAGES_AT,
  GFX_PASS_TARGETS_AT,
} from "nish/gfx/pass"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { gfxTextureCount } from "nish/gfx/texture"
import { GfxStick } from "nish/gfx/touch"
import { SYNTH_NOISE, SYNTH_SQUARE, SYNTH_TRIANGLE, synthSilence, synthTone } from "nish/synth"
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_FOCUS,
  EVENT_KEY,
  KEY_CHAR,
  KEY_ESCAPE,
  KEY_LEFT,
  KEY_RIGHT,
} from "nish/term"
import { demoFrame, demoFrameEnd, demoHeight, demoInput, demoWidth } from "./harness.ts"
import { hudDraw, hudInput } from "./hud.ts"
import {
  HUD_DEVICE,
  HUD_MUTED,
  HUD_PAUSED,
  TRAILS_HUD,
  trailsDrawReset,
  trailsDrawSetup,
  trailsFrame,
  trailsScene,
  trailsWriteFloats,
  trailsWriteMost,
  trailsWriteOffset,
  trailsWrites,
} from "./trails-draw.ts"
import {
  CTRL,
  CTRL_TURN,
  EV_DOWN,
  EV_RIVAL_DOWN,
  EV_ROUND,
  EV_TURN,
  EV_WON,
  EVENT_MAX,
  EVENTS,
  RUN,
  RUN_BEST,
  RUN_ROUND,
  RUN_SCORE,
  RUN_STEPS,
  RUN_WINS,
  trailsBot,
  trailsReset,
  trailsStep,
} from "./trails-game.ts"

// The actions, in the order mapOf adds them.
const LEFT: i32 = 0
const RIGHT: i32 = 1
const PAUSE: i32 = 2
const MUTE: i32 = 3

// The map and the tap regions are rebuilt each step, so what they hold from
// one step to the next lives here: each action's `down`, each binding's
// `was`, and each region's ring, touch and `held`.
const ACT_DOWN = new Float64Array(4)
const BIND_WAS = new Float64Array(16)
const STICKS = new Float64Array(8)

const S_PAUSED: i32 = 0
const S_FOCUSED: i32 = 1
const S_PAD_MASK: i32 = 2
const S_IDLE: i32 = 3
const S_BOT: i32 = 4
const S_BOT_FORCED: i32 = 5
const S_FROZEN: i32 = 6
const S_DRIVE: i32 = 7
const S_DEVICE: i32 = 8
const S_DRIVE_STEP: i32 = 9
const S_DRIVE_HELD: i32 = 10
const STATE = new Float64Array(11)

const H_RUMBLES: i32 = 0
const H_PAUSES: i32 = 1
const H_STEPS: i32 = 2
const H_BOT_STEPS: i32 = 3
const H_PAUSED_STEPS: i32 = 4
const H_SOUNDS: i32 = 5
const H_TURNS: i32 = 6
const HELD = new Float64Array(7)

// The sounds: a turn, a rival down, the player down, a round won.
const SOUNDS = new Float64Array(4)
const RATE: i32 = 22050
// The steps with no turn asked after which the bot takes the runner back: ten seconds.
const BOT_AFTER: f64 = 600.0
// Half the arena's width, the world x a sound pans fully at.
const PAN_AT: f64 = 24.0

/** `--drive keys`: the bot's turns pressed on A and D. */
export const DRIVE_KEYS: i32 = 1
/** `--drive pad`: the bot's turns pushed on a pad's left stick, the pad unplugged at step 90. */
export const DRIVE_PAD: i32 = 2
/** `--drive touch`: the bot's turns tapped on the window's left and right halves. */
export const DRIVE_TOUCH: i32 = 3
/** `--drive focus`: the keys' drive, the window's focus lost at step 40. */
export const DRIVE_FOCUS: i32 = 4
// The step --drive pad unplugs its pad at, and the step --drive focus loses the focus at.
const DRIVE_UNPLUG: f64 = 90.0
const DRIVE_BLUR: f64 = 40.0

/** The map: A and D or the arrows turn, as the bumpers, the d-pad and the left stick do; P, Escape or Start pauses; M mutes. */
const mapOf = (): GfxActionMap => {
  const map = new GfxActionMap()
  map.addButton("left")
  map.addButton("right")
  map.addButton("pause")
  map.addButton("mute")
  map.bindKey(LEFT, KEY_CHAR, 97, 1.0, 0.0)
  map.bindKey(LEFT, KEY_LEFT, 0, 1.0, 0.0)
  map.bindPadButton(LEFT, -1, GFX_PAD_LEFT_SHOULDER, 1.0, 0.0)
  map.bindPadButton(LEFT, -1, GFX_PAD_DPAD_LEFT, 1.0, 0.0)
  map.bindPadAxis(LEFT, -1, GFX_AXIS_LEFT_X, -1, 0.5, 1.0, 0.0)
  map.bindKey(RIGHT, KEY_CHAR, 100, 1.0, 0.0)
  map.bindKey(RIGHT, KEY_RIGHT, 0, 1.0, 0.0)
  map.bindPadButton(RIGHT, -1, GFX_PAD_RIGHT_SHOULDER, 1.0, 0.0)
  map.bindPadButton(RIGHT, -1, GFX_PAD_DPAD_RIGHT, 1.0, 0.0)
  map.bindPadAxis(RIGHT, -1, GFX_AXIS_LEFT_X, 1, 0.5, 1.0, 0.0)
  map.bindKey(PAUSE, KEY_CHAR, 112, 1.0, 0.0)
  map.bindKey(PAUSE, KEY_ESCAPE, 0, 1.0, 0.0)
  map.bindPadButton(PAUSE, -1, GFX_PAD_START, 1.0, 0.0)
  map.bindKey(MUTE, KEY_CHAR, 109, 1.0, 0.0)
  return map
}

/** Gives a fresh map what the last step's map held. */
const restore = (map: GfxActionMap): void => {
  let k: i32 = 0
  for (let i: i32 = 0; i < toI32(map.actions.length) && i < ACT_DOWN.length; i++) {
    const a = map.actions[i]
    a.down = ACT_DOWN[i] !== 0.0
    for (let j: i32 = 0; j < toI32(a.bindings.length) && k < BIND_WAS.length; j++) {
      a.bindings[j].was = BIND_WAS[k] !== 0.0
      k++
    }
  }
  map.lastDevice = toI32(STATE[S_DEVICE])
}

/** Keeps what the map holds after this step for the next. */
const keep = (map: GfxActionMap): void => {
  let k: i32 = 0
  for (let i: i32 = 0; i < toI32(map.actions.length) && i < ACT_DOWN.length; i++) {
    const a = map.actions[i]
    ACT_DOWN[i] = a.down ? 1.0 : 0.0
    for (let j: i32 = 0; j < toI32(a.bindings.length) && k < BIND_WAS.length; j++) {
      BIND_WAS[k] = a.bindings[j].was ? 1.0 : 0.0
      k++
    }
  }
  STATE[S_DEVICE] = toF64(map.lastDevice)
}

/**
 * A tap region over one half of the window, its touch as the last step left
 * it, read through this step's input. A touch that lands in the half is a
 * tap: the answer is true on the step it lands.
 */
const tapped = (at: i32, input: GfxInput, left: f64, width: f64): boolean => {
  const s = new GfxStick(toI32(left), 0, toI32(width), toI32(demoHeight()), 1.0, 0.0)
  if (at < 0 || at + 3 >= STICKS.length) {
    return false
  }
  s.ringX = STICKS[at]
  s.ringY = STICKS[at + 1]
  s.touchId = toI32(STICKS[at + 2])
  s.held = STICKS[at + 3] !== 0.0
  const was: boolean = s.held
  s.update(input)
  STICKS[at] = s.ringX
  STICKS[at + 1] = s.ringY
  STICKS[at + 2] = toF64(s.touchId)
  STICKS[at + 3] = s.held ? 1.0 : 0.0
  return s.held && !was
}

/** Plays sound `slot` at world x `x`, panned by where it is across the arena. */
const play = (slot: i32, x: f64, volume: f64): void => {
  if (slot >= 0 && slot < SOUNDS.length) {
    const pan: f64 = Math.min(Math.max(x / PAN_AT, -1.0), 1.0)
    gfxPlaySound(toI32(SOUNDS[slot]), volume, pan)
    HELD[H_SOUNDS] = HELD[H_SOUNDS] + 1.0
  }
}

/** Asks every connected pad to rumble, counting each ask; the bot's attract play shakes no one's hands. */
const rumble = (input: GfxInput, low: f64, high: f64, ms: i32): void => {
  if (STATE[S_BOT] !== 0.0) {
    return
  }
  for (let p: i32 = 0; p < toI32(input.pads.length); p++) {
    if (input.pads[p].connected && gfxPadRumble(p, low, high, ms)) {
      HELD[H_RUMBLES] = HELD[H_RUMBLES] + 1.0
    }
  }
}

/** Answers the step's events with sound and rumble. */
const answer = (input: GfxInput): void => {
  const n: i32 = toI32(EVENTS[0])
  for (let i: i32 = 0; i < n && i < EVENT_MAX; i++) {
    const at: i32 = 1 + i * 3
    if (at >= 0 && at + 2 < EVENTS.length) {
      const kind: i32 = toI32(EVENTS[at])
      const x: f64 = EVENTS[at + 1]
      if (kind === EV_TURN) {
        play(0, x, 0.25)
      } else if (kind === EV_RIVAL_DOWN) {
        play(1, x, 0.5)
        rumble(input, 0.2, 0.5, 80)
      } else if (kind === EV_DOWN) {
        play(2, x, 0.7)
        rumble(input, 1.0, 0.6, 300)
      } else if (kind === EV_WON) {
        play(3, 0.0, 0.6)
      } else if (kind === EV_ROUND) {
        play(0, 0.0, 0.15)
      }
    }
  }
}

/** A pad axis's raw value for -1 to 1. */
const raw = (v: f64): i32 => toI32(Math.round(Math.min(Math.max(v, -1.0), 1.0) * 32767.0))

/**
 * Plays one step of a --drive script: the bot chooses the turn, and the
 * script asks for it through the device it drives, so the run reaches the
 * game through the same map and regions a player's does. What it pressed is
 * let go on the next step, as a tap is.
 */
const drive = (): void => {
  const mode: i32 = toI32(STATE[S_DRIVE])
  const t: f64 = STATE[S_DRIVE_STEP]
  STATE[S_DRIVE_STEP] = t + 1.0
  const was = gfxReadInput()
  const blurred: boolean = mode === DRIVE_FOCUS && t >= DRIVE_BLUR
  if (!was.focused && !blurred) {
    gfxPushInput(EVENT_FOCUS, 1, 0, 0, 0, 0, 0)
  }
  trailsBot()
  const turn: f64 = STATE[S_PAUSED] !== 0.0 ? 0.0 : CTRL[CTRL_TURN]
  CTRL[CTRL_TURN] = 0.0
  const held: f64 = STATE[S_DRIVE_HELD]
  STATE[S_DRIVE_HELD] = turn
  if (mode === DRIVE_KEYS || mode === DRIVE_FOCUS) {
    if (held !== 0.0) {
      gfxPushInput(EVENT_KEY, KEY_CHAR, held < 0.0 ? 97 : 100, 0, ACTION_RELEASE, 0, 0)
    }
    if (blurred) {
      STATE[S_DRIVE_HELD] = 0.0
      if (t === DRIVE_BLUR) {
        gfxPushInput(EVENT_FOCUS, 0, 0, 0, 0, 0, 0)
      }
    } else if (turn !== 0.0) {
      gfxPushInput(EVENT_KEY, KEY_CHAR, turn < 0.0 ? 97 : 100, 0, ACTION_PRESS, 0, 0)
    }
  } else if (mode === DRIVE_PAD) {
    if (t === 0.0) {
      gfxPushInput(GFX_EVENT_PAD_CONNECTED, 0, 0, 0, ACTION_PRESS, 0, 0)
    }
    if (t === DRIVE_UNPLUG) {
      gfxPushInput(GFX_EVENT_PAD_CONNECTED, 0, 0, 0, ACTION_RELEASE, 0, 0)
    } else if (t < DRIVE_UNPLUG) {
      gfxPushInput(GFX_EVENT_PAD_AXIS, 0, GFX_AXIS_LEFT_X, 0, 0, raw(turn), 0)
    }
  } else if (mode === DRIVE_TOUCH) {
    const w: f64 = demoWidth()
    const y: i32 = toI32(Math.round(demoHeight() * 0.5))
    if (held !== 0.0) {
      gfxPushInput(
        GFX_EVENT_TOUCH,
        1,
        0,
        0,
        ACTION_RELEASE,
        toI32(Math.round(w * (held < 0.0 ? 0.25 : 0.75))),
        y
      )
    }
    if (turn !== 0.0) {
      gfxPushInput(
        GFX_EVENT_TOUCH,
        1,
        0,
        0,
        ACTION_PRESS,
        toI32(Math.round(w * (turn < 0.0 ? 0.25 : 0.75))),
        y
      )
    }
  }
}

/**
 * Reads the step's input into the game's control: the map and the two tap
 * regions, mute, pause (asked for, or a lost focus, or an unplugged pad),
 * and the bot, which holds the runner until the first turn is asked for and
 * takes it back after ten seconds with none.
 */
const control = (input: GfxInput): void => {
  const half: f64 = Math.floor(demoWidth() * 0.5)
  const tapLeft: boolean = tapped(0, input, 0.0, half)
  const tapRight: boolean = tapped(4, input, half, demoWidth() - half)
  const map = mapOf()
  restore(map)
  map.update(input)
  keep(map)
  if (tapLeft || tapRight) {
    STATE[S_DEVICE] = toF64(GFX_DEVICE_TOUCH)
  }
  if (map.pressed(MUTE)) {
    gfxMute(!gfxMuted())
  }
  let mask: i32 = 0
  for (let p: i32 = 0; p < toI32(input.pads.length) && p < 4; p++) {
    if (input.pads[p].connected) {
      mask = mask | (1 << p)
    }
  }
  const unplugged: boolean = (toI32(STATE[S_PAD_MASK]) & ~mask) !== 0
  const blurred: boolean = STATE[S_FOCUSED] !== 0.0 && !input.focused
  STATE[S_PAD_MASK] = toF64(mask)
  STATE[S_FOCUSED] = input.focused ? 1.0 : 0.0
  let turn: f64 = 0.0
  if (map.pressed(LEFT) || tapLeft) {
    turn = -1.0
  } else if (map.pressed(RIGHT) || tapRight) {
    turn = 1.0
  }
  const wasPaused: boolean = STATE[S_PAUSED] !== 0.0
  if (map.pressed(PAUSE)) {
    STATE[S_PAUSED] = wasPaused ? 0.0 : 1.0
  } else if (blurred || unplugged) {
    STATE[S_PAUSED] = 1.0
  } else if (wasPaused && turn !== 0.0) {
    STATE[S_PAUSED] = 0.0
  }
  if (!wasPaused && STATE[S_PAUSED] !== 0.0) {
    HELD[H_PAUSES] = HELD[H_PAUSES] + 1.0
  }
  // A paused step is not an idle one: a long pause does not hand the runner to the bot.
  if (turn !== 0.0) {
    STATE[S_IDLE] = 0.0
  } else if (STATE[S_PAUSED] === 0.0) {
    STATE[S_IDLE] = STATE[S_IDLE] + 1.0
  }
  const wasBot: boolean = STATE[S_BOT] !== 0.0
  const bot: boolean = STATE[S_BOT_FORCED] !== 0.0 || STATE[S_IDLE] >= BOT_AFTER
  STATE[S_BOT] = bot ? 1.0 : 0.0
  if (wasBot && !bot) {
    // The player takes the runner over: their run starts fresh, on the next seed.
    trailsReset(RUN[RUN_ROUND] + RUN[RUN_WINS] + 1.0)
    trailsDrawReset()
  }
  if (bot) {
    trailsBot()
  } else {
    CTRL[CTRL_TURN] = turn
    if (turn !== 0.0) {
      HELD[H_TURNS] = HELD[H_TURNS] + 1.0
    }
  }
  if (HUD_MUTED < TRAILS_HUD.length) {
    TRAILS_HUD[HUD_DEVICE] = STATE[S_DEVICE]
    TRAILS_HUD[HUD_PAUSED] = STATE[S_PAUSED]
    TRAILS_HUD[HUD_MUTED] = gfxMuted() ? 1.0 : 0.0
  }
}

/** The turn's blip. */
const turnSound = (): i32 => {
  const out = synthSilence(0.06, RATE)
  synthTone(out, RATE, 0.0, 0.05, 660.0, 990.0, SYNTH_TRIANGLE, 0.2, 30.0)
  return gfxAddSound(out, RATE)
}

/** A rival's crash: a short burst of noise. */
const rivalSound = (): i32 => {
  const out = synthSilence(0.2, RATE)
  synthTone(out, RATE, 0.0, 0.18, 400.0, 90.0, SYNTH_NOISE, 0.25, 12.0)
  return gfxAddSound(out, RATE)
}

/** The player's crash: a longer burst over a falling tone. */
const downSound = (): i32 => {
  const out = synthSilence(0.5, RATE)
  synthTone(out, RATE, 0.0, 0.45, 300.0, 40.0, SYNTH_NOISE, 0.3, 6.0)
  synthTone(out, RATE, 0.0, 0.4, 330.0, 55.0, SYNTH_SQUARE, 0.15, 5.0)
  return gfxAddSound(out, RATE)
}

/** A round won: two rising notes. */
const wonSound = (): i32 => {
  const out = synthSilence(0.4, RATE)
  synthTone(out, RATE, 0.0, 0.18, 523.25, 523.25, SYNTH_SQUARE, 0.2, 8.0)
  synthTone(out, RATE, 0.16, 0.22, 783.99, 783.99, SYNTH_SQUARE, 0.2, 6.0)
  return gfxAddSound(out, RATE)
}

/** Makes the four sounds: call it once, where there is a mixer or none. */
export const trailsRunSounds = (): void => {
  if (SOUNDS.length >= 4) {
    SOUNDS[0] = toF64(turnSound())
    SOUNDS[1] = toF64(rivalSound())
    SOUNDS[2] = toF64(downSound())
    SOUNDS[3] = toF64(wonSound())
  }
}

/** The App's setup: the draw module's targets, shaders and buffers, with the font hud.ts's `hudSetup` made last, and the sounds. */
export const trailsRunSetup = (): void => {
  const textures: i32 = gfxTextureCount()
  trailsDrawSetup(textures > 0 ? textures - 1 : 0)
  trailsRunSounds()
}

/** Zeroes a table. */
const clear = (table: Float64Array): void => {
  for (let i: i32 = 0; i < table.length; i++) {
    table[i] = 0.0
  }
}

/**
 * Starts the game and the run from a seed: the bot holds the runner until a
 * turn is asked for, and a forced bot or a drive stays as it was set.
 *
 * @param seed the game's seed
 */
export const trailsRunReset = (seed: f64): void => {
  trailsReset(seed)
  trailsDrawReset()
  const forced: f64 = STATE[S_BOT_FORCED]
  const driving: f64 = STATE[S_DRIVE]
  clear(STATE)
  clear(HELD)
  clear(ACT_DOWN)
  clear(BIND_WAS)
  clear(STICKS)
  STATE[S_BOT_FORCED] = forced
  STATE[S_DRIVE] = driving
  STATE[S_FOCUSED] = 1.0
  STATE[S_DEVICE] = toF64(GFX_DEVICE_NONE)
  STATE[S_IDLE] = driving !== 0.0 ? 0.0 : BOT_AFTER
  STATE[S_BOT] = driving !== 0.0 ? 0.0 : 1.0
}

/** One fixed step: the drive's script if one is on, the input, the control, the game, and its events' sounds. */
export const trailsRunTick = (): void => {
  if (STATE[S_DRIVE] !== 0.0) {
    drive()
  }
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  HELD[H_STEPS] = HELD[H_STEPS] + 1.0
  if (STATE[S_FROZEN] !== 0.0) {
    return
  }
  control(input)
  if (STATE[S_PAUSED] !== 0.0) {
    HELD[H_PAUSED_STEPS] = HELD[H_PAUSED_STEPS] + 1.0
    return
  }
  if (STATE[S_BOT] !== 0.0) {
    HELD[H_BOT_STEPS] = HELD[H_BOT_STEPS] + 1.0
  }
  trailsStep()
  answer(input)
}

/**
 * One step a frame, for the App's `update` under a drive: the script's
 * steps then land on the same frames whatever the frame rate.
 *
 * @param _seconds the frame's time, unused
 */
export const trailsRunTickOnce = (_seconds: f64): void => {
  trailsRunTick()
}

/**
 * The App's scene hook: the arena into the HDR target, the bloom chain and
 * the final pass.
 *
 * A paused game draws its held step whole, as a fixed clock does: the
 * App's `alpha` keeps cycling while no step moves the arena, and blending
 * by it would shake the runners and the camera.
 *
 * @param alpha how far past the last step the frame is, 0 to 1
 */
export const trailsRunScene = (alpha: f64): void => {
  const held: boolean = STATE[S_FROZEN] !== 0.0 || STATE[S_PAUSED] !== 0.0
  trailsScene(alpha, held, demoWidth(), demoHeight())
}

/**
 * The App's draw: the HUD over the scene, and the frame-time overlay.
 *
 * @param _alpha how far past the last step the frame is, unused: the scene hook drew the arena
 */
export const trailsRunFrame = (_alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  trailsFrame(batch)
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/**
 * Sets a drive: one of the `DRIVE_` scripts plays the run through its device.
 *
 * @param mode a `DRIVE_` value, or 0 for none
 */
export const trailsRunDrive = (mode: i32): void => {
  STATE[S_DRIVE] = toF64(mode)
  STATE[S_IDLE] = 0.0
  STATE[S_BOT] = 0.0
}

/** Whether a drive is set. */
export const trailsRunDriving = (): boolean => STATE[S_DRIVE] !== 0.0

/** Keeps the bot on the runner whatever is pressed: `--bot`. */
export const trailsRunBot = (): void => {
  STATE[S_BOT_FORCED] = 1.0
  STATE[S_BOT] = 1.0
}

/**
 * Sets the clock: with a `time` of 0 or more, the bot plays that many
 * seconds of steps and the game then stands still, so every frame is the
 * same picture once the draw has sent the trails, 32 segments a frame;
 * under 0 the game runs.
 *
 * @param stepsPerSecond the App's step rate
 * @param time the seconds to stand at, or under 0 to run
 */
export const trailsRunClock = (stepsPerSecond: f64, time: f64): void => {
  if (time < 0.0) {
    return
  }
  const steps: f64 = Math.floor(time * stepsPerSecond)
  for (let i: f64 = 0.0; i < steps; i++) {
    trailsBot()
    trailsStep()
  }
  STATE[S_FROZEN] = 1.0
}

/** What `--held` prints: the run's measures and the frame's counts, one JSON line. */
export const trailsRunHeldLine = (): string =>
  `{"score":${RUN[RUN_SCORE]},"round":${RUN[RUN_ROUND]},"best":${RUN[RUN_BEST]},"gameSteps":${RUN[RUN_STEPS]},"steps":${HELD[H_STEPS]},"botSteps":${HELD[H_BOT_STEPS]},"pausedSteps":${HELD[H_PAUSED_STEPS]},"turns":${HELD[H_TURNS]},"pauses":${HELD[H_PAUSES]},"paused":${STATE[S_PAUSED]},"muted":${gfxMuted() ? 1 : 0},"device":${STATE[S_DEVICE]},"soundsAsked":${HELD[H_SOUNDS]},"soundsPlayed":${gfxSoundsPlayed()},"rumbles":${HELD[H_RUMBLES]},"writes":${trailsWrites()},"writeFloats":${trailsWriteFloats()},"writeMost":${trailsWriteMost()},"writeOffset":${trailsWriteOffset()},"draws":${GFX_PASS_STATE[GFX_PASS_DRAWS_AT]},"targets":${GFX_PASS_STATE[GFX_PASS_TARGETS_AT]},"shaders":${GFX_PASS_STATE[GFX_PASS_SHADERS_AT]},"storages":${GFX_PASS_STATE[GFX_PASS_STORAGES_AT]}}`
