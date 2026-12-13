// The arena demo's run: the action map that reads the keyboard, mouse,
// gamepads and two on-screen touch sticks, the attract-mode bot, pause,
// mute, the synth sounds and rumble each step's events ask for, --drive's
// scripts and --held's measures, shared by arena.ts, the native entry, and
// web/arena.ts, the gallery's page entry.
// smoke: skip the module has no main; arena.ts links it, and tests/gfx.js runs that
import { GFX_DEVICE_NONE, GFX_DEVICE_PAD, GFX_DEVICE_TOUCH, GfxActionMap } from "nish/gfx/actions"
import { gfxAddSound, gfxMute, gfxMuted, gfxPlaySound, gfxSoundsPlayed } from "nish/gfx/audio"
import {
  GFX_AXIS_LEFT_X,
  GFX_AXIS_LEFT_Y,
  GFX_AXIS_RIGHT_TRIGGER,
  GFX_AXIS_RIGHT_X,
  GFX_AXIS_RIGHT_Y,
  GFX_EVENT_PAD_AXIS,
  GFX_EVENT_PAD_CONNECTED,
  GFX_EVENT_TOUCH,
  GFX_PAD_RIGHT_SHOULDER,
  GFX_PAD_START,
  GfxInput,
  gfxPadRumble,
  gfxPushInput,
  gfxReadInput,
} from "nish/gfx/input"
import { Camera2D, SpriteBatch } from "nish/gfx/sprite"
import { gfxTextureCount } from "nish/gfx/texture"
import { GfxStick } from "nish/gfx/touch"
import { SYNTH_NOISE, SYNTH_SQUARE, SYNTH_TRIANGLE, synthSemitone, synthSilence, synthTone } from "nish/synth"
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_FOCUS,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  KEY_DOWN,
  KEY_ESCAPE,
  KEY_LEFT,
  KEY_RIGHT,
  KEY_SPACE,
  KEY_UP,
  MOUSE_LEFT,
  TermEvent,
} from "nish/term"
import {
  ARENA_HUD,
  arenaDrawSetup,
  arenaFrame,
  arenaDrawReset,
  arenaHudUnit,
  arenaMuteLeft,
  arenaScene,
  arenaSpritesMost,
  arenaDropped,
  arenaLights,
  arenaLightsDropped,
  arenaWorldX,
  arenaWorldY,
  HUD_BOT,
  HUD_DEVICE,
  HUD_LEFT,
  HUD_MUTED,
  HUD_PAUSED,
  HUD_RIGHT,
  MUTE_BOX,
} from "./arena-draw.ts"
import {
  ARENA_W,
  arenaBot,
  arenaReset,
  arenaStep,
  CTRL,
  CTRL_AX,
  CTRL_AY,
  CTRL_FIRE,
  CTRL_MX,
  CTRL_MY,
  EV_DEATH,
  EV_EXPLODE,
  EV_HIT,
  EV_SHIP_HIT,
  EV_SHOT,
  EV_WAVE,
  EVENT_MAX,
  EVENTS,
  RUN,
  RUN_LIVES,
  RUN_ROUNDS,
  RUN_SCORE,
  RUN_STEPS,
  RUN_WAVE,
  SHIP,
  SHIP_X,
  SHIP_Y,
} from "./arena-game.ts"
import { demoFrame, demoFrameEnd, demoHeight, demoInput, demoWidth } from "./harness.ts"
import { hudDraw, hudInput } from "./hud.ts"

// The actions, in the order mapOf adds them.
const MOVE: i32 = 0
const AIM: i32 = 1
const FIRE: i32 = 2
const PAUSE: i32 = 3
const MUTE: i32 = 4

// The steps with no action down before the bot takes over: ten seconds.
const BOT_AFTER: f64 = 600.0

// The step's state the map and sticks lose, as each step builds them anew:
// a GfxActionMap is a class, which no module-level table may hold.
const ACT_DOWN = new Float64Array(5) // one an action
const BIND_WAS = new Float64Array(32)
// Each stick's ring x and y, its touch's id and 1 while held.
const STICKS = new Float64Array(8)

// The run's state.
const STATE = new Float64Array(16)
const S_PAUSED: i32 = 0
const S_MOUSE_HELD: i32 = 1
const S_FOCUSED: i32 = 2
const S_PAD_MASK: i32 = 3
const S_IDLE: i32 = 4
const S_BOT: i32 = 5
const S_BOT_FORCED: i32 = 6
const S_FROZEN: i32 = 7
const S_DRIVE: i32 = 8
const S_DEVICE: i32 = 9
const S_MOUSE_AIM: i32 = 10
const S_TOUCH_MUTE: i32 = 11
const S_DRIVE_STEP: i32 = 12

