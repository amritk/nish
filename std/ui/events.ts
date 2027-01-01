/**
 * `nish/ui/events` — brings a pointer, a wheel and a keyboard to the nodes of a
 * tree. `nish/ui/app` makes an `Input` and gives it each event of the window, so
 * a program only sets handlers. A test makes one itself, and needs no window:
 *
 *     import { Rt, Store, signal, Signal } from "nish/signals"
 *     import { Input } from "nish/ui/events"
 *     import { makeUi } from "nish/ui/node"
 *
 *     class Count {
 *       readonly clicks: Signal<i32>
 *       constructor(rt: Rt) {
 *         this.clicks = signal(rt, toI32(0))
 *       }
 *     }
 *
 *     const add = (c: Count): void => {
 *       c.clicks.set(1)
 *     }
 *
 *     const STORE = new Array<Store<Count> | null>(1)
 *     const update = (_rt: Rt, n: i32): boolean => STORE[0]?.update(n) ?? false
 *
 *     export const main = (): i32 => {
 *       const rt = new Rt()
 *       const ui = makeUi(rt)
 *       const count = new Count(rt)
 *       const store = new Store<Count>(rt, rt.addStore(update))
 *       STORE[0] = store
 *       const box = ui.column().width(40).height(20).onClick(store.handler(count, add))
 *       const input = new Input(ui)
 *       ui.dirty.frame()
 *       input.press(10, 10)
 *       input.release(10, 10)
 *       console.log(count.clicks.get()) // 1
 *       return box.states().hovered.get() ? 0 : 1
 *     }
 *
 * **What is under the pointer** is the node drawn last whose box holds it, as the
 * last frame laid it out. A child is found outside its parent's box too, because it
 * is drawn there. A node with an opacity of 0, one with `pointerEvents(false)`, and
 * all that is in one of those are passed over, and nothing is found outside the
 * window that `Ui.viewport` gave. What a node with `clip(true)` cuts off is not
 * drawn, so it is not found either.
 *
 * **One handler gets each event**: that of the nearest node, from the one found
 * upwards, that has a handler for it. A handler that has no use for the event
 * calls `UiEvent.pass`, and the next one up gets it.
 *
 * **The left button captures.** Until it comes up, moves and other buttons go to the
 * node that took the press, wherever the pointer is. The click follows when the button
 * comes up over that node or something in it.
 *
 * **A finger is a pointer that drags.** `Input.touch` gives the first finger down to the
 * nodes as the left button. When it has moved `TOUCH_SLOP` pixels, the nearest node with
 * an `onDrag` handler that wants the drag takes it: the press ends without a click, and
 * the node gets the moves wherever the finger is. A node with an `onPointerMove` handler
 * keeps a finger that landed on it, as a slider does. A mouse never drags in this way.
 *
 * **An event is one record, written over.** A handler reads it from `Ui.event`, and
 * copies out what it wants to keep. Nothing here allocates for an event.
 */

import { Handler, Rt, Signal, signal } from "../signals"
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_FOCUS,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_ENTER,
  KEY_ESCAPE,
  KEY_SPACE,
  KEY_TAB,
  MOD_ALT,
  MOD_CTRL,
  MOD_SHIFT,
  MOD_SUPER,
  MOUSE_LEFT,
  MOUSE_NONE,
  MOUSE_WHEEL_RIGHT,
  MOUSE_WHEEL_UP,
  TermEvent,
} from "../term"
import { empty, takeLast } from "./dirty"
import { Focus } from "./focus"
import { Ui, UiNode } from "./node"

/** How far a finger moves, in the pixels of `UiNode.x`, before the press becomes a drag. */
export const TOUCH_SLOP: f64 = 8

