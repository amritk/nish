/**
 * `nish/gfx/input` — what a `nish/gfx` game reads from its player each
 * step: keys and the mouse as `nish/input`'s `StepInput`, and the touches,
 * gamepads, window size and quit request beside them.
 *
 * Both runners feed one ring, `GFX_INPUT`: natively `runApp` turns the
 * window's SDL events into records, and in the browser `nish/page/gfx`
 * pushes them from DOM events. A record is `GFX_EVENT_WORDS` words,
 * `[type, what, code, modifiers, action, x, y, time]`, `nish/host/game`'s
 * with the event's time after them:
 *
 * | type | what | code | action | x, y |
 * | --- | --- | --- | --- | --- |
 * | `EVENT_KEY` | a `KEY_` kind | the code point for `KEY_CHAR` | press, repeat or release | 0 |
 * | `EVENT_MOUSE` | a `MOUSE_` button, `MOUSE_NONE` for a move | 0 | press, release or move | the pixel |
 * | `EVENT_FOCUS` | 1 gained, 0 lost | 0 | 0 | 0 |
 * | `EVENT_RESIZE` | 0 | 0 | 0 | the new width and height in pixels |
 * | `EVENT_QUIT` | 0 | 0 | 0 | 0 |
 * | `GFX_EVENT_TOUCH` | the touch's id | 0 | press, release or move | the pixel |
 * | `GFX_EVENT_PAD` | the pad, 0 to `GFX_PADS - 1` | a `GFX_PAD_` button | press or release | 0 |
 * | `GFX_EVENT_PAD_AXIS` | the pad | a `GFX_AXIS_` axis | 0 | the value, -32767 to 32767 |
 * | `GFX_EVENT_PAD_CONNECTED` | the pad | 0 | press on connect, release on disconnect | 0 |
 * | `GFX_EVENT_WHEEL` | 0 | 0 | 0 | the delta in 1/`GFX_WHEEL_FIXED` device pixels |
 * | `GFX_EVENT_MOTION` | 0 | 0 | 0 | the locked mouse's motion in 1/`GFX_MOTION_FIXED` pixels |
 * | `GFX_EVENT_PHYSICAL_KEY` | a `GFX_KEY_` position | 0 | press or release | 0 |
 * | `GFX_EVENT_LOCK` | 0 | 0 | 0 | x 1 when the pointer locked, 0 when it was released |
 * | `GFX_EVENT_ORIENTATION` | the screen's rotation in degrees | alpha | 0 | beta and gamma |
 * | `GFX_EVENT_TEXT` | 0 | 0 | 0 | 0: what was written waits in a ring of its own |
 *
 * An orientation record's three angles are in 1/`GFX_ANGLE_FIXED` degrees.
 * The time is when the event happened, in 1/`GFX_TIME_FIXED` milliseconds
 * since the app opened, or 0 for a record whose event gave none.
 *
 * `gfxReadInput` drains the ring once a step and answers a `GfxInput`. A
 * module constant cannot hold an object, so what lasts from step to step
 * (the keys, touches and pads down, the pointer, the size) is kept in
 * `GFX_INPUT_STATE` and the `GfxInput` is a snapshot of it: a change a step
 * makes to one is not kept. A record of an unknown type, or naming a pad
 * out of range, is dropped, and so is a trailing part-record. The module is
 * pure: no capability, no I/O, and no clock of its own (the runner writes
 * the step's moment and each event's).
 */
import { GFX_APP, GFX_APP_STEP_AT } from "nish/gfx/clock"
import { ringClear, ringFree, ringPush, ringShift, ringSize } from "nish/host/ring"
import { StepInput } from "nish/input"
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  ACTION_REPEAT,
  EVENT_FOCUS,
  EVENT_KEY,
  EVENT_MOUSE,
  EVENT_QUIT,
  EVENT_RESIZE,
  KEY_BACKSPACE,
  KEY_CHAR,
  KEY_CONTROL,
  KEY_DELETE,
  KEY_DOWN,
  KEY_END,
  KEY_ENTER,
  KEY_ESCAPE,
  KEY_F1,
  KEY_HOME,
  KEY_INSERT,
  KEY_LEFT,
  KEY_PAGE_DOWN,
  KEY_PAGE_UP,
  KEY_RIGHT,
  KEY_SPACE,
  KEY_TAB,
  KEY_UNKNOWN,
  KEY_UP,
  MOD_ALT,
  MOD_CTRL,
  MOD_SHIFT,
  MOD_SUPER,
  MOUSE_NONE,
  MOUSE_WHEEL_DOWN,
  MOUSE_WHEEL_LEFT,
  MOUSE_WHEEL_RIGHT,
  MOUSE_WHEEL_UP,
  KeyState,
  TermEvent,
} from "nish/term"

/** The words of one record on `GFX_INPUT`. */
export const GFX_EVENT_WORDS: i32 = 8

/** The parts of a millisecond a record's time word counts. */
export const GFX_TIME_FIXED: i32 = 8

/** The records `GFX_INPUT` holds at once. */
export const GFX_INPUT_EVENTS: i32 = 256

/** A record's type: a touch went down, moved or lifted. */
export const GFX_EVENT_TOUCH: i32 = 16

/** A record's type: a gamepad button went down or up. */
export const GFX_EVENT_PAD: i32 = 17

/** A record's type: a gamepad axis moved. */
export const GFX_EVENT_PAD_AXIS: i32 = 18

/** A record's type: a gamepad was connected or disconnected. */
export const GFX_EVENT_PAD_CONNECTED: i32 = 19

/**
 * A record's type: the wheel turned. Its x and y words are the delta in
 * 1/`GFX_WHEEL_FIXED` device pixels, y positive toward the user (the page
 * scrolling down), as a DOM `WheelEvent`'s `deltaY`.
 */
export const GFX_EVENT_WHEEL: i32 = 20

/** The parts of a device pixel a wheel record's delta counts. */
export const GFX_WHEEL_FIXED: i32 = 256

/** The most device pixels one wheel record moves on an axis; a larger delta is clamped to it. */
export const GFX_WHEEL_MAX_PX: i32 = 65536

/** The device pixels one line of a wheel delta counts (a DOM `deltaMode` of 1). */
export const GFX_WHEEL_LINE_PX: i32 = 16

/** The device pixels one notch of a native wheel counts: three lines. */
export const GFX_WHEEL_NOTCH_PX: i32 = 48

/**
 * A record's type: the mouse moved while the pointer was locked. Its x and y
 * words are the motion in 1/`GFX_MOTION_FIXED` of the mouse's own pixels,
 * x positive to the right and y positive toward the user (down).
 */
export const GFX_EVENT_MOTION: i32 = 21

/**
 * A record's type: a key went down or up, named by its place on the keyboard
 * and not by the character it types. A key's repeat sends none.
 */
export const GFX_EVENT_PHYSICAL_KEY: i32 = 22

/** A record's type: the pointer was locked or released. */
export const GFX_EVENT_LOCK: i32 = 23

/** A record's type: the device turned. Only a page that asked for its orientation sends it. */
export const GFX_EVENT_ORIENTATION: i32 = 24

/**
 * A record's type: a text input wrote something, which waits in `nish/gfx/text`'s
 * ring. The record says where among the keys it was written.
 *
 * @internal
 */
export const GFX_EVENT_TEXT: i32 = 25

/** The parts of a pixel a motion record counts. */
export const GFX_MOTION_FIXED: i32 = 256

/** The parts of a degree an orientation record's angles count. */
export const GFX_ANGLE_FIXED: i32 = 256

/** The touches `GfxInput` follows at once; a further one is not followed. */
export const GFX_TOUCHES: i32 = 10

/** The gamepads `GfxInput` follows. */
export const GFX_PADS: i32 = 4

/** The buttons a gamepad has, `GFX_PAD_SOUTH` to `GFX_PAD_DPAD_RIGHT`. */
export const GFX_PAD_BUTTONS: i32 = 15

/** The axes a gamepad has, `GFX_AXIS_LEFT_X` to `GFX_AXIS_RIGHT_TRIGGER`. */
export const GFX_PAD_AXES: i32 = 6

/** The bottom face button (A on an Xbox pad, cross on a PlayStation pad). */
export const GFX_PAD_SOUTH: i32 = 0
/** The right face button. */
export const GFX_PAD_EAST: i32 = 1
/** The left face button. */
export const GFX_PAD_WEST: i32 = 2
/** The top face button. */
export const GFX_PAD_NORTH: i32 = 3
/** The back or select button. */
export const GFX_PAD_BACK: i32 = 4
/** The guide or home button. */
export const GFX_PAD_GUIDE: i32 = 5
/** The start button. */
export const GFX_PAD_START: i32 = 6
/** The left stick, pressed. */
export const GFX_PAD_LEFT_STICK: i32 = 7
/** The right stick, pressed. */
export const GFX_PAD_RIGHT_STICK: i32 = 8
/** The left shoulder button. */
export const GFX_PAD_LEFT_SHOULDER: i32 = 9
/** The right shoulder button. */
export const GFX_PAD_RIGHT_SHOULDER: i32 = 10
/** The d-pad's up. */
export const GFX_PAD_DPAD_UP: i32 = 11
/** The d-pad's down. */
export const GFX_PAD_DPAD_DOWN: i32 = 12
/** The d-pad's left. */
export const GFX_PAD_DPAD_LEFT: i32 = 13
/** The d-pad's right. */
export const GFX_PAD_DPAD_RIGHT: i32 = 14

