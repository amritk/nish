/**
 * `nish/gfx/actions` — named actions a `nish/gfx` game reads instead of
 * keys: "jump" rather than space, the south button and a click, and "move"
 * rather than the arrows, the left stick and a touch stick.
 *
 * A `GfxActionMap` holds the actions. Each is a button (down, pressed,
 * released) or a two-axis action (x and y, -1 to 1), and each has any number
 * of bindings: a key, a mouse button, a pad button, a pad axis or a pair of
 * them, or a `GfxStick`. One `update` a step, with the step's `GfxInput`,
 * answers every action and records the device the player used last.
 *
 *     const map = new GfxActionMap()
 *     const jump = map.addButton("jump")
 *     map.bindKey(jump, KEY_SPACE, 0, 0.0, 0.0)
 *     map.bindPadButton(jump, -1, GFX_PAD_SOUTH, 0.0, 0.0)
 *     const move = map.addAxes("move")
 *     map.bindKey(move, KEY_LEFT, 0, -1.0, 0.0)
 *     map.bindKey(move, KEY_RIGHT, 0, 1.0, 0.0)
 *     map.bindPadStick(move, -1, GFX_AXIS_LEFT_X, GFX_AXIS_LEFT_Y, 0.2)
 *     // each step, after the game's GfxStick updates:
 *     map.update(input)
 *     if (map.pressed(jump)) { ... }
 *     player.x += map.x(move) * speed
 *
 * The map reads the step's events for mouse buttons, and for the presses of
 * the keys and mouse buttons bound to it, so it updates before the step
 * filters them. A key or mouse button that goes down and back up within one
 * step is a tap: an action it is bound to that was up is pressed and
 * released on that update and stays up, so a press shorter than a step is
 * not lost. Pads and sticks are read as levels, so a pad button pressed and
 * let go between two updates is not seen. The module is pure: no capability, no I/O, no clock.
 */
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_FOCUS,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  KEY_CONTROL,
  KEY_UNKNOWN,
} from "nish/term"
import { GFX_PADS, GfxInput, GfxPad } from "nish/gfx/input"
import { GfxStick } from "nish/gfx/touch"

/** No device yet: nothing bound has been used. */
export const GFX_DEVICE_NONE: i32 = 0
/** The keyboard. */
export const GFX_DEVICE_KEYBOARD: i32 = 1
/** The mouse. */
export const GFX_DEVICE_MOUSE: i32 = 2
/** A gamepad. */
export const GFX_DEVICE_PAD: i32 = 3
/** A touch control. */
export const GFX_DEVICE_TOUCH: i32 = 4

const GFX_BIND_KEY: i32 = 1
const GFX_BIND_MOUSE: i32 = 2
const GFX_BIND_PAD_BUTTON: i32 = 3
const GFX_BIND_PAD_AXIS: i32 = 4
const GFX_BIND_PAD_STICK: i32 = 5
const GFX_BIND_STICK: i32 = 6

// The mouse buttons the map follows: MOUSE_LEFT, MOUSE_MIDDLE, MOUSE_RIGHT.
const GFX_ACTION_MOUSE_BUTTONS: i32 = 3

// A mouse button's bit in GfxActionMap.mouseHeld, 0 for one it does not follow.
const gfxMouseBit = (button: i32): i32 => {
  if (button === 3) {
    return 4
  }
  return button === 1 || button === 2 ? button : 0
}

// A dead zone held to 0 to 0.95.
const gfxDeadZone = (d: f64): f64 => (d >= 0.0 ? Math.min(d, 0.95) : 0.0)

/** One binding of an action: what it reads, and the direction it pushes a two-axis action. */
export class GfxBinding {
  /** The x it adds to a two-axis action while a button binding is down. */
  dirX: f64
  /** The y it adds to a two-axis action while a button binding is down. */
  dirY: f64
  /** The dead zone of an axis binding, 0 to 0.95: inside it the binding reads 0. */
  deadZone: f64
  /** The touch stick a stick binding reads. */
  stick: GfxStick | null
  /** What it reads: a key, a mouse button, a pad button, a pad axis, a pad stick or a touch stick. */
  kind: i32
  /** The pad it reads, 0 to `GFX_PADS - 1`, or -1 for any connected pad. */
  pad: i32
  /** The key's `KEY_` kind, the `MOUSE_` button, the `GFX_PAD_` button, or the `GFX_AXIS_` axis (a pad stick's x). */
  first: i32
  /** The key's code, a pad axis's side (1 or -1), or a pad stick's y axis. */
  second: i32
  /** Whether it was active at the last update. */
  was: boolean