/** The event a handler was called for. The next event overwrites it. */
export class UiEvent {
  /**
   * How far the pointer is from the left edge of the picture, in the pixels of
   * `UiNode.x`. The picture is the window, unless `Ui.viewport` is smaller and
   * `nish/ui/app` stretches it. A key or wheel event leaves where the last pointer event was.
   */
  x: f64 = 0
  /** How far the pointer is from the top edge of the picture. */
  y: f64 = 0
  /** How far the wheel moved to the right, in the pixels of `UiNode.x`. 0 for other events. */
  wheelX: f64 = 0
  /** How far the wheel moved down. */
  wheelY: f64 = 0
  /**
   * How far the finger moved to the right since the last event of a drag, in the pixels of
   * `UiNode.x`. The first event of a drag has all of it since the press. 0 for other events.
   */
  dragX: f64 = 0
  /** How far the finger moved down since then. */
  dragY: f64 = 0
  /**
   * The `MOUSE_` button of `nish/term` that went down or came up. For a move it is
   * `MOUSE_LEFT` while a node holds the pointer, and otherwise `MOUSE_NONE`.
   */
  button: i32 = MOUSE_NONE
  /**
   * The `MOD_` bits of `nish/term` that were held. A native window gives none with a move.
   * A wheel event leaves those of the event before it.
   */
  modifiers: i32 = 0
  /** The key's `KEY_` kind of `nish/term`, or 0 when the event is not a key. */
  key: i32 = 0
  /** The key's code: the code point for `KEY_CHAR`. */
  code: i32 = 0
  /** An `ACTION_` constant of `nish/term`, or 0 for the wheel. */
  action: i32 = 0
  /** Whether the handler asked for the next one up. @internal */
  isPassed: boolean = false

  /**
   * Gives the event to the next handler up as well, as if the node had none. Call it from
   * the handler of an event the node has no use for. A key that is passed still does what
   * the node's handler left undone: Tab moves the focus, and Enter clicks.
   */
  pass(): void {
    this.isPassed = true
  }

  /** Clears what the last event left, but for where the pointer is and the modifiers. @internal */
  start(action: i32): void {
    this.action = action
    this.button = MOUSE_NONE
    this.key = 0
    this.code = 0
    this.wheelX = 0
    this.wheelY = 0
    this.dragX = 0
    this.dragY = 0
  }
}

/** What the pointer and the keyboard do to one node, to bind its looks to. */
export class NodeStates {
  /**
   * Whether the pointer is over the node or something in it, as of the last pointer or
   * wheel event. A node that moves under a still pointer changes nothing until the next.
   */
  readonly hovered: Signal<boolean>
  /** Whether the node or something in it took a press that has not ended. */
  readonly pressed: Signal<boolean>
  /** Whether the node has the focus. */
  readonly focused: Signal<boolean>

  /** @internal */
  constructor(rt: Rt, isHovered: boolean, isPressed: boolean, isFocused: boolean) {
    this.hovered = signal(rt, isHovered)
    this.pressed = signal(rt, isPressed)
    this.focused = signal(rt, isFocused)
  }
}

/** What a node does with events. Most nodes have none of this, so they share a `null`. @internal */
export class NodeInput {
  down: Handler | null = null
  up: Handler | null = null
  move: Handler | null = null
  key: Handler | null = null
  wheel: Handler | null = null
  drag: Handler | null = null
  /** Scrolls so that `Routing.shown` is in view, and moves that to where it ends up. */
  reveal: Handler | null = null
  /** Edits the text of a field with a key that `key` did not keep. Only a field has it. */
  text: Handler | null = null
  states: NodeStates | null = null
  /** Whether the pointer goes through the node and all that is in it. */
  isThrough: boolean = false
  /** Whether an input method has text open in this node, and the keys with it. */
  isComposing: boolean = false
  /** Whether `tabIndex` was called. Without it, a handler decides whether the node takes the focus. */
  hasTab: boolean = false
  tab: i32 = 0
}

/** The sides of a rectangle, in the pixels of `UiNode.x`. It is empty when two of them have met. @internal */
export class Sides {
  left: f64 = 0
  top: f64 = 0
  right: f64 = 0
  bottom: f64 = 0

  /** Takes the box of a node, as the last frame laid it out. */
  box(n: UiNode): Sides {
    this.left = n.x()
    this.top = n.y()
    this.right = this.left + n.w()
    this.bottom = this.top + n.h()
    return this
  }

  /** Takes the part of a node's box that no node it is in cuts off. */
  of(n: UiNode): Sides {
    this.box(n)
    let at: UiNode | null = n.ui.hasClip ? n.parent : null
    while (at !== null) {
      if (at.isClip) {
        this.left = Math.max(this.left, at.x() + at.edge(0))
        this.top = Math.max(this.top, at.y() + at.edge(1))
        this.right = Math.min(this.right, at.x() + at.w() - at.edge(2))
        this.bottom = Math.min(this.bottom, at.y() + at.h() - at.edge(3))
      }
      at = at.parent
    }
    return this
  }

  /** Whether a point is in it. */
  has(x: f64, y: f64): boolean {
    return x >= this.left && y >= this.top && x < this.right && y < this.bottom
  }
}