/** The left stick's x axis, -1 left to 1 right. */
export const GFX_AXIS_LEFT_X: i32 = 0
/** The left stick's y axis, -1 up to 1 down. */
export const GFX_AXIS_LEFT_Y: i32 = 1
/** The right stick's x axis. */
export const GFX_AXIS_RIGHT_X: i32 = 2
/** The right stick's y axis. */
export const GFX_AXIS_RIGHT_Y: i32 = 3
/** The left trigger, 0 to 1. */
export const GFX_AXIS_LEFT_TRIGGER: i32 = 4
/** The right trigger, 0 to 1. */
export const GFX_AXIS_RIGHT_TRIGGER: i32 = 5

// A physical key's number is its USB HID usage, which SDL's scancodes are
// too, so the native half passes them through and the page maps
// `KeyboardEvent.code` to them.

/** The numbers a `GFX_KEY_` position is below. */
export const GFX_KEY_COUNT: i32 = 256
/** The key where a US keyboard has A. */
export const GFX_KEY_A: i32 = 4
/** The key where a US keyboard has B. */
export const GFX_KEY_B: i32 = 5
/** The key where a US keyboard has C. */
export const GFX_KEY_C: i32 = 6
/** The key where a US keyboard has D. */
export const GFX_KEY_D: i32 = 7
/** The key where a US keyboard has E. */
export const GFX_KEY_E: i32 = 8
/** The key where a US keyboard has F. */
export const GFX_KEY_F: i32 = 9
/** The key where a US keyboard has G. */
export const GFX_KEY_G: i32 = 10
/** The key where a US keyboard has H. */
export const GFX_KEY_H: i32 = 11
/** The key where a US keyboard has I. */
export const GFX_KEY_I: i32 = 12
/** The key where a US keyboard has J. */
export const GFX_KEY_J: i32 = 13
/** The key where a US keyboard has K. */
export const GFX_KEY_K: i32 = 14
/** The key where a US keyboard has L. */
export const GFX_KEY_L: i32 = 15
/** The key where a US keyboard has M. */
export const GFX_KEY_M: i32 = 16
/** The key where a US keyboard has N. */
export const GFX_KEY_N: i32 = 17
/** The key where a US keyboard has O. */
export const GFX_KEY_O: i32 = 18
/** The key where a US keyboard has P. */
export const GFX_KEY_P: i32 = 19
/** The key where a US keyboard has Q. */
export const GFX_KEY_Q: i32 = 20
/** The key where a US keyboard has R. */
export const GFX_KEY_R: i32 = 21
/** The key where a US keyboard has S. */
export const GFX_KEY_S: i32 = 22
/** The key where a US keyboard has T. */
export const GFX_KEY_T: i32 = 23
/** The key where a US keyboard has U. */
export const GFX_KEY_U: i32 = 24
/** The key where a US keyboard has V. */
export const GFX_KEY_V: i32 = 25
/** The key where a US keyboard has W. */
export const GFX_KEY_W: i32 = 26
/** The key where a US keyboard has X. */
export const GFX_KEY_X: i32 = 27
/** The key where a US keyboard has Y. */
export const GFX_KEY_Y: i32 = 28
/** The key where a US keyboard has Z. */
export const GFX_KEY_Z: i32 = 29
/** The key where a US keyboard has 1, in the row above the letters. */
export const GFX_KEY_1: i32 = 30
/** The key where a US keyboard has 2, in the row above the letters. */
export const GFX_KEY_2: i32 = 31
/** The key where a US keyboard has 3, in the row above the letters. */
export const GFX_KEY_3: i32 = 32
/** The key where a US keyboard has 4, in the row above the letters. */
export const GFX_KEY_4: i32 = 33
/** The key where a US keyboard has 5, in the row above the letters. */
export const GFX_KEY_5: i32 = 34
/** The key where a US keyboard has 6, in the row above the letters. */
export const GFX_KEY_6: i32 = 35
/** The key where a US keyboard has 7, in the row above the letters. */
export const GFX_KEY_7: i32 = 36
/** The key where a US keyboard has 8, in the row above the letters. */
export const GFX_KEY_8: i32 = 37
/** The key where a US keyboard has 9, in the row above the letters. */
export const GFX_KEY_9: i32 = 38
/** The key where a US keyboard has 0, in the row above the letters. */
export const GFX_KEY_0: i32 = 39
/** Enter. */
export const GFX_KEY_ENTER: i32 = 40
/** Escape, which also ends a pointer lock. */
export const GFX_KEY_ESCAPE: i32 = 41
/** Backspace. */
export const GFX_KEY_BACKSPACE: i32 = 42
/** Tab. */
export const GFX_KEY_TAB: i32 = 43
/** The space bar. */
export const GFX_KEY_SPACE: i32 = 44
/** The key where a US keyboard has -. */
export const GFX_KEY_MINUS: i32 = 45
/** The key where a US keyboard has =. */
export const GFX_KEY_EQUALS: i32 = 46
/** The key where a US keyboard has [. */
export const GFX_KEY_LEFT_BRACKET: i32 = 47
/** The key where a US keyboard has ]. */
export const GFX_KEY_RIGHT_BRACKET: i32 = 48
/** The key where a US keyboard has \. */
export const GFX_KEY_BACKSLASH: i32 = 49
/** The key where a US keyboard has ;. */
export const GFX_KEY_SEMICOLON: i32 = 51
/** The key where a US keyboard has '. */
export const GFX_KEY_APOSTROPHE: i32 = 52
/** The key where a US keyboard has `, left of 1. */
export const GFX_KEY_GRAVE: i32 = 53
/** The key where a US keyboard has a comma. */
export const GFX_KEY_COMMA: i32 = 54
/** The key where a US keyboard has a period. */
export const GFX_KEY_PERIOD: i32 = 55
/** The key where a US keyboard has /. */
export const GFX_KEY_SLASH: i32 = 56
/** Caps Lock. */
export const GFX_KEY_CAPS_LOCK: i32 = 57
/** F1. */
export const GFX_KEY_F1: i32 = 58
/** F2. */
export const GFX_KEY_F2: i32 = 59
/** F3. */
export const GFX_KEY_F3: i32 = 60
/** F4. */
export const GFX_KEY_F4: i32 = 61
/** F5. */
export const GFX_KEY_F5: i32 = 62
/** F6. */
export const GFX_KEY_F6: i32 = 63
/** F7. */
export const GFX_KEY_F7: i32 = 64
/** F8. */
export const GFX_KEY_F8: i32 = 65
/** F9. */
export const GFX_KEY_F9: i32 = 66
/** F10. */
export const GFX_KEY_F10: i32 = 67
/** F11. */
export const GFX_KEY_F11: i32 = 68
/** F12. */
export const GFX_KEY_F12: i32 = 69
/** Insert. */
export const GFX_KEY_INSERT: i32 = 73
/** Home. */
export const GFX_KEY_HOME: i32 = 74
/** Page Up. */
export const GFX_KEY_PAGE_UP: i32 = 75
/** Delete. */
export const GFX_KEY_DELETE: i32 = 76
/** End. */
export const GFX_KEY_END: i32 = 77
/** Page Down. */
export const GFX_KEY_PAGE_DOWN: i32 = 78
/** The right arrow. */
export const GFX_KEY_RIGHT: i32 = 79
/** The left arrow. */
export const GFX_KEY_LEFT: i32 = 80
/** The down arrow. */
export const GFX_KEY_DOWN: i32 = 81
/** The up arrow. */
export const GFX_KEY_UP: i32 = 82
/** The number pad's /. */
export const GFX_KEY_PAD_DIVIDE: i32 = 84
/** The number pad's *. */
export const GFX_KEY_PAD_MULTIPLY: i32 = 85
/** The number pad's -. */
export const GFX_KEY_PAD_MINUS: i32 = 86
/** The number pad's +. */
export const GFX_KEY_PAD_PLUS: i32 = 87
/** The number pad's Enter. */
export const GFX_KEY_PAD_ENTER: i32 = 88
/** The number pad's 1. */
export const GFX_KEY_PAD_1: i32 = 89
/** The number pad's 2. */
export const GFX_KEY_PAD_2: i32 = 90
/** The number pad's 3. */
export const GFX_KEY_PAD_3: i32 = 91
/** The number pad's 4. */
export const GFX_KEY_PAD_4: i32 = 92
/** The number pad's 5. */
export const GFX_KEY_PAD_5: i32 = 93
/** The number pad's 6. */
export const GFX_KEY_PAD_6: i32 = 94
/** The number pad's 7. */
export const GFX_KEY_PAD_7: i32 = 95
/** The number pad's 8. */
export const GFX_KEY_PAD_8: i32 = 96
/** The number pad's 9. */
export const GFX_KEY_PAD_9: i32 = 97
/** The number pad's 0. */
export const GFX_KEY_PAD_0: i32 = 98
/** The number pad's period. */
export const GFX_KEY_PAD_PERIOD: i32 = 99
/** The key between the left Shift and Z that a US keyboard does not have. */
export const GFX_KEY_INTL_BACKSLASH: i32 = 100
/** The left Control. */
export const GFX_KEY_LEFT_CONTROL: i32 = 224
/** The left Shift. */
export const GFX_KEY_LEFT_SHIFT: i32 = 225
/** The left Alt, a Mac's Option. */
export const GFX_KEY_LEFT_ALT: i32 = 226
/** The left Windows key, a Mac's Command. */
export const GFX_KEY_LEFT_META: i32 = 227
/** The right Control. */
export const GFX_KEY_RIGHT_CONTROL: i32 = 228
/** The right Shift. */
export const GFX_KEY_RIGHT_SHIFT: i32 = 229
/** The right Alt, a Mac's Option. */
export const GFX_KEY_RIGHT_ALT: i32 = 230
/** The right Windows key, a Mac's Command. */
export const GFX_KEY_RIGHT_META: i32 = 231