  /** A binding that reads nothing until the map sets it. */
  constructor() {
    this.dirX = 0.0
    this.dirY = 0.0
    this.deadZone = 0.0
    this.stick = null
    this.kind = 0
    this.pad = -1
    this.first = 0
    this.second = 0
    this.was = false
  }
}

/** One named action and its state after the last update. */
export class GfxAction {
  /** A two-axis action's x, -1 to 1; a button's is 1 while down. */
  x: f64
  /** A two-axis action's y, -1 to 1, positive down; a button's is 0. */
  y: f64
  /** Its name. */
  readonly name: string
  /** What it reads. */
  readonly bindings: GfxBinding[]
  /** Whether it is a two-axis action rather than a button. */
  readonly twoAxis: boolean
  /** Whether a binding is active: a button held, an axis past its dead zone. */
  down: boolean
  /** True on the update it went down, or a bound key or mouse button went down and back up within the step. */
  pressed: boolean
  /** True on the update it came up, and on the update of a tap. */
  released: boolean

  /**
   * An action with no bindings.
   *
   * @param name its name
   * @param twoAxis true for a two-axis action, false for a button
   */
  constructor(name: string, twoAxis: boolean) {
    this.x = 0.0
    this.y = 0.0
    this.name = name
    this.bindings = []
    this.twoAxis = twoAxis
    this.down = false
    this.pressed = false
    this.released = false
  }
}

/** The actions a game reads, and the device its player used last. */
export class GfxActionMap {
  /** The actions, by the index `addButton` and `addAxes` gave. */
  readonly actions: GfxAction[]
  /** The `GFX_DEVICE_` of the binding that went active last; `GFX_DEVICE_NONE` until one does. */
  lastDevice: i32
  // The mouse buttons held, bit (button - 1), from the events of each update.
  private mouseHeld: i32

  /** A map with no actions. */
  constructor() {
    this.actions = []
    this.lastDevice = GFX_DEVICE_NONE
    this.mouseHeld = 0
  }

  /**
   * Adds a button action.
   *
   * @param name its name
   * @returns its index, for the binds and reads
   */
  addButton(name: string): i32 {
    this.actions.push(new GfxAction(name, false))
    return toI32(this.actions.length) - 1
  }

  /**
   * Adds a two-axis action.
   *
   * @param name its name
   * @returns its index, for the binds and reads
   */
  addAxes(name: string): i32 {
    this.actions.push(new GfxAction(name, true))
    return toI32(this.actions.length) - 1
  }

  /**
   * An action by its name.
   *
   * @param name the name it was added with
   * @returns its index, or -1 for none
   */
  find(name: string): i32 {
    for (let i: i32 = 0; i < toI32(this.actions.length); i++) {
      if (this.actions[i].name === name) {
        return i
      }
    }
    return -1
  }

  /**
   * An action, by index.
   *
   * @param action its index
   * @returns the action, or null for an index out of range
   */
  action(action: i32): GfxAction | null {
    if (action < 0 || action >= toI32(this.actions.length)) {
      return null
    }
    return this.actions[action]
  }

  /**
   * Binds a key.
   *
   * @param action the action's index
   * @param key the key's `KEY_` kind
   * @param code the code point for `KEY_CHAR`, else 0
   * @param dirX what it adds to a two-axis action's x while down
   * @param dirY what it adds to a two-axis action's y while down
   * @returns false for an action out of range
   */
  bindKey(action: i32, key: i32, code: i32, dirX: f64, dirY: f64): boolean {
    return this.bind(action, GFX_BIND_KEY, -1, key, code, dirX, dirY, 0.0, null)
  }