// How a finger's speed is worked out, in milliseconds and in pixels of `UiNode.x` for each. It
// is an average over the last SMOOTH, and a finger still for HELD has none. A screen tells of
// a finger at least every SCAN, and one is never faster than FASTEST along a side.
const SMOOTH: f64 = 40
const HELD: f64 = 50
const SCAN: f64 = 8
const FASTEST: f64 = 8

// What a finger that caught a glide needs to add to it: how fast both have to be.
const BOOST: f64 = 0.35
// And how fast the finger has to stay all the way.
const STEADY: f64 = 0.15

const lengthOf = (x: f64, y: f64): f64 => Math.sqrt(x * x + y * y)

// NaN is no speed, here and below.
const capped = (v: f64): f64 => {
  if (v > -FASTEST) {
    return Math.min(v, FASTEST)
  }
  return v < 0 ? -FASTEST : 0
}

const sampled = (before: f64, v: f64, weight: f64): f64 => {
  const now = before + (v - before) * weight
  return Math.abs(now) >= 0 ? now : 0
}

// The speed of a finger that went `by` in the `ms` up to when it lifted. When it got there is
// not known, only that it was up to a SCAN before. `before` stands when that allows it.
const lifted = (before: f64, by: f64, ms: f64): f64 => {
  const least = Math.abs(by) / ms
  const size = Math.max(least, by * before > 0 ? Math.abs(before) : 0)
  const most = ms > SCAN ? Math.abs(by) / (ms - SCAN) : size
  return by < 0 ? -Math.min(size, most) : Math.min(size, most)
}

/** How fast the finger goes, along each side, and how fast what it caught went. @internal */
export class Pace {
  /** In the pixels of `UiNode.x` for each millisecond. While a view glides, it is the glide's. */
  speedX: f64 = 0
  speedY: f64 = 0
  // Where the finger was last, in device pixels, and when.
  private x: f64 = 0
  private y: f64 = 0
  private at: f64 = 0
  // Whether the speed is of a time that was not longer than HELD, to be averaged with.
  private isTimed: boolean = false
  private caughtX: f64 = 0
  private caughtY: f64 = 0

  /** A finger landed, and `isCatch` when that stops the glide whose speed is here. */
  land(px: f64, py: f64, now: f64, isCatch: boolean): void {
    this.caughtX = isCatch ? this.speedX : 0
    this.caughtY = isCatch ? this.speedY : 0
    this.speedX = 0
    this.speedY = 0
    this.isTimed = false
    this.keep(px, py, now)
  }

  /** What the finger caught is not what it moves. */
  forget(): void {
    this.caughtX = 0
    this.caughtY = 0
  }

  /** Whether a place is another one than the last. */
  isAway(px: f64, py: f64): boolean {
    return px !== this.x || py !== this.y
  }

  /** The finger is somewhere at a time. Until time passes, where it goes adds up. */
  move(px: f64, py: f64, now: f64, scale: f64): void {
    const ms = now - this.at
    if (!this.isAway(px, py) || !(ms > 0)) {
      return
    }
    const byX = (px - this.x) / scale
    const byY = (py - this.y) / scale
    const isQuick = ms < HELD
    if (!isQuick || !(lengthOf(byX, byY) >= STEADY * ms) || !this.isAlong(byX, byY)) {
      this.forget()
    }
    const weight: f64 = this.isTimed && isQuick ? 1 - Math.exp(-ms / SMOOTH) : 1.0
    this.speedX = sampled(this.speedX, byX / ms, weight)
    this.speedY = sampled(this.speedY, byY / ms, weight)
    this.isTimed = isQuick
    this.keep(px, py, now)
  }

  /** The finger lifted. The speed is what a view goes on with. */
  lift(px: f64, py: f64, now: f64, scale: f64): void {
    const ms = now - this.at
    if (!this.isAway(px, py)) {
      if (ms >= HELD) {
        this.speedX = 0
        this.speedY = 0
      }
    } else if (ms > 0) {
      const isKnown = this.isTimed && ms < HELD
      this.speedX = lifted(isKnown ? this.speedX : 0, (px - this.x) / scale, ms)
      this.speedY = lifted(isKnown ? this.speedY : 0, (py - this.y) / scale, ms)
    }
    this.speedX = capped(this.speedX)
    this.speedY = capped(this.speedY)
    const { caughtX, caughtY, speedX, speedY } = this
    const isFast = lengthOf(caughtX, caughtY) >= BOOST && lengthOf(speedX, speedY) >= BOOST
    if (isFast && ms < HELD && this.isAlong(speedX, speedY)) {
      this.speedX += caughtX
      this.speedY += caughtY
    }
    this.forget()
  }

