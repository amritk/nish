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
 * window that `Ui.viewport` gave.
 *
 * **One handler gets each event**: that of the nearest node, from the one found
 * upwards, that has a handler for it.
 *
 * **The left button captures.** Until it comes up, moves and other buttons go to the
 * node that took the press, wherever the pointer is. The click follows when the button
 * comes up over that node or something in it.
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
  /** How far the wheel moved to the right, in the pixels of `UiNode.x`. 0 for other events. */
  wheelX: f64 = 0
  /** How far the wheel moved down. */
  wheelY: f64 = 0

  /** Clears what the last event left, but for where the pointer is and the modifiers. @internal */
  start(action: i32): void {
    this.action = action
    this.button = MOUSE_NONE
    this.key = 0
    this.code = 0
    this.wheelX = 0
    this.wheelY = 0
  }
}

/** What the pointer and the keyboard do to one node, to bind its looks to. */
export class NodeStates {
  /** Whether the pointer is over the node or something in it, as of the last pointer event. */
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
  states: NodeStates | null = null
  /** Whether the pointer goes through the node and all that is in it. */
  isThrough: boolean = false
  /** Whether `tabIndex` was called. Without it, a handler decides whether the node takes the focus. */
  hasTab: boolean = false
  tab: i32 = 0
}

/** Which nodes the devices are on. A `Ui` has it, so that `UiNode.states` can start right. @internal */
export class Routing {
  /** Whether any node wants events. */
  isUsed: boolean = false
  over: UiNode | null = null
  held: UiNode | null = null
  focused: UiNode | null = null
}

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
    default:
      return input.wheel
  }
}

// Calls the handler of the nearest node from `n` upwards that has one.
const fire = (n: UiNode | null, on: On): void => {
  let at = n
  while (at !== null) {
    const h = handlerOf(at, on)
    if (h !== null) {
      h.fire()
      return
    }
    at = at.parent
  }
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
  // Where the pointer was last, unless it has left.
  private lastX: f64 = 0
  private lastY: f64 = 0
  private isIn: boolean = false

  /**
   * Starts with the pointer over nothing and the focus nowhere. Make one for each `Ui`.
   *
   * @param ui - the tree.
   */
  constructor(ui: Ui) {
    this.ui = ui
    this.event = ui.event
    this.focus = new Focus(ui)
  }

  /**
   * Finds what is under a point.
   *
   * @param px - the device pixels from the left edge of the picture.
   * @param py - the device pixels from the top edge of the picture.
   * @returns the node that is drawn last there, or `null`.
   */
  hit(px: f64, py: f64): UiNode | null {
    const { ui, order } = this
    const { scale, windowW, windowH } = ui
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
        if (x >= left && y >= top && x < left + n.w() && y < top + n.h() && !isThrough(n)) {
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
    const { focused } = ui.routing
    if (focused !== null && isDrawn(focused)) {
      fire(focused, On.Key)
      if (!isNode(ui.routing.focused, focused)) {
        return
      }
    }
    if ((modifiers & (MOD_CTRL | MOD_ALT | MOD_SUPER)) !== 0) {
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
      if (focused !== null && isDrawn(focused)) {
        fire(focused, On.Click)
      }
    }
  }

  /** Ends a press without a click, and takes the pointer off every node, as when the window loses the focus. */
  leave(): void {
    this.isIn = false
    this.hold(null)
    this.hover(null)
  }

  private capture(over: UiNode | null): void {
    const at = pressedAt(over)
    this.hold(at)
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