  /**
   * Binds a mouse button.
   *
   * @param action the action's index
   * @param button `MOUSE_LEFT`, `MOUSE_MIDDLE` or `MOUSE_RIGHT`
   * @param dirX what it adds to a two-axis action's x while down
   * @param dirY what it adds to a two-axis action's y while down
   * @returns false for an action or a button out of range
   */
  bindMouse(action: i32, button: i32, dirX: f64, dirY: f64): boolean {
    if (button < 1 || button > GFX_ACTION_MOUSE_BUTTONS) {
      return false
    }
    return this.bind(action, GFX_BIND_MOUSE, -1, button, 0, dirX, dirY, 0.0, null)
  }

  /**
   * Binds a pad button.
   *
   * @param action the action's index
   * @param pad the pad, or -1 for any connected pad
   * @param button a `GFX_PAD_` button
   * @param dirX what it adds to a two-axis action's x while down
   * @param dirY what it adds to a two-axis action's y while down
   * @returns false for an action or a pad out of range
   */
  bindPadButton(action: i32, pad: i32, button: i32, dirX: f64, dirY: f64): boolean {
    return this.bind(action, GFX_BIND_PAD_BUTTON, pad, button, 0, dirX, dirY, 0.0, null)
  }

  /**
   * Binds one side of a pad axis, as a button: a trigger, or a stick pushed
   * one way. On a two-axis action it adds its direction scaled by how far
   * past the dead zone the axis is.
   *
   * @param action the action's index
   * @param pad the pad, or -1 for any connected pad
   * @param axis a `GFX_AXIS_` axis
   * @param side 1 for the positive side, -1 for the negative
   * @param deadZone the dead zone, 0 to 0.95
   * @param dirX what it adds to a two-axis action's x at full travel
   * @param dirY what it adds to a two-axis action's y at full travel
   * @returns false for an action or a pad out of range
   */
  bindPadAxis(action: i32, pad: i32, axis: i32, side: i32, deadZone: f64, dirX: f64, dirY: f64): boolean {
    return this.bind(action, GFX_BIND_PAD_AXIS, pad, axis, side < 0 ? -1 : 1, dirX, dirY, deadZone, null)
  }

  /**
   * Binds two pad axes as a stick, with a round dead zone: inside it the
   * stick reads 0, and past it the vector runs from 0 at its edge to 1 at
   * full travel. On a button action it is down while past the dead zone.
   *
   * @param action the action's index
   * @param pad the pad, or -1 for any connected pad
   * @param axisX the `GFX_AXIS_` axis for x
   * @param axisY the `GFX_AXIS_` axis for y
   * @param deadZone the dead zone, 0 to 0.95
   * @returns false for an action or a pad out of range
   */
  bindPadStick(action: i32, pad: i32, axisX: i32, axisY: i32, deadZone: f64): boolean {
    return this.bind(action, GFX_BIND_PAD_STICK, pad, axisX, axisY, 0.0, 0.0, deadZone, null)
  }

  /**
   * Binds a touch stick: its vector, which its own dead zone already
   * shapes. On a button action it is down while the vector is not 0. The
   * game updates the stick before the map.
   *
   * @param action the action's index
   * @param stick the stick
   * @returns false for an action out of range
   */
  bindStick(action: i32, stick: GfxStick): boolean {
    return this.bind(action, GFX_BIND_STICK, -1, 0, 0, 0.0, 0.0, 0.0, stick)
  }