  private isAlong(x: f64, y: f64): boolean {
    return x * this.caughtX + y * this.caughtY > 0
  }

  private keep(px: f64, py: f64, now: f64): void {
    this.x = px
    this.y = py
    this.at = now
  }
}

/** Which nodes the devices are on. A `Ui` has it, so that `UiNode.states` can start right. @internal */
export class Routing {
  /** Whether any node wants events. */
  isUsed: boolean = false
  over: UiNode | null = null
  held: UiNode | null = null
  focused: UiNode | null = null
  /** The node that took the finger's drag. */
  dragged: UiNode | null = null
  /** What moves on by itself after a drag. It is called for each frame while it is here. */
  glide: Handler | null = null
  /** The node that `glide` moves something in. */
  gliding: UiNode | null = null
  readonly pace: Pace = new Pace()
  /** When the touch or the frame being handled was, in milliseconds. */
  now: f64 = 0
  /** What `Ui.reveal` is to bring into view. */
  readonly shown: Sides = new Sides()
  /** The tree's `Input`, the last one made. */
  input: Input | null = null
  /** Reads one record of what the window wrote for a field. A tree with a field has it. */
  written: Handler | null = null
  /** Tells the window which field takes text and where its cursor is, after each frame. */
  listens: Handler | null = null
  /** How many pixels of the picture one of the window's is across. */
  stretchX: f64 = 1
  /** And how many it is down. */
  stretchY: f64 = 1

  /** Stops what goes on by itself. */
  rest(): void {
    this.glide = null
    this.gliding = null
  }
}

/** Whether a key is held that makes the others a command of the program. @internal */
export const isChord = (modifiers: i32): boolean => (modifiers & (MOD_CTRL | MOD_ALT | MOD_SUPER)) !== 0

/** Whether two are the same node, or both none. @internal */
export const isNode = (a: UiNode | null, b: UiNode | null): boolean => {
  if (a === null || b === null) {
    return a === null && b === null
  }
  return a === b
}

/** The signals of a node, or `null` for one that has none and for no node. @internal */
export const statesOf = (n: UiNode | null): NodeStates | null => n?.input?.states ?? null

/** Whether a node is another one, or holds it. @internal */
export const holds = (n: UiNode, inner: UiNode | null): boolean => {
  let at = inner
  while (at !== null) {
    if (at === n) {
      return true
    }
    at = at.parent
  }
  return false
}

/**
 * Lists every node that is drawn, each before its children and what is drawn over it.
 * A node with an opacity of 0 is left out with all that is in it, but for `kept`: that
 * one is listed even then, where the outermost node hiding it would be.
 *
 * @internal
 */
export const drawnOrder = (ui: Ui, out: UiNode[], stack: UiNode[], kept: UiNode | null): void => {
  empty(out)
  for (const root of ui.nodes) {
    if (root.parent !== null) {
      continue
    }
    stack.push(root)
    for (let n = takeLast(stack); n !== null; n = takeLast(stack)) {
      if (n.alpha <= 0) {
        if (kept !== null && holds(n, kept)) {
          out.push(kept)
        }
        continue
      }
      out.push(n)
      const { children } = n
      for (let k = toI32(children.length) - 1; k >= 0; k--) {
        if (k < toI32(children.length)) {
          stack.push(children[k])
        }
      }
    }
  }
}

/** Whether neither a node nor anything it is in has an opacity of 0. @internal */
export const isDrawn = (n: UiNode): boolean => {
  let at: UiNode | null = n
  while (at !== null) {
    if (at.alpha <= 0) {
      return false
    }
    at = at.parent
  }
  return true
}

const isThrough = (n: UiNode): boolean => {
  let at: UiNode | null = n
  while (at !== null) {
    const input = at.input
    if (input !== null && input.isThrough) {
      return true
    }
    at = at.parent
  }
  return false
}

enum On {
  Click = 0,
  Down = 1,
  Up = 2,
  Move = 3,
  Key = 4,
  Wheel = 5,
  Drag = 6,
}

const handlerOf = (n: UiNode, on: On): Handler | null => {
  if (on === On.Click) {
    return n.click
  }
  const input = n.input
  if (input === null) {
    return null
  }
  switch (on) {
    case On.Down:
      return input.down
    case On.Up:
      return input.up
    case On.Move:
      return input.move
    case On.Key:
      return input.key
    case On.Wheel:
      return input.wheel
    default:
      return input.drag
  }
}

// Whether the handler ran and kept the event.
const keeps = (event: UiEvent, h: Handler): boolean => {
  event.isPassed = false
  return h.fire() && !event.isPassed
}