/** The input records the runner pushed since the last step: a `nish/host/ring`. */
export const GFX_INPUT = new Int32Array(2 + 8 * 256)

/** The keys `GFX_INPUT_STATE` keeps down at once; a further press is not kept. */
export const GFX_HELD_KEYS: i32 = 32

// GFX_INPUT_STATE's slots: the pointer, the size and the quit request, then
// the keys down (a count and `termKeyId`s), then each touch's [down, id,
// x, y, downAt, changedAt], then each pad's [connected, buttons, six raw axes].
const GFX_STATE_MOUSE_X: i32 = 0
const GFX_STATE_MOUSE_Y: i32 = 1
const GFX_STATE_WIDTH: i32 = 2
const GFX_STATE_HEIGHT: i32 = 3
const GFX_STATE_QUIT: i32 = 4
const GFX_STATE_HELD: i32 = 5
const GFX_STATE_TOUCHES: i32 = 38 // 6 + GFX_HELD_KEYS
const GFX_STATE_PADS: i32 = 98 // GFX_STATE_TOUCHES + 6 * GFX_TOUCHES
const GFX_STATE_BLURRED: i32 = 130 // GFX_STATE_PADS + 8 * GFX_PADS: 1 while focus is lost
const GFX_STATE_PHYSICAL: i32 = 131 // GFX_STATE_BLURRED + 1: a bit for each GFX_KEY_ position down
const GFX_STATE_LOCKED: i32 = 139 // GFX_STATE_PHYSICAL + GFX_KEY_COUNT / 32
const GFX_STATE_ORIENTATION: i32 = 140 // whether one arrived, the screen's rotation, then the three angles

/** What lasts from one step's input to the next, which `gfxReadInput` reads and writes back. */
export const GFX_INPUT_STATE = new Int32Array(145) // GFX_STATE_ORIENTATION + 5

// The pads' raw axes while a step's records apply, as the records gave them:
// eight words a pad, the axes from the third, as in GFX_INPUT_STATE.
const GFX_PAD_RAW = new Int32Array(32)

// The time the records `gfxPushInput` writes carry: `gfxPushWindowEvent`
// sets it to its event's for as long as it pushes, and it is 0 otherwise.
const GFX_EVENT_AT = new Int32Array(1)

/**
 * A moment on the app's clock as a record's time word.
 *
 * @param ms milliseconds since the app opened
 * @returns the moment in 1/`GFX_TIME_FIXED` milliseconds, held to 1 (0 is a
 * record with no time, and NaN is 1) to the largest `i32`, 74 hours
 */
export const gfxEventTime = (ms: f64): i32 => {
  const at = Math.round(ms * toF64(GFX_TIME_FIXED))
  if (!(at > 1.0)) {
    return 1
  }
  return at >= 2147483647.0 ? 2147483647 : toI32(at)
}

/**
 * One touch `GfxInput` follows. A finger that lands and lifts between two
 * steps has one step with `pressed` and `released` true and `down` false, so
 * a tap of any length is seen once. Its times are milliseconds on the clock
 * `GfxInput.at` reads, to an eighth of one.
 */
export class GfxTouch {
  /** The runner's id for it, stable from press to release. */
  id: i32
  /** Whether it is down. */
  down: boolean
  /** Whether it landed since the last step: true for one step. */
  pressed: boolean
  /** Whether it lifted since the last step: true for one step. */
  released: boolean
  /** Its pixel's x. */
  x: i32
  /** Its pixel's y. */
  y: i32
  /** When it landed. */
  downAt: f64
  /** When it last landed, moved or lifted. */
  changedAt: f64

  /** A touch slot that is not down. */
  constructor() {
    this.id = 0
    this.down = false
    this.pressed = false
    this.released = false
    this.downAt = 0.0
    this.changedAt = 0.0
    this.x = 0
    this.y = 0
  }
}

/** One gamepad's state. */
export class GfxPad {
  /** Whether it is connected. */
  connected: boolean
  /** Which buttons are down: bit `b` for `GFX_PAD_` button `b`. */
  buttons: i32
  /** Each axis, -1 to 1 (a trigger 0 to 1), by its `GFX_AXIS_` index. */
  axes: f64[]

  /** A pad that is not connected. */
  constructor() {
    this.connected = false
    this.buttons = 0
    this.axes = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
  }

  /**
   * Whether a button is down.
   *
   * @param button a `GFX_PAD_` button
   * @returns true while it is held; false for a button out of range
   */
  isDown(button: i32): boolean {
    if (button < 0 || button >= GFX_PAD_BUTTONS) {
      return false
    }
    return (this.buttons & (1 << button)) !== 0
  }

  /**
   * An axis's value.
   *
   * @param axis a `GFX_AXIS_` axis
   * @returns -1 to 1, a trigger 0 to 1; 0 for an axis out of range
   */
  axis(axis: i32): f64 {
    if (axis < 0 || axis >= toI32(this.axes.length)) {
      return 0.0
    }
    return this.axes[axis]
  }
}

/**
 * How a phone or tablet is held, as a page's `deviceorientation` event gives
 * it: raw angles in degrees, which a game turns by `screen` itself.
 */
export class GfxOrientation {
  /** The rotation around the axis out of the screen, 0 to 360. */
  alpha: f64
  /** The tilt front to back, -180 to 180. */
  beta: f64
  /** The tilt left to right, -90 to 90. */
  gamma: f64
  /** The screen's own rotation from the device's natural one: 0, 90, 180 or 270. */
  screen: i32
  /** Whether an orientation has arrived; the angles are 0 until one has. */
  known: boolean

  /** An orientation that has not arrived. */
  constructor() {
    this.known = false
    this.alpha = 0.0
    this.beta = 0.0
    this.gamma = 0.0
    this.screen = 0
  }
}

/** A mouse motion in the mouse's own pixels, which `gfxLateLook` answers. */
export class GfxLook {
  /** The motion to the right. */
  x: f64
  /** The motion toward the user (down). */
  y: f64

  /**
   * A motion.
   *
   * @param x the motion to the right
   * @param y the motion down
   */
  constructor(x: f64, y: f64) {
    this.x = x
    this.y = y
  }
}

/** Whether `bits` has `key`'s bit; false for a key out of range. */
const hasKey = (bits: Int32Array, key: i32): boolean => {
  const word: i32 = key >> 5
  return word >= 0 && word < toI32(bits.length) && (bits[word] & (toI32(1) << (key & 31))) !== 0
}

/** Sets or clears `key`'s bit in `bits`; a key out of range changes nothing. */
const setKeyDown = (bits: Int32Array, key: i32, down: boolean): void => {
  const word: i32 = key >> 5
  if (word >= 0 && word < toI32(bits.length)) {
    const bit: i32 = toI32(1) << (key & 31)
    bits[word] = down ? bits[word] | bit : bits[word] & ~bit
  }
}

/** What one step of a `nish/gfx` game reads from its player. */
export class GfxInput {
  /** The key and mouse events since the last step, and the keys held, as `nish/input`'s. */
  readonly step: StepInput
  /**
   * The moment this step stands for, in milliseconds since the app opened;
   * read outside a step, the frame's. An event a step reads can have
   * happened after it.
   */
  at: f64
  /**
   * The touches, `GFX_TOUCHES` slots. A slot is free once `down` and
   * `released` are both false; with none free a finger that lands is dropped.
   */
  readonly touches: GfxTouch[]
  /** The gamepads, `GFX_PADS` of them. */
  readonly pads: GfxPad[]
  /** The wheel's horizontal motion since the last step, in device pixels, positive to the right. */
  wheelX: f64
  /** The wheel's vertical motion since the last step, in device pixels, positive toward the user (scrolling down). */
  wheelY: f64
  /**
   * The locked mouse's motion to the right since the last step, in the
   * mouse's own pixels: not scaled by the display's density, so a
   * sensitivity turns a camera the same on every display.
   */
  lookX: f64
  /** The locked mouse's motion down since the last step, in the mouse's own pixels. */
  lookY: f64
  /** How the device is held, on a page that asked for its orientation. */
  readonly orientation: GfxOrientation
  /** The `GFX_KEY_` positions down, a bit each. */
  readonly keysDown: Int32Array
  /** The `GFX_KEY_` positions that went down since the last step, a bit each. */
  readonly keysPressed: Int32Array
  /** The pointer's last pixel. It does not move while the pointer is locked. */
  mouseX: i32
  /** The pointer's last pixel. */
  mouseY: i32
  /** The window's width in pixels, after the last resize; 0 until one. */
  width: i32
  /** The window's height in pixels, after the last resize; 0 until one. */
  height: i32
  /** The pixels of the window's left edge the screen's notch, corners or bars cover; 0 when nothing does. */
  safeLeft: i32
  /** The pixels of the window's top edge that are covered. */
  safeTop: i32
  /** The pixels of the window's right edge that are covered. */
  safeRight: i32
  /** The pixels of the window's bottom edge that are covered. */
  safeBottom: i32
  /** Whether the pointer is locked: true from the lock that `gfxLockPointer` asked for until it ends. */
  locked: boolean
  /** Whether the window was asked to close. */
  quit: boolean
  /** Whether the window has the keyboard's focus: false from a loss of focus, which releases what was held, until it comes back. */
  focused: boolean