  /**
   * Answers every action from this step's input. An action that was up
   * and that a bound key or mouse button pressed and let go within the step
   * is pressed and released on this update and stays up.
   *
   * @param input the step's input
   */
  update(input: GfxInput): void {
    // The mouse buttons pressed this step, held or not at its end.
    let mousePressed: i32 = 0
    for (let i: i32 = 0; i < toI32(input.step.events.length); i++) {
      const e = input.step.events[i]
      if (e.type === EVENT_MOUSE && e.button >= 1 && e.button <= GFX_ACTION_MOUSE_BUTTONS) {
        const bit = gfxMouseBit(e.button)
        if (e.action === ACTION_PRESS) {
          this.mouseHeld = this.mouseHeld | bit
          mousePressed = mousePressed | bit
        } else if (e.action === ACTION_RELEASE) {
          this.mouseHeld = this.mouseHeld & ~bit
        }
      } else if (e.type === EVENT_FOCUS && !e.gained) {
        this.mouseHeld = 0
      }
    }
    for (let i: i32 = 0; i < toI32(this.actions.length); i++) {
      const a = this.actions[i]
      let x: f64 = 0.0
      let y: f64 = 0.0
      let down = false
      let tapped = false
      for (let j: i32 = 0; j < toI32(a.bindings.length); j++) {
        const b = a.bindings[j]
        const vx = this.readX(input, b)
        const vy = this.readY(input, b)
        const active = vx !== 0.0 || vy !== 0.0
        // A press the level missed: the key or button let go within the step.
        const tap = !active && gfxBindingPressed(input, b, mousePressed)
        if (active) {
          down = true
          x += vx
          y += vy
        }
        if ((active || tap) && !b.was) {
          this.lastDevice = gfxBindingDevice(b.kind)
        }
        tapped = tapped || tap
        b.was = active
      }
      if (a.twoAxis) {
        const len = Math.sqrt(x * x + y * y)
        if (len > 1.0) {
          x = x / len
          y = y / len
        }
      } else {
        x = down ? 1.0 : 0.0
        y = 0.0
      }
      a.pressed = (down || tapped) && !a.down
      a.released = !down && (a.down || tapped)
      a.down = down
      a.x = x
      a.y = y
    }
  }

  /**
   * Whether an action is down.
   *
   * @param action its index
   * @returns true while a binding is active; false for an index out of range
   */
  down(action: i32): boolean {
    const a = this.action(action)
    return a !== null && a.down
  }

  /**
   * Whether an action went down at the last update.
   *
   * @param action its index
   * @returns true on that update only; false for an index out of range
   */
  pressed(action: i32): boolean {
    const a = this.action(action)
    return a !== null && a.pressed
  }

  /**
   * Whether an action came up at the last update.
   *
   * @param action its index
   * @returns true on that update only; false for an index out of range
   */
  released(action: i32): boolean {
    const a = this.action(action)
    return a !== null && a.released
  }

  /**
   * A two-axis action's x.
   *
   * @param action its index
   * @returns -1 to 1; a button's 1 while down; 0 for an index out of range
   */
  x(action: i32): f64 {
    const a = this.action(action)
    return a !== null ? a.x : 0.0
  }

  /**
   * A two-axis action's y.
   *
   * @param action its index
   * @returns -1 to 1, positive down; 0 for a button or an index out of range
   */
  y(action: i32): f64 {
    const a = this.action(action)
    return a !== null ? a.y : 0.0
  }

  // Adds a binding; false for an action or a pad out of range.
  private bind(
    action: i32,
    kind: i32,
    pad: i32,
    first: i32,
    second: i32,
    dirX: f64,
    dirY: f64,
    deadZone: f64,
    stick: GfxStick | null
  ): boolean {
    const a = this.action(action)
    if (a === null || pad < -1 || pad >= GFX_PADS) {
      return false
    }
    const b = new GfxBinding()
    b.kind = kind
    b.pad = pad
    b.first = first
    b.second = second
    b.dirX = a.twoAxis ? dirX : 1.0
    b.dirY = a.twoAxis ? dirY : 0.0
    b.deadZone = gfxDeadZone(deadZone)
    b.stick = stick
    a.bindings.push(b)
    return true
  }

  // A binding's x contribution; a binding is active while x or y is not 0.
  private readX(input: GfxInput, b: GfxBinding): f64 {
    if (b.kind === GFX_BIND_PAD_STICK) {
      return gfxPadStick(input, b, true)
    }
    if (b.kind === GFX_BIND_STICK) {
      const s = b.stick
      return s !== null ? s.x : 0.0
    }
    return this.level(input, b) * b.dirX
  }