// Calls the handler of the nearest node from `n` upwards that has one, and the next while they pass.
const fire = (n: UiNode | null, on: On): void => {
  let at = n
  while (at !== null) {
    const h = handlerOf(at, on)
    if (h !== null && keeps(at.ui.event, h)) {
      return
    }
    at = at.parent
  }
}

// Whether text can be written in the node.
const isField = (n: UiNode | null): boolean => (n?.input?.text ?? null) !== null

// A field edits its text with a key before anything around it scrolls with it. Answers
// whether it did: a Tab or an Escape that an input method has a use for leaves the focus.
const fireKey = (focused: UiNode): boolean => {
  const { event } = focused.ui
  const input = focused.input
  const text = input?.text ?? null
  let next: UiNode | null = focused
  if (input !== null && text !== null) {
    if (input.isComposing) {
      // The key is for the input method, which has its own window open.
      return true
    }
    const { key } = input
    if (key !== null && keeps(event, key)) {
      return false
    }
    if (keeps(event, text)) {
      return true
    }
    next = focused.parent
  }
  fire(next, On.Key)
  return false
}

// Whether a press on the node is the node's own, and not that of one it is in.
const isInteractive = (n: UiNode): boolean => {
  const input = n.input
  return (
    n.click !== null || (input !== null && (input.down !== null || input.up !== null || input.move !== null))
  )
}

// The node a press on `over` is for. One that only has `states` is that when nothing around
// it has a handler: a label that lights up must not take the click from its button.
const pressedAt = (over: UiNode | null): UiNode | null => {
  let shown: UiNode | null = null
  let at = over
  while (at !== null) {
    if (isInteractive(at)) {
      return at
    }
    if (shown === null && statesOf(at) !== null) {
      shown = at
    }
    at = at.parent
  }
  return shown
}

/**
 * Brings events to the nodes of one `Ui`. A point is in device pixels of `Ui.viewport`:
 * when the window is larger, `UiApp` works out where on the picture it is.
 */
export class Input {
  /** The tree. */
  readonly ui: Ui
  /** The event being handled: the same object as `Ui.event`. */
  readonly event: UiEvent
  /** Which node gets the keys. */
  readonly focus: Focus
  private readonly order: UiNode[] = []
  private readonly stack: UiNode[] = []
  // Where the pointer was last, when `isIn`.
  private lastX: f64 = 0
  private lastY: f64 = 0
  private readonly sides: Sides = new Sides()
  // Where the finger that is followed was when it last did something.
  private fromX: f64 = 0
  private fromY: f64 = 0
  // What the finger landed on.
  private touched: UiNode | null = null
  // The finger that is followed, or -1.
  private finger: i32 = -1
  // Whether the pointer is over the picture.
  private isIn: boolean = false
  // The view that was gliding when the finger landed on it. The finger clicks nothing then.
  private caught: UiNode | null = null

  /**
   * Starts with the pointer over nothing and the focus nowhere. Make one for each `Ui`.
   *
   * @param ui - the tree.
   */
  constructor(ui: Ui) {
    this.ui = ui
    this.event = ui.event
    this.focus = new Focus(ui)
    ui.routing.input = this
  }

  /**
   * Finds what is under a point.
   *
   * @param px - the device pixels from the left edge of the picture.
   * @param py - the device pixels from the top edge of the picture.
   * @returns the node that is drawn last there, or `null`.
   */
  hit(px: f64, py: f64): UiNode | null {
    const { ui, order, sides } = this
    const { scale, windowW, windowH, hasClip } = ui
    // The middle of the device pixel: an edge is on a pixel only up to a rounding.
    const x = (px + 0.5) / scale
    const y = (py + 0.5) / scale
    if (x < 0 || y < 0 || (windowW >= 0 && x >= toF64(windowW)) || (windowH >= 0 && y >= toF64(windowH))) {
      return null
    }
    drawnOrder(ui, order, this.stack, null)
    for (let i = toI32(order.length) - 1; i >= 0; i--) {
      if (i < toI32(order.length)) {
        const n = order[i]
        const left = n.x()
        const top = n.y()
        const isIn = x >= left && y >= top && x < left + n.w() && y < top + n.h()
        if (isIn && !isThrough(n) && (!hasClip || sides.of(n).has(x, y))) {
          return n
        }
      }
    }
    return null
  }