  /** An input with nothing down. */
  constructor() {
    this.step = new StepInput(new KeyState())
    this.at = 0.0
    this.touches = []
    for (let i: i32 = 0; i < GFX_TOUCHES; i++) {
      this.touches.push(new GfxTouch())
    }
    this.pads = []
    for (let i: i32 = 0; i < GFX_PADS; i++) {
      this.pads.push(new GfxPad())
    }
    this.mouseX = 0
    this.mouseY = 0
    this.width = 0
    this.height = 0
    this.safeLeft = 0
    this.safeTop = 0
    this.safeRight = 0
    this.safeBottom = 0
    this.quit = false
    this.wheelX = 0.0
    this.wheelY = 0.0
    this.lookX = 0.0
    this.lookY = 0.0
    this.locked = false
    this.orientation = new GfxOrientation()
    this.keysDown = new Int32Array(8)
    this.keysPressed = new Int32Array(8)
    this.focused = true
  }

  /**
   * Whether a key is down.
   *
   * @param key the key's `KEY_` kind
   * @param code the code point for `KEY_CHAR`, ignored for the other kinds
   * @returns true from the key's press until its release or a loss of focus
   */
  isDown(key: i32, code: i32): boolean {
    return this.step.isDown(key, code)
  }

  /**
   * Whether the key at a place on the keyboard is down, whatever character
   * the player's layout types with it: `GFX_KEY_W` is the key above
   * `GFX_KEY_S` on an AZERTY keyboard too.
   *
   * @param key a `GFX_KEY_` position
   * @returns true from the key's press until its release or a loss of
   * focus; false for a position out of range
   */
  isKeyDown(key: i32): boolean {
    return hasKey(this.keysDown, key)
  }

  /**
   * Whether the key at a place on the keyboard went down since the last
   * step, which a tap shorter than a step still did.
   *
   * @param key a `GFX_KEY_` position
   * @returns true in the one step after the press
   */
  wasKeyPressed(key: i32): boolean {
    return hasKey(this.keysPressed, key)
  }

  /**
   * A gamepad, by index: the form a program held to no panic reads.
   *
   * @param index 0 to `GFX_PADS - 1`
   * @returns the pad, or null for an index out of range
   */
  pad(index: i32): GfxPad | null {
    if (index < 0 || index >= toI32(this.pads.length)) {
      return null
    }
    return this.pads[index]
  }

  /**
   * A touch slot, by index: the form a program held to no panic reads.
   *
   * @param index 0 to `GFX_TOUCHES - 1`
   * @returns the slot, down or free, or null for an index out of range
   */
  touch(index: i32): GfxTouch | null {
    if (index < 0 || index >= toI32(this.touches.length)) {
      return null
    }
    return this.touches[index]
  }

  /**
   * How many touches are down.
   *
   * @returns 0 to `GFX_TOUCHES`
   */
  touchCount(): i32 {
    let n: i32 = 0
    for (let i: i32 = 0; i < toI32(this.touches.length); i++) {
      if (this.touches[i].down) {
        n++
      }
    }
    return n
  }
}

/**
 * Pushes one record onto `GFX_INPUT`, whole or not at all.
 *
 * @param type the record's type
 * @param what its second word
 * @param code its third word
 * @param modifiers its `MOD_` bits
 * @param action its `ACTION_`
 * @param x its sixth word
 * @param y its seventh word
 * @returns false when the ring had no room, which drops the record
 */
export const gfxPushInput = (
  type: i32,
  what: i32,
  code: i32,
  modifiers: i32,
  action: i32,
  x: i32,
  y: i32
): boolean => {
  if (ringFree(GFX_INPUT) < GFX_EVENT_WORDS) {
    return false
  }
  ringPush(GFX_INPUT, type)
  ringPush(GFX_INPUT, what)
  ringPush(GFX_INPUT, code)
  ringPush(GFX_INPUT, modifiers)
  ringPush(GFX_INPUT, action)
  ringPush(GFX_INPUT, x)
  ringPush(GFX_INPUT, y)
  ringPush(GFX_INPUT, GFX_EVENT_AT[0])
  return true
}

// The releases a full ring refused (key, mouse button, touch, pad button and
// pad disconnect) and the pad connects it refused, which gfxReadInput pushes
// again once it has emptied the ring, so each is late rather than lost: word
// 0 is the count, then GFX_EVENT_WORDS words a record. A second record of
// the same key, button, finger or pad replaces the first, so a pad unplugged
// and plugged in again reads connected; past GFX_UNRELEASED_MAX distinct
// ones the record is dropped.
const GFX_UNRELEASED_MAX: i32 = 64
const GFX_UNRELEASED = new Int32Array(513) // 1 + GFX_EVENT_WORDS * GFX_UNRELEASED_MAX

/** Keeps a record the ring refused for `gfxReadInput` to push again; false when 64 are kept. */
const gfxHoldRecord = (
  type: i32,
  what: i32,
  code: i32,
  modifiers: i32,
  action: i32,
  x: i32,
  y: i32
): boolean => {
  let n: i32 = GFX_UNRELEASED[0]
  if (n < 0 || n > GFX_UNRELEASED_MAX) {
    n = 0
  }
  let at: i32 = -1
  for (let i: i32 = 0; i < n && i < GFX_UNRELEASED_MAX; i++) {
    const base: i32 = 8 * i + 1
    if (
      GFX_UNRELEASED[base] === type &&
      GFX_UNRELEASED[base + 1] === what &&
      GFX_UNRELEASED[base + 2] === code
    ) {
      at = i
    }
  }
  if (at < 0) {
    if (n >= GFX_UNRELEASED_MAX) {
      return false
    }
    at = n
    GFX_UNRELEASED[0] = n + 1
  }
  if (at < 0 || at >= GFX_UNRELEASED_MAX) {
    return false
  }
  const base: i32 = 8 * at + 1
  GFX_UNRELEASED[base] = type
  GFX_UNRELEASED[base + 1] = what
  GFX_UNRELEASED[base + 2] = code
  GFX_UNRELEASED[base + 3] = modifiers
  GFX_UNRELEASED[base + 4] = action
  GFX_UNRELEASED[base + 5] = x
  GFX_UNRELEASED[base + 6] = y
  GFX_UNRELEASED[base + 7] = GFX_EVENT_AT[0]
  return true
}

/** Pushes the records `gfxHoldRecord` kept, in order, keeping any the ring still refuses. */
const gfxPushHeldReleases = (): void => {
  let n: i32 = GFX_UNRELEASED[0]
  if (n < 0 || n > GFX_UNRELEASED_MAX) {
    n = 0
  }
  let kept: i32 = 0
  for (let i: i32 = 0; i < n && i < GFX_UNRELEASED_MAX; i++) {
    const base: i32 = 8 * i + 1
    const type = GFX_UNRELEASED[base]
    const what = GFX_UNRELEASED[base + 1]
    const code = GFX_UNRELEASED[base + 2]
    const modifiers = GFX_UNRELEASED[base + 3]
    const action = GFX_UNRELEASED[base + 4]
    const x = GFX_UNRELEASED[base + 5]
    const y = GFX_UNRELEASED[base + 6]
    GFX_EVENT_AT[0] = GFX_UNRELEASED[base + 7]
    if (!gfxPushInput(type, what, code, modifiers, action, x, y) && kept < GFX_UNRELEASED_MAX) {
      const to: i32 = 8 * kept + 1
      GFX_UNRELEASED[to] = type
      GFX_UNRELEASED[to + 1] = what
      GFX_UNRELEASED[to + 2] = code
      GFX_UNRELEASED[to + 3] = modifiers
      GFX_UNRELEASED[to + 4] = action
      GFX_UNRELEASED[to + 5] = x
      GFX_UNRELEASED[to + 6] = y
      GFX_UNRELEASED[to + 7] = GFX_EVENT_AT[0]
      kept++
    }
  }
  GFX_EVENT_AT[0] = 0
  GFX_UNRELEASED[0] = kept
}

/** Pushes a release, keeping it for the next read when the ring is full; false only when that fails too. */
const gfxPushRelease = (type: i32, what: i32, code: i32, modifiers: i32, x: i32, y: i32): boolean =>
  gfxPushInput(type, what, code, modifiers, ACTION_RELEASE, x, y) ||
  gfxHoldRecord(type, what, code, modifiers, ACTION_RELEASE, x, y)

/**
 * Whether the program wants the pointer locked: 1 from
 * `gfxLockPointer(true)` until `gfxLockPointer(false)`. The page reads it
 * from memory, and `runApp` natively.
 */
export const GFX_POINTER_LOCK = new Int32Array(1)

/**
 * How many pixels of the window's left, top, right and bottom edge the screen
 * covers. The page writes it at the start and as the canvas or the screen
 * turns, and `runApp` natively once a turn.
 */
export const GFX_SAFE_EDGES = new Int32Array(4)

// The native window's lock: whether the player's last click asked for it,
// whether SDL gave it, whether Escape or a lost focus ended the click whose
// release is still to come, and the x and y the mouse last had while free.
const GFX_NATIVE_LOCK = new Int32Array(5)

// The native motion not yet in the ring, x and y as a motion record's words.
const GFX_NATIVE_MOTION = new Int32Array(2)

/** The most a native motion sums to before it is a record: past it, it stays there and does not wrap. */
const GFX_MOTION_MAX: f64 = 1073741824.0