  // A binding's y contribution.
  private readY(input: GfxInput, b: GfxBinding): f64 {
    if (b.kind === GFX_BIND_PAD_STICK) {
      return gfxPadStick(input, b, false)
    }
    if (b.kind === GFX_BIND_STICK) {
      const s = b.stick
      return s !== null ? s.y : 0.0
    }
    return this.level(input, b) * b.dirY
  }

  // How far a button-like binding is pushed, 0 to 1.
  private level(input: GfxInput, b: GfxBinding): f64 {
    if (b.kind === GFX_BIND_KEY) {
      return input.isDown(b.first, b.second) ? 1.0 : 0.0
    }
    if (b.kind === GFX_BIND_MOUSE) {
      return (this.mouseHeld & gfxMouseBit(b.first)) !== 0 ? 1.0 : 0.0
    }
    let best: f64 = 0.0
    for (let p: i32 = 0; p < toI32(input.pads.length); p++) {
      const pad: GfxPad = input.pads[p]
      if (pad.connected && (b.pad === -1 || b.pad === p)) {
        let v: f64 = 0.0
        if (b.kind === GFX_BIND_PAD_BUTTON) {
          v = pad.isDown(b.first) ? 1.0 : 0.0
        } else if (b.kind === GFX_BIND_PAD_AXIS) {
          const push = pad.axis(b.first) * toF64(b.second)
          v = push > b.deadZone ? (push - b.deadZone) / (1.0 - b.deadZone) : 0.0
          v = v < 1.0 ? v : 1.0
        }
        best = v > best ? v : best
      }
    }
    return best
  }
}

// Whether a key or mouse button binding was pressed during the step, from
// its events; `mousePressed` holds the mouse buttons' bits. A key matches as
// `KeyState.isDown` matches it: by its code only for the kinds that carry
// one, and a letter in either case.
const gfxBindingPressed = (input: GfxInput, b: GfxBinding, mousePressed: i32): boolean => {
  if (b.kind === GFX_BIND_MOUSE) {
    return (mousePressed & gfxMouseBit(b.first)) !== 0
  }
  if (b.kind !== GFX_BIND_KEY) {
    return false
  }
  const coded = b.first === KEY_CHAR || b.first === KEY_CONTROL || b.first === KEY_UNKNOWN
  for (let i: i32 = 0; i < toI32(input.step.events.length); i++) {
    const e = input.step.events[i]
    if (
      e.type === EVENT_KEY &&
      e.action === ACTION_PRESS &&
      e.key === b.first &&
      (!coded || gfxKeyCode(b.first, e.code) === gfxKeyCode(b.first, b.second))
    ) {
      return true
    }
  }
  return false
}

// A key's code with a `KEY_CHAR` letter folded to lower case.
const gfxKeyCode = (key: i32, code: i32): i32 =>
  key === KEY_CHAR && code >= 65 && code <= 90 ? code + 32 : code

// The device a binding's kind reads.
const gfxBindingDevice = (kind: i32): i32 => {
  if (kind === GFX_BIND_KEY) {
    return GFX_DEVICE_KEYBOARD
  }
  if (kind === GFX_BIND_MOUSE) {
    return GFX_DEVICE_MOUSE
  }
  if (kind === GFX_BIND_STICK) {
    return GFX_DEVICE_TOUCH
  }
  return GFX_DEVICE_PAD
}

// A pad stick binding's x (or y), from the first connected pad it reads
// that is past the dead zone, rescaled so the edge of the dead zone is 0 and
// full travel is 1.
const gfxPadStick = (input: GfxInput, b: GfxBinding, wantX: boolean): f64 => {
  for (let p: i32 = 0; p < toI32(input.pads.length); p++) {
    const pad: GfxPad = input.pads[p]
    if (pad.connected && (b.pad === -1 || b.pad === p)) {
      const ax = pad.axis(b.first)
      const ay = pad.axis(b.second)
      const len = Math.sqrt(ax * ax + ay * ay)
      if (len > b.deadZone) {
        const reach = Math.min(len, 1.0)
        const live = (reach - b.deadZone) / (1.0 - b.deadZone)
        return ((wantX ? ax : ay) / len) * live
      }
    }
  }
  return 0.0
}