  /**
   * Gives the tree an event that `gfxReadInput` answered. One that is not of a key, a
   * mouse or the window's focus does nothing.
   *
   * @param e - the event. The mouse is where its `px` and `py` say, in device pixels.
   */
  take(e: TermEvent): void {
    if (e.type === EVENT_KEY) {
      this.key(e.key, e.code, e.modifiers, e.action)
    } else if (e.type === EVENT_MOUSE) {
      this.pointer(toF64(e.px), toF64(e.py), e.button, e.modifiers, e.action)
    } else if (e.type === EVENT_FOCUS && !e.gained) {
      this.leave()
    }
  }

  /**
   * Moves the pointer.
   *
   * @param px - the device pixels from the left edge of the picture.
   * @param py - the device pixels from the top edge of the picture.
   */
  move(px: f64, py: f64): void {
    this.pointer(px, py, MOUSE_NONE, 0, ACTION_MOVE)
  }

  /**
   * Presses the left button.
   *
   * @param px - the device pixels from the left edge of the picture.
   * @param py - the device pixels from the top edge of the picture.
   */
  press(px: f64, py: f64): void {
    this.pointer(px, py, MOUSE_LEFT, 0, ACTION_PRESS)
  }

  /**
   * Lets the left button go.
   *
   * @param px - the device pixels from the left edge of the picture.
   * @param py - the device pixels from the top edge of the picture.
   */
  release(px: f64, py: f64): void {
    this.pointer(px, py, MOUSE_LEFT, 0, ACTION_RELEASE)
  }

  /**
   * Gives the tree a pointer event.
   *
   * @param px - the device pixels from the left edge of the picture.
   * @param py - the device pixels from the top edge of the picture.
   * @param button - the `MOUSE_` button of `nish/term` that went down or came up. One of the
   * wheel only moves the pointer: `wheel` turns it.
   * @param modifiers - the `MOD_` bits that are held.
   * @param action - `ACTION_PRESS`, `ACTION_RELEASE` or `ACTION_MOVE`.
   */
  pointer(px: f64, py: f64, button: i32, modifiers: i32, action: i32): void {
    const { event, ui } = this
    const { routing } = ui
    if (action === ACTION_PRESS) {
      routing.rest()
    }
    event.x = px / ui.scale
    event.y = py / ui.scale
    event.start(action)
    event.modifiers = modifiers
    const over = this.hit(px, py)
    this.lastX = px
    this.lastY = py
    this.isIn = true
    this.hover(over)
    if (button >= MOUSE_WHEEL_UP && button <= MOUSE_WHEEL_RIGHT) {
      return
    }
    const { held } = routing
    const to = held ?? over
    if (action === ACTION_MOVE) {
      event.button = held === null ? MOUSE_NONE : MOUSE_LEFT
      fire(to, On.Move)
      return
    }
    event.button = button
    if (button === MOUSE_LEFT) {
      if (action === ACTION_PRESS) {
        this.capture(over)
        return
      }
      if (action === ACTION_RELEASE) {
        this.hold(null)
        // Not to the node under the pointer: a press on nothing has no node to tell.
        fire(held, On.Up)
        if (held !== null && holds(held, over)) {
          fire(held, On.Click)
        }
        return
      }
    }
    if (action === ACTION_PRESS) {
      fire(to, On.Down)
    } else if (action === ACTION_RELEASE) {
      fire(to, On.Up)
    }
  }

  /**
   * Follows a finger. Only one at a time is followed, the first that landed.
   *
   * @param id - the finger's number, from 0, which it keeps until it lifts.
   * @param px - the device pixels from the left edge of the picture.
   * @param py - the device pixels from the top edge of the picture.
   * @param action - `ACTION_PRESS`, `ACTION_MOVE` or `ACTION_RELEASE`.
   * @param now - when it was, in milliseconds on the clock that `tick` is given. How fast
   *   the finger moves is how far a view goes on after it lifts.
   */
  touch(id: i32, px: f64, py: f64, action: i32, now: f64): void {
    const { routing, scale } = this.ui
    const { pace } = routing
    if (action === ACTION_PRESS) {
      if (this.finger === id) {
        this.leave()
      }
      if (this.finger < 0 && id >= 0) {
        routing.now = now
        this.finger = id
        this.fromX = px
        this.fromY = py
        const over = this.hit(px, py)
        const { gliding } = routing
        const caught: UiNode | null = gliding !== null && holds(gliding, over) ? gliding : null
        this.touched = over
        this.caught = caught
        pace.land(px, py, now, caught !== null)
        if (caught === null) {
          this.pointer(px, py, MOUSE_LEFT, 0, ACTION_PRESS)
        } else {
          routing.rest()
        }
      }
      return
    }
    if (this.finger < 0 || this.finger !== id) {
      return
    }
    routing.now = now
    if (action === ACTION_MOVE) {
      pace.move(px, py, now, scale)
      this.pull(px, py)
      return
    }
    // The finger may have moved since the last time and lifted at once.
    if (routing.dragged === null && pace.isAway(px, py)) {
      this.pull(px, py)
    }
    pace.lift(px, py, now, scale)
    const dragged = routing.dragged
    if (dragged !== null) {
      routing.dragged = null
      this.dragTo(dragged, px, py, ACTION_RELEASE)
    } else if (this.caught === null) {
      const { held } = routing
      if (held !== null && isField(held) && holds(held, this.hit(px, py))) {
        // `capture` left this for when it was sure that the finger does not scroll.
        const { event } = this
        event.start(ACTION_PRESS)
        event.button = MOUSE_LEFT
        event.modifiers = 0
        event.x = px / scale
        event.y = py / scale
        this.begin(held, held)
      }
      this.pointer(px, py, MOUSE_LEFT, 0, ACTION_RELEASE)
    }
    this.finger = -1
    this.caught = null
    this.isIn = false
    this.hover(null)
  }