// --drive's scripts.
/** --drive keys: the bot's play through WASD and a held mouse button aimed at its target. */
export const DRIVE_KEYS: i32 = 1
/** --drive pad: the bot's play through pad 0's sticks and trigger, the pad unplugged at DRIVE_UNPLUG. */
export const DRIVE_PAD: i32 = 2
/** --drive touch: the bot's play through the two touch sticks. */
export const DRIVE_TOUCH: i32 = 3
/** --drive focus: as keys, with the window's focus lost at DRIVE_BLUR. */
export const DRIVE_FOCUS: i32 = 4
const DRIVE_UNPLUG: f64 = 90.0
const DRIVE_BLUR: f64 = 40.0

// How far an aim stick is pushed, of its whole throw, before it fires.
const AIM_FIRE: f64 = 0.5

// What --held reports: [0] the rumbles asked, [1] the times play paused,
// [2] the steps run, [3] the steps the bot played, [4] the steps skipped
// paused, [5] the sounds asked for, [6] the kill sounds asked for, and
// [7] to [9] the score and the ship's place at the first paused step.
const HELD = new Float64Array(10)
const H_RUMBLES: i32 = 0
const H_PAUSES: i32 = 1
const H_STEPS: i32 = 2
const H_BOT_STEPS: i32 = 3
const H_PAUSED_STEPS: i32 = 4
const H_SOUNDS: i32 = 5
const H_KILL_SOUNDS: i32 = 6
const H_PAUSE_SCORE: i32 = 7
const H_PAUSE_X: i32 = 8
const H_PAUSE_Y: i32 = 9

// The sounds' ids: shot, hit, explosion, wave.
const SOUNDS = new Float64Array(4)
const RATE: i32 = 22050

/** The map: its actions and every binding, over the two sticks. */
const mapOf = (left: GfxStick, right: GfxStick): GfxActionMap => {
  const map = new GfxActionMap()
  map.addAxes("move")
  map.addAxes("aim")
  map.addButton("fire")
  map.addButton("pause")
  map.addButton("mute")
  map.bindKey(MOVE, KEY_CHAR, 119, 0.0, -1.0)
  map.bindKey(MOVE, KEY_CHAR, 97, -1.0, 0.0)
  map.bindKey(MOVE, KEY_CHAR, 115, 0.0, 1.0)
  map.bindKey(MOVE, KEY_CHAR, 100, 1.0, 0.0)
  map.bindKey(MOVE, KEY_UP, 0, 0.0, -1.0)
  map.bindKey(MOVE, KEY_LEFT, 0, -1.0, 0.0)
  map.bindKey(MOVE, KEY_DOWN, 0, 0.0, 1.0)
  map.bindKey(MOVE, KEY_RIGHT, 0, 1.0, 0.0)
  map.bindPadStick(MOVE, -1, GFX_AXIS_LEFT_X, GFX_AXIS_LEFT_Y, 0.2)
  map.bindStick(MOVE, left)
  map.bindPadStick(AIM, -1, GFX_AXIS_RIGHT_X, GFX_AXIS_RIGHT_Y, 0.2)
  map.bindStick(AIM, right)
  map.bindMouse(FIRE, MOUSE_LEFT, 1.0, 0.0)
  map.bindPadAxis(FIRE, -1, GFX_AXIS_RIGHT_TRIGGER, 1, 0.2, 1.0, 0.0)
  map.bindPadButton(FIRE, -1, GFX_PAD_RIGHT_SHOULDER, 1.0, 0.0)
  map.bindKey(FIRE, KEY_SPACE, 0, 1.0, 0.0)
  map.bindKey(PAUSE, KEY_ESCAPE, 0, 1.0, 0.0)
  map.bindKey(PAUSE, KEY_CHAR, 112, 1.0, 0.0)
  map.bindPadButton(PAUSE, -1, GFX_PAD_START, 1.0, 0.0)
  map.bindKey(MUTE, KEY_CHAR, 109, 1.0, 0.0)
  return map
}

/** A touch stick's radius in window pixels: 0.12 of the window's shorter side, so a phone held upright keeps thumb-sized sticks. */
const stickRadius = (): f64 => Math.min(demoWidth(), demoHeight()) * 0.12

/** A stick's home x, `share` of the window's width in, moved in until its ring is on screen. */
const stickHomeX = (share: f64): f64 => {
  const w: f64 = demoWidth()
  const edge: f64 = stickRadius() * 1.4
  return Math.max(Math.min(w * share, w - edge), Math.min(edge, w * 0.5))
}

/** The sticks' home y: three quarters down a wide window, and near the foot of a tall one, under the arena. */
const stickHomeY = (): f64 => {
  const h: f64 = demoHeight()
  return h > demoWidth() ? h - stickRadius() * 2.0 : h * 0.75
}