/**
 * Asks for the pointer to be locked to the window, or gives it back. A
 * locked pointer is hidden and does not move: the mouse gives its motion
 * instead, as `GfxInput.lookX` and `lookY`. A browser locks the pointer only
 * from the player's own click, so on both halves the lock is taken by the
 * next press or release of a mouse button in the window after the ask, and
 * `GfxInput.locked` reads true once it holds. Escape ends it, and so does a
 * loss of focus; the next click takes it again while the ask stands. Natively
 * the end of `runApp` drops the ask, so a program that runs again asks again.
 *
 * @param on true to lock at the next click, false to release the pointer now
 */
export const gfxLockPointer = (on: boolean): void => {
  GFX_POINTER_LOCK[0] = on ? 1 : 0
}

/**
 * The locked mouse's motion that has arrived since the last step read its
 * input, for `App.scene` to turn the camera with on every frame, whether or
 * not a step ran in it. It takes nothing: the next step counts the same
 * motion once, in `lookX` and `lookY`, so a scene adds it to the camera it
 * draws and never to the state a step keeps.
 *
 * @returns the motion in the mouse's own pixels, 0 and 0 when none waits
 */
export const gfxLateLook = (): GfxLook => {
  let x = toF64(GFX_NATIVE_MOTION[0])
  let y = toF64(GFX_NATIVE_MOTION[1])
  const waiting: i32 = ringSize(GFX_INPUT)
  // The head's slot, as `nish/host/ring` reads a count. A record never wraps:
  // the slots are a whole number of records.
  const count: i32 = GFX_INPUT[0] % 2048 // GFX_EVENT_WORDS * GFX_INPUT_EVENTS
  let slot: i32 = count < 0 ? count + 2048 : count
  for (let i: i32 = 0; i < 2041 && i + 7 < waiting; i += 8) {
    if (slot < 0 || slot > 2040) {
      slot = 0
    }
    if (GFX_INPUT[2 + slot] === GFX_EVENT_MOTION) {
      x += toF64(GFX_INPUT[7 + slot])
      y += toF64(GFX_INPUT[8 + slot])
    }
    slot += 8
  }
  return new GfxLook(x / toF64(GFX_MOTION_FIXED), y / toF64(GFX_MOTION_FIXED))
}

/** Adds a native motion to the one not yet in the ring. */
const holdMotion = (dx: i32, dy: i32): void => {
  const x = toF64(GFX_NATIVE_MOTION[0]) + toF64(dx)
  const y = toF64(GFX_NATIVE_MOTION[1]) + toF64(dy)
  GFX_NATIVE_MOTION[0] = toI32(Math.min(Math.max(x, -GFX_MOTION_MAX), GFX_MOTION_MAX))
  GFX_NATIVE_MOTION[1] = toI32(Math.min(Math.max(y, -GFX_MOTION_MAX), GFX_MOTION_MAX))
}

/**
 * Pushes the native motion since the last call as one record, which `runApp`
 * does once it has taken the window's events: a mouse that reports thousands
 * of times a second fills one record a frame and leaves the ring to the keys.
 * A full ring keeps it, and the next step still counts it.
 */
export const gfxPushMotion = (): void => {
  if (
    (GFX_NATIVE_MOTION[0] !== 0 || GFX_NATIVE_MOTION[1] !== 0) &&
    gfxPushInput(GFX_EVENT_MOTION, 0, 0, 0, 0, GFX_NATIVE_MOTION[0], GFX_NATIVE_MOTION[1])
  ) {
    GFX_NATIVE_MOTION[0] = 0
    GFX_NATIVE_MOTION[1] = 0
  }
}

/**
 * What the native window's lock has to become: `runApp` asks after each
 * drain and gives SDL's answer to `gfxPointerLocked`.
 *
 * @returns 1 to lock the pointer, 0 to release it, -1 to leave it
 */
export const gfxPointerLockChange = (): i32 => {
  if (GFX_POINTER_LOCK[0] === 0) {
    GFX_NATIVE_LOCK[0] = 0
  }
  return GFX_NATIVE_LOCK[0] === GFX_NATIVE_LOCK[1] ? -1 : GFX_NATIVE_LOCK[0]
}

/**
 * Notes what the native window's lock became, and records a change of it for
 * the program. A lock SDL refused waits for the next click.
 *
 * @param locked whether the window has the pointer now
 */
export const gfxPointerLocked = (locked: boolean): void => {
  const now: i32 = locked ? 1 : 0
  const changed = GFX_NATIVE_LOCK[1] !== now
  GFX_NATIVE_LOCK[0] = now
  GFX_NATIVE_LOCK[1] = now
  if (changed && !gfxPushInput(GFX_EVENT_LOCK, 0, 0, 0, 0, now, 0)) {
    gfxHoldRecord(GFX_EVENT_LOCK, 0, 0, 0, 0, now, 0)
  }
}

/**
 * Applies a touch record to `input`'s slots. A finger that lifted in this
 * step keeps its slot until the next, so one that lands after it, with the
 * same id too, takes another.
 */
const gfxTouch = (input: GfxInput, id: i32, action: i32, x: i32, y: i32, time: i32): void => {
  const at = toF64(time > 0 ? time : gfxEventTime(input.at)) / toF64(GFX_TIME_FIXED)
  let free: i32 = -1
  for (let i: i32 = 0; i < toI32(input.touches.length); i++) {
    const t = input.touches[i]
    if (t.down && t.id === id) {
      if (action === ACTION_RELEASE) {
        t.down = false
        t.released = true
      }
      t.x = x
      t.y = y
      t.changedAt = at
      return
    }
    if (!t.down && !t.released && free < 0) {
      free = i
    }
  }
  if (action === ACTION_PRESS && free >= 0 && free < toI32(input.touches.length)) {
    const t = input.touches[free]
    t.id = id
    t.down = true
    t.pressed = true
    t.x = x
    t.y = y
    t.downAt = at
    t.changedAt = at
  }
}

/** An orientation record's angle in degrees. */
const angleOf = (raw: i32): f64 => toF64(raw) / toF64(GFX_ANGLE_FIXED)

/** Fills `input.orientation` from the raw angles `GFX_INPUT_STATE` keeps. */
const loadOrientation = (input: GfxInput): void => {
  input.orientation.known = GFX_INPUT_STATE[GFX_STATE_ORIENTATION] !== 0
  input.orientation.screen = GFX_INPUT_STATE[GFX_STATE_ORIENTATION + 1]
  input.orientation.alpha = angleOf(GFX_INPUT_STATE[GFX_STATE_ORIENTATION + 2])
  input.orientation.beta = angleOf(GFX_INPUT_STATE[GFX_STATE_ORIENTATION + 3])
  input.orientation.gamma = angleOf(GFX_INPUT_STATE[GFX_STATE_ORIENTATION + 4])
}

/** Applies an orientation record to `input`, and keeps its raw angles for the steps after. */
const keepOrientation = (input: GfxInput, screen: i32, alpha: i32, beta: i32, gamma: i32): void => {
  GFX_INPUT_STATE[GFX_STATE_ORIENTATION] = 1
  GFX_INPUT_STATE[GFX_STATE_ORIENTATION + 1] = screen
  GFX_INPUT_STATE[GFX_STATE_ORIENTATION + 2] = alpha
  GFX_INPUT_STATE[GFX_STATE_ORIENTATION + 3] = beta
  GFX_INPUT_STATE[GFX_STATE_ORIENTATION + 4] = gamma
  loadOrientation(input)
}

/** Adds a motion in 1/256 pixel to the step's look. */
const addLook = (input: GfxInput, dx: i32, dy: i32): void => {
  input.lookX += toF64(dx) / toF64(GFX_MOTION_FIXED)
  input.lookY += toF64(dy) / toF64(GFX_MOTION_FIXED)
}

/** An axis's raw value as -1 to 1. */
const gfxAxisOf = (raw: i32): f64 => {
  const v = toF64(raw) / 32767.0
  if (v < -1.0) {
    return -1.0
  }
  return Math.min(v, 1.0)
}

/** Applies a gamepad record to `input`'s pads; one naming a pad out of range is dropped. */
const gfxPad = (input: GfxInput, type: i32, pad: i32, code: i32, action: i32, x: i32): void => {
  if (pad < 0 || pad >= GFX_PADS || pad >= toI32(input.pads.length)) {
    return
  }
  const base: i32 = 8 * pad + 2
  const p = input.pads[pad]
  if (type === GFX_EVENT_PAD_CONNECTED) {
    p.connected = action === ACTION_PRESS
    p.buttons = 0
    for (let i: i32 = 0; i < toI32(p.axes.length); i++) {
      p.axes[i] = 0.0
    }
    for (let a: i32 = 0; a < 6; a++) {
      GFX_PAD_RAW[base + a] = 0
    }
    return
  }
  if (type === GFX_EVENT_PAD) {
    if (code < 0 || code >= GFX_PAD_BUTTONS) {
      return
    }
    p.buttons = action === ACTION_RELEASE ? p.buttons & ~(1 << code) : p.buttons | (1 << code)
    return
  }
  if (code >= 0 && code < GFX_PAD_AXES && code < toI32(p.axes.length)) {
    p.axes[code] = gfxAxisOf(x)
    GFX_PAD_RAW[base + code] = x
  }
}