  /**
   * Moves on what goes on by itself after a finger lifted. `UiApp` calls it for each frame.
   * It also tells a text field the time of a mouse press, so in a program that never calls
   * it, two presses at one place are a double click however far apart they are.
   *
   * @param now - the time in milliseconds, on the clock that `touch` is given.
   * @returns whether something still moves, so that another frame is wanted. `false` is the
   *   answer from the frame in which it stops.
   */
  tick(now: f64): boolean {
    const { routing } = this.ui
    const { glide } = routing
    routing.now = now
    if (glide === null) {
      return false
    }
    if (!glide.fire()) {
      routing.rest()
    }
    return routing.glide !== null
  }

  /**
   * Turns the wheel where the pointer was last, over what the last frame put there.
   *
   * @param dx - how far to the right, in device pixels.
   * @param dy - how far down, in device pixels.
   */
  wheel(dx: f64, dy: f64): void {
    const { event, ui } = this
    event.start(0)
    event.wheelX = dx / ui.scale
    event.wheelY = dy / ui.scale
    ui.routing.rest()
    if (this.isIn) {
      this.hover(this.hit(this.lastX, this.lastY))
      fire(ui.routing.over, On.Wheel)
    }
  }

  /**
   * Gives a key to the node with the focus. Its handler, or that of the nearest node it
   * is in, is called first, for a press or a repeat. Then Tab moves the focus, Shift-Tab
   * moves it back, Escape takes it away, and Enter or Space clicks the node. A handler
   * that moves the focus has done all of that key. A node that is not drawn gets no key.
   * A `textInput` edits its text after its own handler, and Enter and Space do not click it.
   *
   * @param key - the `KEY_` kind of `nish/term`.
   * @param code - the code point for `KEY_CHAR`.
   * @param modifiers - the `MOD_` bits that are held.
   * @param action - `ACTION_PRESS`, `ACTION_REPEAT` or `ACTION_RELEASE`. A release does nothing.
   */
  key(key: i32, code: i32, modifiers: i32, action: i32): void {
    if (action === ACTION_RELEASE) {
      return
    }
    const { event, ui, focus } = this
    event.start(action)
    event.modifiers = modifiers
    event.key = key
    event.code = code
    ui.routing.rest()
    const { focused } = ui.routing
    if (focused !== null && isDrawn(focused)) {
      if (fireKey(focused) || !isNode(ui.routing.focused, focused)) {
        return
      }
    }
    if (isChord(modifiers)) {
      return
    }
    if (key === KEY_TAB) {
      if ((modifiers & MOD_SHIFT) !== 0) {
        focus.previous()
      } else {
        focus.next()
      }
    } else if (key === KEY_ESCAPE) {
      focus.blur()
    } else if (action === ACTION_PRESS && (key === KEY_ENTER || key === KEY_SPACE)) {
      // Asked again, because the node's handler may have hidden it.
      if (focused !== null && isDrawn(focused) && !isField(focused)) {
        fire(focused, On.Click)
      }
    }
  }

  /**
   * Ends a press without a click, takes the pointer off every node and lets go of a finger,
   * as when the window loses the focus.
   */
  leave(): void {
    this.isIn = false
    this.finger = -1
    this.touched = null
    this.caught = null
    this.ui.routing.dragged = null
    this.hold(null)
    this.hover(null)
  }