/** A stick over a region of the window, its ring and touch as the last step left them. */
const stickOf = (at: i32, left: f64, top: f64, width: f64, height: f64): GfxStick => {
  const s = new GfxStick(toI32(left), toI32(top), toI32(width), toI32(height), stickRadius(), 0.15)
  if (at >= 0 && at + 3 < STICKS.length) {
    s.ringX = STICKS[at]
    s.ringY = STICKS[at + 1]
    s.touchId = toI32(STICKS[at + 2])
    s.held = STICKS[at + 3] !== 0.0
  }
  return s
}

/** Keeps a stick's ring and touch for the next step. */
const keepStick = (at: i32, s: GfxStick): void => {
  if (at >= 0 && at + 3 < STICKS.length) {
    STICKS[at] = s.ringX
    STICKS[at + 1] = s.ringY
    STICKS[at + 2] = toF64(s.touchId)
    STICKS[at + 3] = s.held ? 1.0 : 0.0
  }
}

/** Gives the map back what it held after the last step: each action's state, each binding's, the last device and a held mouse button. */
const restore = (map: GfxActionMap): void => {
  if (STATE[S_MOUSE_HELD] !== 0.0) {
    // The map keeps the mouse buttons held from the press events it read; a
    // press it reads now, before the state below, puts the bit back.
    const primer = new GfxInput()
    const e = new TermEvent(EVENT_MOUSE)
    e.button = MOUSE_LEFT
    e.action = ACTION_PRESS
    primer.step.events.push(e)
    map.update(primer)
  }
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

/** Whether a window pixel is in the speaker box. */
const inMute = (x: f64, y: f64): boolean => {
  const unit: f64 = arenaHudUnit(demoWidth(), demoHeight())
  const left: f64 = arenaMuteLeft(demoWidth(), demoHeight())
  return x >= left && x < left + MUTE_BOX * unit && y >= 4.0 * unit && y < (4.0 + MUTE_BOX) * unit
}

/** Plays sound `slot` at world x `x`, panned by where it is across the arena; whether it was asked for. */
const play = (slot: i32, x: f64, volume: f64): boolean => {
  if (slot >= 0 && slot < SOUNDS.length) {
    const pan: f64 = Math.min(Math.max((x / ARENA_W) * 2.0 - 1.0, -1.0), 1.0)
    gfxPlaySound(toI32(SOUNDS[slot]), volume, pan)
    HELD[H_SOUNDS] = HELD[H_SOUNDS] + 1.0
    return true
  }
  return false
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

/** The sounds and rumble the step's events ask for. */
const answer = (input: GfxInput): void => {
  const n: i32 = toI32(EVENTS[0])
  for (let i: i32 = 0; i < n && i < EVENT_MAX; i++) {
    const at: i32 = 1 + i * 3
    if (at >= 0 && at + 2 < EVENTS.length) {
      const kind: i32 = toI32(EVENTS[at])
      const x: f64 = EVENTS[at + 1]
      if (kind === EV_SHOT) {
        play(0, x, 0.35)
      } else if (kind === EV_HIT) {
        play(1, x, 0.5)
        rumble(input, 0.0, 0.35, 60)
      } else if (kind === EV_SHIP_HIT) {
        play(1, x, 0.9)
        rumble(input, 0.4, 0.6, 150)
      } else if (kind === EV_EXPLODE) {
        if (play(2, x, 0.6)) {
          HELD[H_KILL_SOUNDS] = HELD[H_KILL_SOUNDS] + 1.0
        }
        rumble(input, 0.2, 0.5, 90)
      } else if (kind === EV_DEATH) {
        play(2, x, 1.0)
        rumble(input, 1.0, 1.0, 400)
      } else if (kind === EV_WAVE) {
        play(3, ARENA_W * 0.5, 0.6)
      }
    }
  }
}

/** The window pixel x over world x `wx`, on the last frame's camera; the window's middle before one. */
const pixelX = (wx: f64): f64 => {
  const w: f64 = demoWidth()
  const a: f64 = arenaWorldX(0.0, w)
  const b: f64 = arenaWorldX(1.0, w) - a
  return b !== 0.0 ? (wx - a) / b : w * 0.5
}

/** The window pixel y over world y `wy`, as pixelX. */
const pixelY = (wy: f64): f64 => {
  const h: f64 = demoHeight()
  const a: f64 = arenaWorldY(0.0, h)
  const b: f64 = arenaWorldY(1.0, h) - a
  return b !== 0.0 ? (wy - a) / b : h * 0.5
}

/** A key held while `on`, let go when not: a press when it is up and wanted, a release when it is down and not. */
const hold = (special: i32, code: i32, was: boolean, on: boolean): void => {
  if (on && !was) {
    gfxPushInput(EVENT_KEY, special, code, 0, ACTION_PRESS, 0, 0)
  } else if (was && !on) {
    gfxPushInput(EVENT_KEY, special, code, 0, ACTION_RELEASE, 0, 0)
  }
}

/** A stick's axis value, -1 to 1, as a pad's raw axis. */
const raw = (v: f64): i32 => toI32(Math.round(Math.min(Math.max(v, -1.0), 1.0) * 32767.0))

/**
 * --drive's input for this step: the bot picks the move and aim, and the
 * script pushes them into std/gfx's input ring as the platform would, so the
 * step reads them through the action map.
 */
const drive = (): void => {
  const t: f64 = STATE[S_DRIVE_STEP]
  STATE[S_DRIVE_STEP] = t + 1.0
  const mode: i32 = toI32(STATE[S_DRIVE])
  // What the platform sent since the last step: a real window's focus
  // changes, mouse and keys, at frames no run can fix. The drive reads them
  // here so the step never does, and pushes back below the whole state it
  // wants (the keys down and the focus) against what they left, so two runs
  // agree whatever the window did.
  const was = gfxReadInput()
  const blurred: boolean = mode === DRIVE_FOCUS && t >= DRIVE_BLUR
  if (!was.focused && !blurred) {
    gfxPushInput(EVENT_FOCUS, 1, 0, 0, 0, 0, 0)
  }
  arenaBot()
  const mx: f64 = CTRL[CTRL_MX]
  const my: f64 = CTRL[CTRL_MY]
  const ax: f64 = CTRL[CTRL_AX]
  const ay: f64 = CTRL[CTRL_AY]
  const al: f64 = Math.sqrt(ax * ax + ay * ay)
  if (mode === DRIVE_KEYS || mode === DRIVE_FOCUS) {
    let nx: f64 = 0.0
    if (mx > 0.3) {
      nx = 1.0
    } else if (mx < -0.3) {
      nx = -1.0
    }
    let ny: f64 = 0.0
    if (my > 0.3) {
      ny = 1.0
    } else if (my < -0.3) {
      ny = -1.0
    }
    // Once focus mode blurs, a press would resume play, so the keys stay as
    // the lost focus left them: all up.
    if (!blurred) {
      hold(KEY_CHAR, 100, was.isDown(KEY_CHAR, 100), nx > 0.0)
      hold(KEY_CHAR, 97, was.isDown(KEY_CHAR, 97), nx < 0.0)
      hold(KEY_CHAR, 115, was.isDown(KEY_CHAR, 115), ny > 0.0)
      hold(KEY_CHAR, 119, was.isDown(KEY_CHAR, 119), ny < 0.0)
    }
    const x: i32 = toI32(pixelX(SHIP[SHIP_X] + ax))
    const y: i32 = toI32(pixelY(SHIP[SHIP_Y] + ay))
    gfxPushInput(EVENT_MOUSE, 0, 0, 0, ACTION_MOVE, x, y)
    if (t === 0.0) {
      // The press holds fire, so it lands above the speaker box, which
      // covers most of a window as small as --size 16x9; the next step's
      // move aims again.
      gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, x, inMute(toF64(x), toF64(y)) ? 0 : y)
    }
    if (mode === DRIVE_FOCUS && t === DRIVE_BLUR) {
      gfxPushInput(EVENT_FOCUS, 0, 0, 0, 0, 0, 0)
    }
  } else if (mode === DRIVE_PAD) {
    if (t === 0.0) {
      gfxPushInput(GFX_EVENT_PAD_CONNECTED, 0, 0, 0, ACTION_PRESS, 0, 0)
    }
    if (t === DRIVE_UNPLUG) {
      gfxPushInput(GFX_EVENT_PAD_CONNECTED, 0, 0, 0, ACTION_RELEASE, 0, 0)
    } else if (t < DRIVE_UNPLUG) {
      gfxPushInput(GFX_EVENT_PAD_AXIS, 0, GFX_AXIS_LEFT_X, 0, 0, raw(mx), 0)
      gfxPushInput(GFX_EVENT_PAD_AXIS, 0, GFX_AXIS_LEFT_Y, 0, 0, raw(my), 0)
      gfxPushInput(GFX_EVENT_PAD_AXIS, 0, GFX_AXIS_RIGHT_X, 0, 0, raw(al > 0.0 ? ax / al : 0.0), 0)
      gfxPushInput(GFX_EVENT_PAD_AXIS, 0, GFX_AXIS_RIGHT_Y, 0, 0, raw(al > 0.0 ? ay / al : 0.0), 0)
      gfxPushInput(GFX_EVENT_PAD_AXIS, 0, GFX_AXIS_RIGHT_TRIGGER, 0, 0, al > 0.0 ? 32767 : 0, 0)
    }
  } else if (mode === DRIVE_TOUCH) {
    const r: f64 = stickRadius()
    // A stick floats: its ring sits where the touch lands, so each touch
    // lands on the stick's home and pushes from there on the next step.
    const action: i32 = t === 0.0 ? ACTION_PRESS : ACTION_MOVE
    const lx: i32 = toI32(Math.round(stickHomeX(0.15)))
    const ly: i32 = toI32(Math.round(stickHomeY()))
    gfxPushInput(
      GFX_EVENT_TOUCH,
      1,
      0,
      0,
      action,
      t === 0.0 ? lx : toI32(Math.round(toF64(lx) + mx * r)),
      t === 0.0 ? ly : toI32(Math.round(toF64(ly) + my * r))
    )
    const rx: i32 = toI32(Math.round(stickHomeX(0.85)))
    const ry: i32 = toI32(Math.round(stickHomeY()))
    const ux: f64 = al > 0.0 ? ax / al : 0.0
    const uy: f64 = al > 0.0 ? ay / al : 0.0
    gfxPushInput(
      GFX_EVENT_TOUCH,
      2,
      0,
      0,
      action,
      t === 0.0 ? rx : toI32(Math.round(toF64(rx) + ux * r)),
      t === 0.0 ? ry : toI32(Math.round(toF64(ry) + uy * r))
    )
  }
}

/** Fills the HUD's stick `at` from stick `s`, at its home while no touch holds it. */
const hudStick = (at: i32, s: GfxStick, shown: boolean, homeX: f64): void => {
  const homeY: f64 = stickHomeY()
  if (at >= 0 && at < ARENA_HUD.length && at + 5 < ARENA_HUD.length) {
    ARENA_HUD[at] = shown ? 1.0 : 0.0
    ARENA_HUD[at + 1] = s.held ? s.ringX : homeX
    ARENA_HUD[at + 2] = s.held ? s.ringY : homeY
    ARENA_HUD[at + 3] = s.held ? s.knobX : homeX
    ARENA_HUD[at + 4] = s.held ? s.knobY : homeY
    ARENA_HUD[at + 5] = s.radius
  }
}

/** Reads the step's input through the action map into CTRL, pause, mute and the bot, and sets the HUD. */
const control = (input: GfxInput): void => {
  const w: f64 = demoWidth()
  const h: f64 = demoHeight()
  const top: f64 = Math.floor(h / 3.0)
  const half: f64 = Math.floor(w * 0.5)
  const left = stickOf(0, 0.0, top, half, h - top)
  const right = stickOf(4, half, top, w - half, h - top)
  left.update(input)
  right.update(input)
  keepStick(0, left)
  keepStick(4, right)
  const map = mapOf(left, right)
  restore(map)
  map.update(input)
  keep(map)
  // The mouse: a held button for the next step's map, a move or press to aim
  // by it, and a press in the speaker box to mute.
  let muteClick = false
  for (let i: i32 = 0; i < toI32(input.step.events.length); i++) {
    const e = input.step.events[i]
    if (e.type === EVENT_MOUSE) {
      if (e.button === MOUSE_LEFT && e.action === ACTION_PRESS) {
        // A press in the speaker box mutes and is not held for the next
        // step's map, so keeping the button down there fires no shots.
        if (inMute(toF64(e.x), toF64(e.y))) {
          muteClick = true
        } else {
          STATE[S_MOUSE_HELD] = 1.0
        }
      } else if (e.button === MOUSE_LEFT && e.action === ACTION_RELEASE) {
        STATE[S_MOUSE_HELD] = 0.0
      }
      STATE[S_MOUSE_AIM] = 1.0
    } else if (e.type === EVENT_FOCUS && !e.gained) {
      STATE[S_MOUSE_HELD] = 0.0
    }
  }
  const device: i32 = map.lastDevice
  if (device === GFX_DEVICE_PAD || device === GFX_DEVICE_TOUCH) {
    STATE[S_MOUSE_AIM] = 0.0
  }
  // A touch's first step in the speaker box mutes too.
  let touchMute = false
  for (let i: i32 = 0; i < toI32(input.touches.length); i++) {
    const t = input.touches[i]
    if (t.down && inMute(toF64(t.x), toF64(t.y))) {
      touchMute = true
    }
  }
  const muteTap = touchMute && STATE[S_TOUCH_MUTE] === 0.0
  STATE[S_TOUCH_MUTE] = touchMute ? 1.0 : 0.0
  if (map.pressed(MUTE) || muteClick || muteTap) {
    gfxMute(!gfxMuted())
  }
  // Pause: the pause action, a lost focus or an unplugged pad; any play resumes.
  let mask: i32 = 0
  for (let p: i32 = 0; p < toI32(input.pads.length) && p < 4; p++) {
    if (input.pads[p].connected) {
      mask = mask | (1 << p)
    }
  }
  // Any pad the last step had and this one lacks, even as another plugs in.
  const unplugged: boolean = (toI32(STATE[S_PAD_MASK]) & ~mask) !== 0
  STATE[S_PAD_MASK] = toF64(mask)
  const blurred: boolean = STATE[S_FOCUSED] !== 0.0 && !input.focused
  STATE[S_FOCUSED] = input.focused ? 1.0 : 0.0
  const playing: boolean = (map.pressed(FIRE) && !muteClick) || map.pressed(MOVE) || map.pressed(AIM)
  const wasPaused: boolean = STATE[S_PAUSED] !== 0.0
  if (map.pressed(PAUSE)) {
    STATE[S_PAUSED] = wasPaused ? 0.0 : 1.0
  } else if (blurred || unplugged) {
    STATE[S_PAUSED] = 1.0
  } else if (wasPaused && playing) {
    STATE[S_PAUSED] = 0.0
  }
  if (!wasPaused && STATE[S_PAUSED] !== 0.0) {
    HELD[H_PAUSES] = HELD[H_PAUSES] + 1.0
  }
  // The bot: on from the start, off at the first play, back after BOT_AFTER idle steps.
  const active: boolean = map.down(MOVE) || map.down(AIM) || (map.down(FIRE) && !muteClick)
  if (active) {
    STATE[S_IDLE] = 0.0
  } else if (STATE[S_PAUSED] === 0.0) {
    STATE[S_IDLE] = STATE[S_IDLE] + 1.0
  }
  const bot: boolean = STATE[S_BOT_FORCED] !== 0.0 || STATE[S_IDLE] >= BOT_AFTER
  if (STATE[S_BOT] !== 0.0 && !bot) {
    // The player takes over: a fresh round, theirs from its first step.
    arenaReset(RUN[RUN_ROUNDS] + 1.0)
  }
  STATE[S_BOT] = bot ? 1.0 : 0.0
  if (bot) {
    arenaBot()
  } else {
    CTRL[CTRL_MX] = map.x(MOVE)
    CTRL[CTRL_MY] = map.y(MOVE)
    let ax: f64 = map.x(AIM)
    let ay: f64 = map.y(AIM)
    const aiming: boolean = ax !== 0.0 || ay !== 0.0
    // A stick pushed past AIM_FIRE fires; nearer the middle it only turns the ship.
    const firing: boolean = ax * ax + ay * ay > AIM_FIRE * AIM_FIRE
    if (!aiming && STATE[S_MOUSE_AIM] !== 0.0) {
      ax = arenaWorldX(toF64(input.mouseX), w) - SHIP[SHIP_X]
      ay = arenaWorldY(toF64(input.mouseY), h) - SHIP[SHIP_Y]
    } else if (!aiming) {
      ax = CTRL[CTRL_MX]
      ay = CTRL[CTRL_MY]
    }
    CTRL[CTRL_AX] = ax
    CTRL[CTRL_AY] = ay
    CTRL[CTRL_FIRE] = (map.down(FIRE) && !muteClick) || firing ? 1.0 : 0.0
  }
  // The HUD.
  ARENA_HUD[HUD_DEVICE] = toF64(device)
  ARENA_HUD[HUD_PAUSED] = STATE[S_PAUSED]
  ARENA_HUD[HUD_MUTED] = gfxMuted() ? 1.0 : 0.0
  ARENA_HUD[HUD_BOT] = STATE[S_BOT]
  const touch: boolean = device === GFX_DEVICE_TOUCH
  hudStick(HUD_LEFT, left, touch, stickHomeX(0.15))
  hudStick(HUD_RIGHT, right, touch, stickHomeX(0.85))
}

/** The shot: a square wave falling an octave; its id. */
const shotSound = (): i32 => {
  const out = synthSilence(0.12, RATE)
  synthTone(out, RATE, 0.0, 0.1, 880.0, 440.0, SYNTH_SQUARE, 0.2, 25.0)
  return gfxAddSound(out, RATE)
}

/** A hit: a click of noise over a falling triangle; its id. */
const hitSound = (): i32 => {
  const out = synthSilence(0.15, RATE)
  synthTone(out, RATE, 0.0, 0.08, 1200.0, 1200.0, SYNTH_NOISE, 0.3, 40.0)
  synthTone(out, RATE, 0.0, 0.14, 330.0, 165.0, SYNTH_TRIANGLE, 0.35, 20.0)
  return gfxAddSound(out, RATE)
}

/** An explosion: noise over a low triangle sliding down; its id. */
const explodeSound = (): i32 => {
  const out = synthSilence(0.5, RATE)
  synthTone(out, RATE, 0.0, 0.45, 600.0, 600.0, SYNTH_NOISE, 0.5, 8.0)
  synthTone(out, RATE, 0.0, 0.4, 110.0, 40.0, SYNTH_TRIANGLE, 0.5, 6.0)
  return gfxAddSound(out, RATE)
}

/** A new wave: a rising major arpeggio on a triangle; its id. */
const waveSound = (): i32 => {
  const out = synthSilence(0.5, RATE)
  const base: f64 = 440.0
  synthTone(out, RATE, 0.0, 0.12, base, base, SYNTH_TRIANGLE, 0.3, 6.0)
  synthTone(out, RATE, 0.12, 0.12, synthSemitone(base, 4), synthSemitone(base, 4), SYNTH_TRIANGLE, 0.3, 6.0)
  synthTone(out, RATE, 0.24, 0.24, synthSemitone(base, 7), synthSemitone(base, 7), SYNTH_TRIANGLE, 0.3, 4.0)
  return gfxAddSound(out, RATE)
}

/** Makes the shot, hit, explosion and wave sounds with nish/synth and adds them to the mixer: what --steps, which opens no window, sets up. */
export const arenaRunSounds = (): void => {
  SOUNDS[0] = toF64(shotSound())
  SOUNDS[1] = toF64(hitSound())
  SOUNDS[2] = toF64(explodeSound())
  SOUNDS[3] = toF64(waveSound())
}

/** The app's setup: the art, lights and HUD font the frames draw with, then the sounds. hudSetup's font is the last texture made before it. */
export const arenaRunSetup = (): void => {
  const textures: i32 = gfxTextureCount()
  arenaDrawSetup(textures > 0 ? textures - 1 : 0)
  arenaRunSounds()
}

/** Zeroes every slot of `table`. */
const clear = (table: Float64Array): void => {
  for (let i: i32 = 0; i < table.length; i++) {
    table[i] = 0.0
  }
}

/** Starts the run over: the game at round `seed`, the bot playing, focus held and nothing held, paused or counted. */
export const arenaRunReset = (seed: f64): void => {
  arenaReset(seed)
  arenaDrawReset()
  const forced: f64 = STATE[S_BOT_FORCED]
  const driving: f64 = STATE[S_DRIVE]
  clear(ACT_DOWN)
  clear(BIND_WAS)
  clear(STICKS)
  clear(STATE)
  clear(HELD)
  STATE[S_BOT_FORCED] = forced
  STATE[S_DRIVE] = driving
  STATE[S_FOCUSED] = 1.0
  STATE[S_DEVICE] = toF64(GFX_DEVICE_NONE)
  // --drive plays from its first step; the demo opens on the bot.
  STATE[S_IDLE] = driving !== 0.0 ? 0.0 : BOT_AFTER
}

/**
 * The scene hook: the floor lights' pass.
 *
 * @param alpha how far the clock is into the next step
 */
export const arenaRunScene = (alpha: f64): void => {
  arenaScene(alpha)
}

/** A step: --drive's input, the harness's and HUD's, then, unless frozen, the map's and the game a step on unless paused, and its sounds and rumble. */
export const arenaRunTick = (): void => {
  if (STATE[S_DRIVE] !== 0.0) {
    drive()
  }
  const input = gfxReadInput()
  demoInput(input)
  hudInput(input)
  HELD[H_STEPS] = HELD[H_STEPS] + 1.0
  // A fixed clock's frame reads no play: a focus lost while a page is
  // drawn in the background would otherwise pause it and show the overlay.
  if (STATE[S_FROZEN] !== 0.0) {
    return
  }
  control(input)
  if (STATE[S_PAUSED] !== 0.0) {
    if (HELD[H_PAUSED_STEPS] === 0.0) {
      HELD[H_PAUSE_SCORE] = RUN[RUN_SCORE]
      HELD[H_PAUSE_X] = SHIP[SHIP_X]
      HELD[H_PAUSE_Y] = SHIP[SHIP_Y]
    }
    HELD[H_PAUSED_STEPS] = HELD[H_PAUSED_STEPS] + 1.0
    return
  }
  if (STATE[S_BOT] !== 0.0) {
    HELD[H_BOT_STEPS] = HELD[H_BOT_STEPS] + 1.0
  }
  arenaStep()
  answer(input)
}

/**
 * `--drive`'s step: one a frame, whatever the frame took, so a run of N frames steps N times.
 *
 * @param _seconds the frame's time, which goes unread
 */
export const arenaRunTickOnce = (_seconds: f64): void => {
  arenaRunTick()
}

/**
 * A frame: the arena's sprites between the last two steps, then the harness's HUD.
 *
 * @param alpha how far the clock is into the next step
 */
export const arenaRunFrame = (alpha: f64): void => {
  demoFrame()
  const batch = new SpriteBatch(new Camera2D(demoWidth(), demoHeight()))
  // The clock's own hold, not --time: a page fixes its clock with no flag.
  arenaFrame(batch, alpha, STATE[S_FROZEN] !== 0.0, STATE[S_DRIVE] !== 0.0)
  hudDraw(batch)
  batch.end()
  demoFrameEnd()
}

/**
 * Turns on `--drive`: each step pushes the script's next input.
 *
 * @param mode DRIVE_KEYS, DRIVE_PAD, DRIVE_TOUCH or DRIVE_FOCUS
 */
export const arenaRunDrive = (mode: i32): void => {
  STATE[S_DRIVE] = toF64(mode)
  STATE[S_IDLE] = 0.0
}

/**
 * Whether `--drive` is on.
 *
 * @returns true once arenaRunDrive ran
 */
export const arenaRunDriving = (): boolean => STATE[S_DRIVE] !== 0.0

/** Turns on `--bot`: the bot plays whatever the input. */
export const arenaRunBot = (): void => {
  STATE[S_BOT_FORCED] = 1.0
}

/**
 * Sets the clock: the steps a second, and with `time` at 0 or more, the
 * game played that far by the bot and held there.
 *
 * @param stepsPerSecond the app's steps a second
 * @param time `--time`'s seconds, or less than 0 for a running clock
 */
export const arenaRunClock = (stepsPerSecond: f64, time: f64): void => {
  if (time >= 0.0) {
    const steps: f64 = Math.floor(time * stepsPerSecond)
    for (let i: f64 = 0.0; i < steps; i = i + 1.0) {
      arenaBot()
      arenaStep()
    }
    STATE[S_FROZEN] = 1.0
  }
}

/** ARENA_HUD's slot `at`, or 0 past its end. */
const hudAt = (at: i32): f64 => (at >= 0 && at < ARENA_HUD.length ? ARENA_HUD[at] : 0.0)

/** The touch sticks' rings as the HUD last drew them, in window pixels: the left ring's left edge, the right ring's right edge, and the lower ring's foot. */
const stickBounds = (): string => {
  const foot: f64 = Math.max(hudAt(HUD_LEFT + 2), hudAt(HUD_RIGHT + 2))
  return `"stickLeft":${hudAt(HUD_LEFT + 1) - hudAt(HUD_LEFT + 5)},"stickRight":${hudAt(HUD_RIGHT + 1) + hudAt(HUD_RIGHT + 5)},"stickFoot":${foot + hudAt(HUD_LEFT + 5)}`
}

/**
 * `--held`'s JSON line.
 *
 * @returns the score, round, wave and lives; the most sprites a frame drew, those the batch dropped, the lights and those dropped past LIGHT_MAX; the sounds asked for and those the runner played, the rumbles asked; the pauses; the steps run, played by the bot and skipped paused, and the game's steps since its last reset; the kill sounds asked for; the ship's place; the device the map last read; and the touch sticks' ring edges
 */
export const arenaRunHeldLine = (): string =>
  `{"score":${RUN[RUN_SCORE]},"rounds":${RUN[RUN_ROUNDS]},"wave":${RUN[RUN_WAVE]},"lives":${RUN[RUN_LIVES]},"spritesMost":${arenaSpritesMost()},"dropped":${arenaDropped()},"lights":${arenaLights()},"lightsDropped":${arenaLightsDropped()},"soundsAsked":${HELD[H_SOUNDS]},"soundsPlayed":${gfxSoundsPlayed()},"rumbles":${HELD[H_RUMBLES]},"pauses":${HELD[H_PAUSES]},"paused":${STATE[S_PAUSED]},"muted":${gfxMuted() ? 1 : 0},"steps":${HELD[H_STEPS]},"botSteps":${HELD[H_BOT_STEPS]},"pausedSteps":${HELD[H_PAUSED_STEPS]},"gameSteps":${RUN[RUN_STEPS]},"killSounds":${HELD[H_KILL_SOUNDS]},"shipX":${SHIP[SHIP_X]},"shipY":${SHIP[SHIP_Y]},"pauseScore":${HELD[H_PAUSE_SCORE]},"pauseShipX":${HELD[H_PAUSE_X]},"pauseShipY":${HELD[H_PAUSE_Y]},"device":${STATE[S_DEVICE]},${stickBounds()}}`