/** Loads `GFX_INPUT_STATE` into a fresh `GfxInput`, and the pads' raw axes into `GFX_PAD_RAW`. */
const gfxLoadInput = (): GfxInput => {
  const input = new GfxInput()
  input.at = GFX_APP[GFX_APP_STEP_AT]
  input.mouseX = GFX_INPUT_STATE[GFX_STATE_MOUSE_X]
  input.mouseY = GFX_INPUT_STATE[GFX_STATE_MOUSE_Y]
  input.width = GFX_INPUT_STATE[GFX_STATE_WIDTH]
  input.height = GFX_INPUT_STATE[GFX_STATE_HEIGHT]
  input.safeLeft = GFX_SAFE_EDGES[0]
  input.safeTop = GFX_SAFE_EDGES[1]
  input.safeRight = GFX_SAFE_EDGES[2]
  input.safeBottom = GFX_SAFE_EDGES[3]
  input.quit = GFX_INPUT_STATE[GFX_STATE_QUIT] !== 0
  input.focused = GFX_INPUT_STATE[GFX_STATE_BLURRED] === 0
  const keys = input.step.keys
  keys.releasesAreSynthetic = false
  keys.quitOnCtrlC = false
  // The keys down come back as presses, which put them in the fresh key state.
  const held: i32 = GFX_INPUT_STATE[GFX_STATE_HELD]
  const presses: TermEvent[] = []
  for (let i: i32 = 0; i < held && i < GFX_HELD_KEYS; i++) {
    const id = GFX_INPUT_STATE[GFX_STATE_HELD + 1 + i]
    const e = new TermEvent(EVENT_KEY)
    e.key = id >> 21
    e.code = id & 2097151
    e.action = ACTION_PRESS
    presses.push(e)
  }
  keys.apply(presses, toF64(0))
  for (let i: i32 = 0; i < GFX_TOUCHES && i < toI32(input.touches.length); i++) {
    const t = input.touches[i]
    const at: i32 = GFX_STATE_TOUCHES + 6 * i
    t.down = GFX_INPUT_STATE[at] !== 0
    t.id = GFX_INPUT_STATE[at + 1]
    t.x = GFX_INPUT_STATE[at + 2]
    t.y = GFX_INPUT_STATE[at + 3]
    t.downAt = toF64(GFX_INPUT_STATE[at + 4]) / toF64(GFX_TIME_FIXED)
    t.changedAt = toF64(GFX_INPUT_STATE[at + 5]) / toF64(GFX_TIME_FIXED)
  }
  for (let i: i32 = 0; i < 32; i++) {
    GFX_PAD_RAW[i] = GFX_INPUT_STATE[GFX_STATE_PADS + i]
  }
  for (let i: i32 = 0; i < GFX_PADS && i < toI32(input.pads.length); i++) {
    const p = input.pads[i]
    const at: i32 = GFX_STATE_PADS + 8 * i
    p.connected = GFX_INPUT_STATE[at] !== 0
    p.buttons = GFX_INPUT_STATE[at + 1]
    for (let a: i32 = 0; a < GFX_PAD_AXES && a < toI32(p.axes.length); a++) {
      p.axes[a] = gfxAxisOf(GFX_INPUT_STATE[at + 2 + a])
    }
  }
  for (let i: i32 = 0; i < 8 && i < toI32(input.keysDown.length); i++) {
    input.keysDown[i] = GFX_INPUT_STATE[GFX_STATE_PHYSICAL + i]
  }
  input.locked = GFX_INPUT_STATE[GFX_STATE_LOCKED] !== 0
  loadOrientation(input)
  return input
}

/** Writes what lasts of `input` back to `GFX_INPUT_STATE`, the pads' raw axes from `GFX_PAD_RAW`. */
const gfxSaveInput = (input: GfxInput): void => {
  GFX_INPUT_STATE[GFX_STATE_MOUSE_X] = input.mouseX
  GFX_INPUT_STATE[GFX_STATE_MOUSE_Y] = input.mouseY
  GFX_INPUT_STATE[GFX_STATE_WIDTH] = input.width
  GFX_INPUT_STATE[GFX_STATE_HEIGHT] = input.height
  GFX_INPUT_STATE[GFX_STATE_QUIT] = input.quit ? 1 : 0
  GFX_INPUT_STATE[GFX_STATE_BLURRED] = input.focused ? 0 : 1
  const down = input.step.keys.downKeys
  let n: i32 = 0
  for (let i: i32 = 0; i < toI32(down.length) && i < GFX_HELD_KEYS; i++) {
    GFX_INPUT_STATE[GFX_STATE_HELD + 1 + i] = down[i]
    n = i + 1
  }
  GFX_INPUT_STATE[GFX_STATE_HELD] = n
  for (let i: i32 = 0; i < GFX_TOUCHES && i < toI32(input.touches.length); i++) {
    const t = input.touches[i]
    const at: i32 = GFX_STATE_TOUCHES + 6 * i
    GFX_INPUT_STATE[at] = t.down ? 1 : 0
    GFX_INPUT_STATE[at + 1] = t.id
    GFX_INPUT_STATE[at + 2] = t.x
    GFX_INPUT_STATE[at + 3] = t.y
    GFX_INPUT_STATE[at + 4] = t.downAt > 0.0 ? gfxEventTime(t.downAt) : 0
    GFX_INPUT_STATE[at + 5] = t.changedAt > 0.0 ? gfxEventTime(t.changedAt) : 0
  }
  for (let i: i32 = 0; i < GFX_PADS && i < toI32(input.pads.length); i++) {
    const p = input.pads[i]
    const at: i32 = GFX_STATE_PADS + 8 * i
    GFX_INPUT_STATE[at] = p.connected ? 1 : 0
    GFX_INPUT_STATE[at + 1] = p.buttons
  }
  for (let i: i32 = 0; i < GFX_PADS; i++) {
    for (let a: i32 = 2; a < 8; a++) {
      const k: i32 = 8 * i + a
      GFX_INPUT_STATE[GFX_STATE_PADS + k] = GFX_PAD_RAW[k]
    }
  }
  for (let i: i32 = 0; i < 8 && i < toI32(input.keysDown.length); i++) {
    GFX_INPUT_STATE[GFX_STATE_PHYSICAL + i] = input.keysDown[i]
  }
  GFX_INPUT_STATE[GFX_STATE_LOCKED] = input.locked ? 1 : 0
}

/**
 * Reads this step's input: drains `GFX_INPUT` and answers what it leaves.
 * Key, mouse and focus records become `step.events`; the rest move the
 * touches, pads, size and quit request. The runner sends real key releases,
 * so a key is down from its press until its release or a loss of focus, and
 * Ctrl-C is an ordinary key. Call it once a step: a second call finds the
 * ring empty and answers no events.
 *
 * @returns the step's input, a snapshot of what lasts between steps
 */
export const gfxReadInput = (): GfxInput => {
  const input = gfxLoadInput()
  const read: TermEvent[] = []
  while (ringSize(GFX_INPUT) >= GFX_EVENT_WORDS) {
    const type: i32 = ringShift(GFX_INPUT)
    const what: i32 = ringShift(GFX_INPUT)
    const code: i32 = ringShift(GFX_INPUT)
    const modifiers: i32 = ringShift(GFX_INPUT)
    const action: i32 = ringShift(GFX_INPUT)
    const x: i32 = ringShift(GFX_INPUT)
    const y: i32 = ringShift(GFX_INPUT)
    const time: i32 = ringShift(GFX_INPUT)
    if (type === EVENT_KEY) {
      const e = new TermEvent(type)
      e.key = what
      e.code = code
      e.modifiers = modifiers
      e.action = action
      read.push(e)
    } else if (type === EVENT_MOUSE) {
      const e = new TermEvent(type)
      e.button = what
      e.modifiers = modifiers
      e.action = action
      e.x = x
      e.y = y
      e.px = x
      e.py = y
      input.mouseX = x
      input.mouseY = y
      read.push(e)
    } else if (type === EVENT_FOCUS) {
      const e = new TermEvent(type)
      e.gained = what !== 0
      input.focused = e.gained
      if (!e.gained) {
        input.keysDown.fill(0)
      }
      read.push(e)
    } else if (type === GFX_EVENT_WHEEL) {
      input.wheelX += toF64(x) / toF64(GFX_WHEEL_FIXED)
      input.wheelY += toF64(y) / toF64(GFX_WHEEL_FIXED)
    } else if (type === EVENT_RESIZE) {
      input.width = x
      input.height = y
    } else if (type === EVENT_QUIT) {
      input.quit = true
    } else if (type === GFX_EVENT_TOUCH) {
      gfxTouch(input, what, action, x, y, time)
    } else if (type === GFX_EVENT_PAD || type === GFX_EVENT_PAD_AXIS || type === GFX_EVENT_PAD_CONNECTED) {
      gfxPad(input, type, what, code, action, x)
    } else if (type === GFX_EVENT_MOTION) {
      addLook(input, x, y)
    } else if (type === GFX_EVENT_PHYSICAL_KEY) {
      setKeyDown(input.keysDown, what, action !== ACTION_RELEASE)
      if (action !== ACTION_RELEASE) {
        setKeyDown(input.keysPressed, what, true)
      }
    } else if (type === GFX_EVENT_LOCK) {
      input.locked = x !== 0
    } else if (type === GFX_EVENT_ORIENTATION) {
      keepOrientation(input, what, code, x, y)
    } else if (type === GFX_EVENT_TEXT) {
      read.push(new TermEvent(type))
    }
  }
  // The native motion a full ring refused belongs to this step too.
  addLook(input, GFX_NATIVE_MOTION[0], GFX_NATIVE_MOTION[1])
  GFX_NATIVE_MOTION[0] = 0
  GFX_NATIVE_MOTION[1] = 0
  if (ringSize(GFX_INPUT) > 0) {
    ringClear(GFX_INPUT)
  }
  gfxPushHeldReleases()
  input.step.events = input.step.keys.apply(read, toF64(0))
  gfxSaveInput(input)
  return input
}