  /**
   * Takes the pointer, a press, a drag, a glide and the focus off a node that is to show something
   * else, and off all that is in it. A press ends without a click.
   *
   * @param row - the node.
   * @param view - what gets the focus in place of the node, or the nearest node it is in that can.
   * @internal
   */
  drop(row: UiNode, view: UiNode): void {
    const { routing } = this.ui
    if (holds(row, routing.dragged)) {
      routing.dragged = null
      this.finger = -1
    }
    if (holds(row, routing.gliding)) {
      routing.rest()
    }
    if (holds(row, routing.held)) {
      this.hold(null)
    }
    if (holds(row, routing.over)) {
      this.hover(null)
    }
    if (holds(row, routing.focused)) {
      this.focus.take(view)
    }
  }

  // The finger moved. It drags, or it is not far enough from where it landed, or nothing
  // there wants the drag: then it is a pointer still, and may drag something further on.
  private pull(px: f64, py: f64): void {
    const { event, ui } = this
    const { routing } = ui
    const { dragged } = routing
    if (dragged !== null) {
      this.dragTo(dragged, px, py, ACTION_MOVE)
      return
    }
    const slop = TOUCH_SLOP * ui.scale
    if (Math.abs(px - this.fromX) >= slop || Math.abs(py - this.fromY) >= slop) {
      this.drag(px, py, ACTION_PRESS)
      let at = this.touched
      while (at !== null) {
        const input = at.input
        const wants: Handler | null = input?.drag ?? null
        if (wants !== null && keeps(event, wants)) {
          this.hold(null)
          this.hover(null)
          routing.dragged = at
          if (!isNode(at, this.caught)) {
            routing.pace.forget()
          }
          this.fromX = px
          this.fromY = py
          return
        }
        // A finger on a field scrolls what is around it. Only a mouse selects by a drag.
        if (input !== null && input.move !== null && input.text === null) {
          if (this.caught !== null) {
            // It stopped the glide, and now it is for this node after all.
            this.caught = null
            this.pointer(this.fromX, this.fromY, MOUSE_LEFT, 0, ACTION_PRESS)
          }
          break
        }
        at = at.parent
      }
    }
    if (this.caught === null) {
      this.pointer(px, py, MOUSE_NONE, 0, ACTION_MOVE)
    }
  }

  // Fills the event for a step of a drag.
  private drag(px: f64, py: f64, action: i32): void {
    const { event, ui } = this
    event.start(action)
    event.modifiers = 0
    event.x = px / ui.scale
    event.y = py / ui.scale
    event.dragX = (px - this.fromX) / ui.scale
    event.dragY = (py - this.fromY) / ui.scale
  }

  // The node that took a drag has all of it, so passing it on does nothing.
  private dragTo(n: UiNode, px: f64, py: f64, action: i32): void {
    this.drag(px, py, action)
    this.fromX = px
    this.fromY = py
    const h = handlerOf(n, On.Drag)
    if (h !== null) {
      h.fire()
    }
  }

  private capture(over: UiNode | null): void {
    const at = pressedAt(over)
    this.hold(at)
    if (this.finger >= 0 && isField(at)) {
      // The finger may be about to scroll. If it does not, `touch` does the rest when it lifts.
      return
    }
    this.begin(over, at)
  }

  // Gives the focus to what is under the pointer, and the press to the node that takes it.
  private begin(over: UiNode | null, at: UiNode | null): void {
    this.focus.take(over)
    fire(at, On.Down)
  }

  private hover(n: UiNode | null): void {
    const { routing } = this.ui
    const before = routing.over
    if (isNode(before, n)) {
      return
    }
    routing.over = n
    this.mark(before, n, false)
  }

  private hold(n: UiNode | null): void {
    const { routing } = this.ui
    const before = routing.held
    if (isNode(before, n)) {
      return
    }
    routing.held = n
    this.mark(before, n, true)
  }

  // Tells the nodes the pointer or a press left, and the ones it is on now: `n` and all it
  // is in. In one batch, so that an effect sees every signal as it ends up.
  private mark(before: UiNode | null, n: UiNode | null, isPress: boolean): void {
    const { rt } = this.ui
    rt.begin()
    let left = before
    while (left !== null) {
      const states = statesOf(left)
      if (states !== null && !holds(left, n)) {
        const was = isPress ? states.pressed : states.hovered
        was.set(false)
      }
      left = left.parent
    }
    let at = n
    while (at !== null) {
      const states = statesOf(at)
      if (states !== null) {
        const now = isPress ? states.pressed : states.hovered
        now.set(true)
      }
      at = at.parent
    }
    rt.end()
  }
}