/**
 * The words of a window event `gfxPushWindowEvent` reads: as
 * `nishgfx_event_read` writes them, but with the last, the event's age,
 * turned into its time.
 */
export const GFX_WINDOW_EVENT_WORDS: i32 = 11

/** What `gfxPushWindowEvent` answers for an event it pushed. */
export const GFX_WINDOW_PUSHED: i32 = 1
/** What `gfxPushWindowEvent` answers for a close request, which it records whatever room the ring has. */
export const GFX_WINDOW_QUIT: i32 = 2
/** What `gfxPushWindowEvent` answers for a resize, which it records whatever room the ring has. */
export const GFX_WINDOW_RESIZED: i32 = 3

// SDL's keycodes for the keys `nish/term` names: a printable key is its
// lower-case code point, the others its scancode with this bit set.
const SDLK_SCANCODE: i32 = 0x40000000

/**
 * The `nish/term` kind of an SDL keycode: `KEY_CHAR` for a printable one,
 * whose code point `gfxSdlChar` gives.
 */
const gfxSdlKey = (key: i32): i32 => {
  if (key === 13) {
    return KEY_ENTER
  }
  if (key === 27) {
    return KEY_ESCAPE
  }
  if (key === 8) {
    return KEY_BACKSPACE
  }
  if (key === 9) {
    return KEY_TAB
  }
  if (key === 32) {
    return KEY_SPACE
  }
  if (key === 127) {
    return KEY_DELETE
  }
  if (key > 32 && key < 127) {
    return KEY_CHAR
  }
  if (key < SDLK_SCANCODE) {
    return KEY_UNKNOWN
  }
  const scan: i32 = key - SDLK_SCANCODE
  if (scan >= 0x3a && scan <= 0x45) {
    const f: i32 = scan - 0x3a
    return KEY_F1 + f
  }
  if (scan === 0x49) {
    return KEY_INSERT
  }
  if (scan === 0x4a) {
    return KEY_HOME
  }
  if (scan === 0x4b) {
    return KEY_PAGE_UP
  }
  if (scan === 0x4d) {
    return KEY_END
  }
  if (scan === 0x4e) {
    return KEY_PAGE_DOWN
  }
  if (scan === 0x4f) {
    return KEY_RIGHT
  }
  if (scan === 0x50) {
    return KEY_LEFT
  }
  if (scan === 0x51) {
    return KEY_DOWN
  }
  if (scan === 0x52) {
    return KEY_UP
  }
  if (scan === 0xe0 || scan === 0xe4) {
    return KEY_CONTROL
  }
  return KEY_UNKNOWN
}

/** The `MOD_` bits of SDL_Keymod bits: shift, control, alt and GUI. */
const gfxSdlMods = (mods: i32): i32 => {
  let out: i32 = 0
  if ((mods & 0x0003) !== 0) {
    out = out | MOD_SHIFT
  }
  if ((mods & 0x00c0) !== 0) {
    out = out | MOD_CTRL
  }
  if ((mods & 0x0300) !== 0) {
    out = out | MOD_ALT
  }
  if ((mods & 0x0c00) !== 0) {
    out = out | MOD_SUPER
  }
  return out
}

/** The code point of a printable SDL keycode, upper case for a letter with shift held. */
const gfxSdlChar = (key: i32, mods: i32): i32 => {
  if (key >= 97 && key <= 122 && (mods & MOD_SHIFT) !== 0) {
    return key - 32
  }
  return key
}

/** The wheel button a delta of `dx`, `dy` turns, or `MOUSE_NONE` for none. */
const gfxWheel = (dx: i32, dy: i32): i32 => {
  if (dy > 0) {
    return MOUSE_WHEEL_UP
  }
  if (dy < 0) {
    return MOUSE_WHEEL_DOWN
  }
  if (dx > 0) {
    return MOUSE_WHEEL_RIGHT
  }
  if (dx < 0) {
    return MOUSE_WHEEL_LEFT
  }
  return MOUSE_NONE
}

/** The window event kind `nishgfx_event_read` gives when the window lost the keyboard's focus. */
export const GFX_WINDOW_FOCUS_LOST: i32 = 17
/** The window event kind `nishgfx_event_read` gives when the window gained the keyboard's focus. */
export const GFX_WINDOW_FOCUS_GAINED: i32 = 18

/**
 * A wheel delta in device pixels as a wheel record's word: in
 * 1/`GFX_WHEEL_FIXED` parts, clamped to `GFX_WHEEL_MAX_PX` either way.
 *
 * @param px the delta in device pixels
 * @returns the word, or 0 for a delta that is not finite
 */
export const gfxWheelFixed = (px: f64): i32 => {
  if (px - px !== 0.0) {
    return 0
  }
  const max = toF64(GFX_WHEEL_MAX_PX)
  const v = Math.min(Math.max(px, -max), max)
  return toI32(Math.round(v * toF64(GFX_WHEEL_FIXED)))
}

// What a native window holds down, so a loss of focus can release it, as a
// page's blur does: GFX_NATIVE_MOUSE's slots are mouse buttons and
// GFX_NATIVE_TOUCH's fingers, 16 of each as [down, what, x, y].
const GFX_NATIVE_MOUSE = new Int32Array(64)
const GFX_NATIVE_TOUCH = new Int32Array(64)

/** Notes `what` down at `x`, `y` in `slots`; one past the 16 distinct ones `slots` holds is not noted. */
const gfxNativeHold = (slots: Int32Array, what: i32, x: i32, y: i32): void => {
  let at: i32 = -1
  for (let base: i32 = 0; base < toI32(slots.length) - 3; base += 4) {
    if (slots[base] !== 0 && slots[base + 1] === what) {
      at = base
      break
    }
    if (slots[base] === 0 && at < 0) {
      at = base
    }
  }
  if (at < 0 || at >= toI32(slots.length) - 3) {
    return
  }
  slots[at] = 1
  slots[at + 1] = what
  slots[at + 2] = x
  slots[at + 3] = y
}

/** Notes `what` up in `slots`. */
const gfxNativeDrop = (slots: Int32Array, what: i32): void => {
  for (let base: i32 = 0; base < toI32(slots.length) - 3; base += 4) {
    if (slots[base] !== 0 && slots[base + 1] === what) {
      slots[base] = 0
    }
  }
}

/** Pushes a `type` release for everything `slots` holds down and notes it up; true when it pushed or kept one. */
const gfxNativeRelease = (slots: Int32Array, type: i32): boolean => {
  let pushed = false
  for (let base: i32 = 0; base < toI32(slots.length) - 3; base += 4) {
    if (slots[base] !== 0) {
      slots[base] = 0
      pushed = gfxPushRelease(type, slots[base + 1], 0, 0, slots[base + 2], slots[base + 3]) || pushed
    }
  }
  return pushed
}

/** Pushes a release for every mouse button and finger a native window holds; true when it pushed or kept one. */
const gfxNativeReleaseAll = (): boolean => {
  const mouse = gfxNativeRelease(GFX_NATIVE_MOUSE, EVENT_MOUSE)
  return gfxNativeRelease(GFX_NATIVE_TOUCH, GFX_EVENT_TOUCH) || mouse
}

/** Pushes a focus record, keeping it for the next read when the ring is full, so a lost focus still releases the keys. */
const gfxPushFocus = (gained: i32): boolean =>
  gfxPushInput(EVENT_FOCUS, gained, 0, 0, 0, 0, 0) || gfxHoldRecord(EVENT_FOCUS, gained, 0, 0, 0, 0, 0)

/** Pushes `event`'s records, which carry the time `gfxPushWindowEvent` set. */
const pushWindowRecords = (event: i32[]): i32 => {
  if (toI32(event.length) < GFX_WINDOW_EVENT_WORDS) {
    return 0
  }
  const kind: i32 = event[0]
  const key: i32 = event[1]
  const button: i32 = event[2]
  const mods: i32 = gfxSdlMods(event[3])
  const x: i32 = event[4]
  const y: i32 = event[5]
  // SDL moves a locked mouse's position and a page does not, so a record made
  // under the lock has the place the mouse was locked at.
  if (kind >= 4 && kind <= 7 && GFX_NATIVE_LOCK[1] === 0) {
    GFX_NATIVE_LOCK[3] = x
    GFX_NATIVE_LOCK[4] = y
  }
  const mouseX: i32 = GFX_NATIVE_LOCK[3]
  const mouseY: i32 = GFX_NATIVE_LOCK[4]
  let pushed = false
  // A click takes the lock at its press or its release, as a page's does.
  // SDL's click for a finger has 1 in dx and takes none, and
  // gfxPointerLockChange drops the click of a program that did not ask. The
  // release of a click that Escape ended is not a new one, and asks for nothing.
  if ((kind === 5 || kind === 6) && event[6] === 0) {
    if (kind === 5) {
      GFX_NATIVE_LOCK[2] = 0
    }
    if (GFX_NATIVE_LOCK[2] === 0) {
      GFX_NATIVE_LOCK[0] = 1
    }
  }
  if (kind === 1) {
    // The quit request and the size go to the state, not the ring, so a
    // full ring cannot lose them.
    GFX_INPUT_STATE[GFX_STATE_QUIT] = 1
    return GFX_WINDOW_QUIT
  }
  if (kind === 2) {
    const what = gfxSdlKey(key)
    const code: i32 = what === KEY_CHAR ? gfxSdlChar(key, mods) : 0
    pushed = gfxPushInput(EVENT_KEY, what, code, mods, button !== 0 ? ACTION_REPEAT : ACTION_PRESS, 0, 0)
    if (button === 0) {
      pushed = gfxPushInput(GFX_EVENT_PHYSICAL_KEY, event[6], 0, mods, ACTION_PRESS, 0, 0) || pushed
    }
    if (what === KEY_ESCAPE) {
      GFX_NATIVE_LOCK[0] = 0
      GFX_NATIVE_LOCK[2] = 1
    }
  } else if (kind === 3) {
    const what = gfxSdlKey(key)
    const code: i32 = what === KEY_CHAR ? gfxSdlChar(key, mods) : 0
    pushed = gfxPushRelease(EVENT_KEY, what, code, mods, 0, 0)
    pushed = gfxPushRelease(GFX_EVENT_PHYSICAL_KEY, event[6], 0, mods, 0, 0) || pushed
  } else if (kind === 4 && GFX_NATIVE_LOCK[1] !== 0) {
    holdMotion(event[6], event[7])
    pushed = true
  } else if (kind === 4) {
    pushed = gfxPushInput(EVENT_MOUSE, MOUSE_NONE, 0, 0, ACTION_MOVE, mouseX, mouseY)
  } else if (kind === 5) {
    gfxNativeHold(GFX_NATIVE_MOUSE, button, mouseX, mouseY)
    pushed = gfxPushInput(EVENT_MOUSE, button, 0, mods, ACTION_PRESS, mouseX, mouseY)
  } else if (kind === 6) {
    gfxNativeDrop(GFX_NATIVE_MOUSE, button)
    pushed = gfxPushRelease(EVENT_MOUSE, button, 0, mods, mouseX, mouseY)
  } else if (kind === 7) {
    // The wheel's words are SDL's notches in 1/GFX_WHEEL_FIXED parts, y
    // positive away from the user, which the record turns to pixels toward.
    const notch = toF64(GFX_WHEEL_NOTCH_PX) / toF64(GFX_WHEEL_FIXED)
    const dx = gfxWheelFixed(toF64(event[6]) * notch)
    const dy = gfxWheelFixed(-toF64(event[7]) * notch)
    const moved = (dx !== 0 || dy !== 0) && gfxPushInput(GFX_EVENT_WHEEL, 0, 0, mods, 0, dx, dy)
    const wheel = gfxWheel(event[6], event[7])
    pushed =
      (wheel !== MOUSE_NONE && gfxPushInput(EVENT_MOUSE, wheel, 0, 0, ACTION_PRESS, mouseX, mouseY)) || moved
  } else if (kind === 8) {
    GFX_INPUT_STATE[GFX_STATE_WIDTH] = event[8]
    GFX_INPUT_STATE[GFX_STATE_HEIGHT] = event[9]
    return GFX_WINDOW_RESIZED
  } else if (kind === 9) {
    gfxNativeHold(GFX_NATIVE_TOUCH, button, x, y)
    pushed = gfxPushInput(GFX_EVENT_TOUCH, button, 0, 0, ACTION_PRESS, x, y)
  } else if (kind === 10) {
    gfxNativeDrop(GFX_NATIVE_TOUCH, button)
    pushed = gfxPushRelease(GFX_EVENT_TOUCH, button, 0, 0, x, y)
  } else if (kind === 11) {
    gfxNativeHold(GFX_NATIVE_TOUCH, button, x, y)
    pushed = gfxPushInput(GFX_EVENT_TOUCH, button, 0, 0, ACTION_MOVE, x, y)
  } else if (kind === 12 || kind === 13) {
    pushed =
      kind === 12
        ? gfxPushInput(GFX_EVENT_PAD, key, button, 0, ACTION_PRESS, 0, 0)
        : gfxPushRelease(GFX_EVENT_PAD, key, button, 0, 0, 0)
  } else if (kind === 14) {
    pushed = gfxPushInput(GFX_EVENT_PAD_AXIS, key, button, 0, 0, event[6], 0)
  } else if (kind === 15) {
    pushed =
      button === 0
        ? gfxPushInput(GFX_EVENT_PAD_CONNECTED, key, 0, 0, ACTION_PRESS, 0, 0) ||
          gfxHoldRecord(GFX_EVENT_PAD_CONNECTED, key, 0, 0, ACTION_PRESS, 0, 0)
        : gfxPushRelease(GFX_EVENT_PAD_CONNECTED, key, 0, 0, 0, 0)
  } else if (kind === GFX_WINDOW_FOCUS_LOST) {
    GFX_NATIVE_LOCK[0] = 0
    GFX_NATIVE_LOCK[2] = 1
    pushed = gfxNativeReleaseAll()
    pushed = gfxPushFocus(0) || pushed
  } else if (kind === GFX_WINDOW_FOCUS_GAINED) {
    pushed = gfxPushFocus(1)
  }
  return pushed ? GFX_WINDOW_PUSHED : 0
}

/**
 * Pushes one native window event onto `GFX_INPUT` as its record: what
 * `runApp` does with each event the window queues. The event is
 * `GFX_WINDOW_EVENT_WORDS` words as `nishgfx_event_read` writes them: kind,
 * key, button, modifiers, x, y, dx, dy, width, height and last its time as
 * `gfxEventTime` gives it (0 for none), a key its SDL keycode with its
 * scancode in dx, and a gamepad's button and axis SDL's, which `GFX_PAD_`
 * and `GFX_AXIS_` number alike. A key press with a nonzero
 * button word is SDL's key repeat, which it records as `ACTION_REPEAT`;
 * every other press and every release is a `GFX_EVENT_PHYSICAL_KEY` too.
 * While the pointer is locked a move is summed for `gfxPushMotion` and sends
 * no move record, and a button's or the wheel's record keeps the place the
 * mouse was locked at. A mouse button's press or release asks for the lock a
 * program wants, a finger's (1 in dx) does not, and Escape and a lost focus
 * end it, at the next `gfxPointerLockChange`. A wheel's dx and dy are SDL's
 * notches in 1/`GFX_WHEEL_FIXED` parts, which it records as a
 * `GFX_EVENT_WHEEL` of `GFX_WHEEL_NOTCH_PX` pixels a notch beside the old
 * `MOUSE_WHEEL_` press. A `GFX_WINDOW_FOCUS_LOST` releases every key, mouse
 * button and touch still down, as the page does on a blur, then records the
 * loss; `GFX_WINDOW_FOCUS_GAINED` records the gain.
 *
 * A close request and a resize go straight to what `gfxReadInput` answers,
 * so a full ring cannot lose them. A release (key, mouse button, touch or
 * pad button) a full ring refuses is kept and pushed again by the next
 * `gfxReadInput`, so it arrives a step late rather than leaving the key
 * down; other records a full ring refuses are dropped.
 *
 * @param event the event's words
 * @returns 0 for an event of no record (a kind it does not know, a wheel
 * that did not turn, a short `event`) or one a full ring dropped, else
 * `GFX_WINDOW_QUIT`, `GFX_WINDOW_RESIZED` or `GFX_WINDOW_PUSHED` (a release
 * kept for the next read included)
 */
export const gfxPushWindowEvent = (event: i32[]): i32 => {
  if (toI32(event.length) < GFX_WINDOW_EVENT_WORDS) {
    return 0
  }
  GFX_EVENT_AT[0] = event[10]
  const answer = pushWindowRecords(event)
  GFX_EVENT_AT[0] = 0
  return answer
}

/** The longest rumble `gfxPadRumble` asks for, in milliseconds; a longer one is cut to it. */
export const GFX_RUMBLE_MAX_MS: i32 = 10000

/**
 * The rumbles asked for and not yet played: each pad's [asked, low, high,
 * ms], the strengths 0 to 65535. The runner plays and clears them after
 * each step: natively through SDL, on a page through the pad's
 * `vibrationActuator`.
 */
export const GFX_PAD_RUMBLE = new Int32Array(16) // 4 * GFX_PADS

/** A rumble strength from 0 to 1 as 0 to 65535; NaN and one below 0 are 0, and one above 1 is 65535. */
const gfxRumbleLevel = (v: f64): i32 => {
  if (!(v > 0.0)) {
    return 0
  }
  return v >= 1.0 ? 65535 : toI32(Math.round(v * 65535.0))
}

/**
 * Asks a gamepad to rumble, from the end of this step. A later ask for the
 * same pad replaces this one, and a rumble of 0 ms or 0 strength stops one
 * that plays. A pad with no motors, or none connected, does nothing.
 *
 * @param pad the pad's index, 0 to `GFX_PADS - 1`
 * @param low the low-frequency (heavy) motor's strength, 0 to 1
 * @param high the high-frequency (light) motor's strength, 0 to 1
 * @param ms how long it rumbles, up to `GFX_RUMBLE_MAX_MS`
 * @returns false for a pad index out of range, which asks nothing
 */
export const gfxPadRumble = (pad: i32, low: f64, high: f64, ms: i32): boolean => {
  if (pad < 0 || pad >= GFX_PADS) {
    return false
  }
  const base: i32 = 4 * pad
  if (base < 0 || base + 3 >= toI32(GFX_PAD_RUMBLE.length)) {
    return false
  }
  GFX_PAD_RUMBLE[base] = 1
  GFX_PAD_RUMBLE[base + 1] = gfxRumbleLevel(low)
  GFX_PAD_RUMBLE[base + 2] = gfxRumbleLevel(high)
  GFX_PAD_RUMBLE[base + 3] = Math.min(Math.max(ms, 0), GFX_RUMBLE_MAX_MS)
  return true
}
