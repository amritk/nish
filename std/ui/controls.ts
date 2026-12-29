/**
 * `nish/ui/controls` — the basic controls: a button, a checkbox, a
 * toggle, a slider, a text and an image. Each is a `UiNode` like any other, with
 * looks and handlers already on it, and takes the setters of `nish/ui/node`. A look
 * that follows a signal is the exception: the background of a button, a checkbox and
 * a toggle, and the colour of a checkbox. A plain `background` there lasts until the
 * signal changes, and a `bindBackground` replaces the control's own.
 *
 * A control has no state of its own. The checkbox, the toggle and the slider are
 * given the signal they show and write, and whatever else reads that signal
 * follows. All of them work by the pointer and by the keyboard: Tab goes to the
 * next one, Enter and Space do what a click does, and the arrow keys move a slider.
 *
 * What a control binds and handles belongs to the scope or effect that made it, as a
 * binding of `nish/ui/node` does. When that ends, the control stays as it last looked
 * and no longer takes a click.
 *
 *     import { Rt, signal } from "nish/signals"
 *     import { makeControls } from "nish/ui/controls"
 *     import { Input } from "nish/ui/events"
 *     import { makeUi } from "nish/ui/node"
 *
 *     const HALF: f64 = 0.5
 *
 *     export const main = (): i32 => {
 *       const rt = new Rt()
 *       const ui = makeUi(rt)
 *       const make = makeControls(ui)
 *       const isLoud = signal(rt, false)
 *       const volume = signal(rt, HALF)
 *       const page = ui.column().gap(8).padding(16)
 *       page.child(make.checkbox(isLoud)).child(make.slider(volume, 0, 1, 0.1))
 *       const input = new Input(ui)
 *       ui.dirty.frame()
 *       input.press(20, 20)
 *       input.release(20, 20)
 *       console.log(isLoud.get()) // true
 *       return volume.get() > 0 ? 0 : 1
 *     }
 */

import { Rt, Signal, Store } from "../signals"
import {
  KEY_DOWN,
  KEY_END,
  KEY_HOME,
  KEY_LEFT,
  KEY_PAGE_DOWN,
  KEY_PAGE_UP,
  KEY_RIGHT,
  KEY_UP,
  MOUSE_LEFT,
} from "../term"
import { Picture } from "./display-list"
import { NodeStates, isNode } from "./events"
import { Ui, UiNode } from "./node"

// The looks, until a theme holds them.
const FACE: i32 = 0xe5e7eb
const FACE_HOVERED: i32 = 0xd1d5db
const FACE_PRESSED: i32 = 0x9ca3af
const INK: i32 = 0x111827
const EDGE: i32 = 0x6b7280
const PAPER: i32 = 0xffffff
const ACCENT: i32 = 0x2563eb

const CHECK_SIZE: i32 = 18
const MARK_SIZE: i32 = 10
const TOGGLE_WIDTH: i32 = 36
const TOGGLE_HEIGHT: i32 = 20
const TOGGLE_KNOB: i32 = 16
const SLIDER_WIDTH: i32 = 160
const SLIDER_HEIGHT: i32 = 20
const TRACK: i32 = 4
const KNOB: i32 = 16

// The parts of a slider with no step that one press of an arrow key moves over.
const PARTS: f64 = 100

// How far from a whole step still counts as on it, for steps such as 0.1 that no f64 is.
const SLACK: f64 = 0.001
// The steps of a slider that Page Up and Page Down move over.
const PAGE: f64 = 10

/** A slider: the numbers it goes over, and the signal it moves. */
class Slide {
  readonly value: Signal<f64>
  readonly node: UiNode
  /** The parts of the line on both sides of the knob, which share the room it moves in. */
  readonly line: UiNode
  readonly rest: UiNode
  readonly min: f64
  readonly max: f64
  readonly step: f64

  constructor(value: Signal<f64>, node: UiNode, line: UiNode, rest: UiNode, min: f64, max: f64, step: f64) {
    this.value = value
    this.node = node
    this.line = line
    this.rest = rest
    this.min = min
    this.max = max
    // `max` counts as a step, so a longer one than the range is the range. An infinite one would make NaN.
    this.step = step > max - min ? max - min : step
  }

  // The number a slider can be at that is nearest to `v`. NaN counts as the lowest.
  near(v: f64): f64 {
    const { min, max, step } = this
    if (!(v > min && max > min)) {
      return min
    }
    const at = step > 0 ? min + Math.round((v - min) / step) * step : v
    // `max` counts as a step, and with a range of no whole steps it can be the nearer one.
    return at > max || max - v < Math.abs(v - at) ? max : at
  }

  // How far along the value is, from 0 to 1. The app may have set any number.
  share(): f64 {
    const { min, max } = this
    const part = (this.value.get() - min) / (max - min)
    return part > 0 ? Math.min(part, 1) : 0
  }

  by(steps: f64): void {
    const { min, max, step, value } = this
    // From inside the slider, so that the first press shows.
    const from = value.peek()
    const at = from > min ? Math.min(from, max) : min
    if (!(step > 0)) {
      value.set(this.near(at + (steps * (max - min)) / PARTS))
      return
    }
    // From between two whole steps, the first one goes to the nearer whole step that way.
    const part = (at - min) / step
    const whole = steps > 0 ? Math.floor(part + SLACK) : Math.ceil(part - SLACK)
    value.set(this.near(min + (whole + steps) * step))
  }
}

// What one control shows. All the kinds are one class, so that they need one `Store`
// between them: each more is another function that every update of a graph chooses from.
class Control {
  readonly states: NodeStates | null
  readonly on: Signal<boolean> | null
  readonly slide: Slide | null

  constructor(states: NodeStates | null, on: Signal<boolean> | null, slide: Slide | null) {
    this.states = states
    this.on = on
    this.slide = slide
  }

  // Whether a checkbox or a toggle is on.
  isOn(): boolean {
    return this.on?.get() ?? false
  }
}

const faceOf = (c: Control): i32 => {
  if (c.states?.pressed.get() ?? false) {
    return FACE_PRESSED
  }
  return (c.states?.hovered.get() ?? false) ? FACE_HOVERED : FACE
}

const flip = (c: Control): void => {
  const { on } = c
  if (on !== null) {
    on.set(!on.peek())
  }
}

const markOf = (c: Control): f64 => (c.isOn() ? 1 : 0)

const checkFace = (c: Control): i32 => (c.isOn() ? ACCENT : PAPER)

const edgeFace = (c: Control): i32 => (c.isOn() ? ACCENT : EDGE)

const knobLeft = (c: Control): i32 => (c.isOn() ? TOGGLE_WIDTH - TOGGLE_KNOB - 4 : 0)

const before = (c: Control): f64 => c.slide?.share() ?? 0

const after = (c: Control): f64 => 1 - before(c)

// The middle of the knob goes to the pointer. The lines on both sides of the knob share the
// room, and a gap of the slider is on both sides too.
const dragTo = (s: Slide): void => {
  const { line, min, max, node, rest, value } = s
  const { event } = node.ui
  const room = line.w() + rest.w()
  if (room <= 0) {
    return
  }
  const middle = (rest.x() - line.x() - line.w()) / 2
  const part = (event.x - line.x() - middle) / room
  value.set(s.near(min + part * (max - min)))
}

const grab = (c: Control): void => {
  const { slide } = c
  if (slide !== null && slide.node.ui.event.button === MOUSE_LEFT) {
    dragTo(slide)
  }
}

// `onPointerMove` also runs when the pointer passes over with no button down.
const drag = (c: Control): void => {
  const { slide } = c
  if (slide !== null && isNode(slide.node.ui.routing.held, slide.node)) {
    dragTo(slide)
  }
}

const steer = (c: Control): void => {
  const s = c.slide
  if (s === null) {
    return
  }
  const { max, min, value } = s
  switch (s.node.ui.event.key) {
    case KEY_LEFT:
    case KEY_DOWN:
      s.by(-1)
      break
    case KEY_RIGHT:
    case KEY_UP:
      s.by(1)
      break
    case KEY_PAGE_DOWN:
      s.by(-PAGE)
      break
    case KEY_PAGE_UP:
      s.by(PAGE)
      break
    case KEY_HOME:
      value.set(min)
      break
    case KEY_END:
      value.set(s.near(max))
      break
    default:
      break
  }
}

const ignore = (_c: Control): void => {
  // A slider takes its own click, or the end of a drag would click a node around it.
}

/** Makes the controls of one `Ui`. Get it from `makeControls`. */
export class Controls {
  /** The tree the controls are for. */
  readonly ui: Ui
  /** @internal */
  readonly made: Store<Control>
  /** The controls made before these, for another `Ui`. @internal */
  before: Controls | null = null

  /** @internal */
  constructor(ui: Ui) {
    const { rt } = ui
    this.ui = ui
    this.made = new Store<Control>(rt, rt.addStore(updateControls))
  }

  /**
   * Makes a node that shows a text: the same as `Ui.text`.
   *
   * @param s - the text.
   * @returns the node, which is in no tree yet.
   */
  text(s: string): UiNode {
    return this.ui.text(s)
  }

  /**
   * Makes a button. It does nothing until it has an `onClick`.
   *
   * @param label - what it says. Pass `""` when `bindText` follows.
   * @returns the node, which is in no tree yet.
   */
  button(label: string): UiNode {
    const n = this.ui.text(label).paddingLeft(12).paddingRight(12).paddingTop(6).paddingBottom(6)
    const c = new Control(n.states(), null, null)
    return n.color(INK).tabIndex(0).bindBackground(this.made.computedI32(c, faceOf))
  }

  /**
   * Makes a box that shows whether a signal is `true`. A click turns the signal over.
   * With an `onClick` of its own, the box shows the signal and the handler decides.
   *
   * @param on - the signal it shows and writes.
   * @returns the node, which is in no tree yet.
   */
  checkbox(on: Signal<boolean>): UiNode {
    const { made, ui } = this
    const c = new Control(null, on, null)
    const mark = ui
      .row()
      .width(MARK_SIZE)
      .height(MARK_SIZE)
      .background(PAPER)
      .bindOpacity(made.computedF64(c, markOf))
    return this.flips(on, c)
      .width(CHECK_SIZE)
      .height(CHECK_SIZE)
      .border(2)
      .bindColor(made.computedI32(c, edgeFace))
      .itemsCenter()
      .justifyCenter()
      .bindBackground(made.computedI32(c, checkFace))
      .child(mark)
  }

  /**
   * Makes a switch that shows whether a signal is `true`. It works as `checkbox` does.
   *
   * @param on - the signal it shows and writes.
   * @returns the node, which is in no tree yet.
   */
  toggle(on: Signal<boolean>): UiNode {
    const { made, ui } = this
    const c = new Control(null, on, null)
    const knob = ui.row().width(TOGGLE_KNOB).height(TOGGLE_KNOB).background(PAPER)
    return this.flips(on, c)
      .width(TOGGLE_WIDTH)
      .height(TOGGLE_HEIGHT)
      .padding(2)
      .bindBackground(made.computedI32(c, edgeFace))
      .child(knob.bindMarginLeft(made.computedI32(c, knobLeft)))
  }

  /**
   * Makes a knob on a line, that a drag, a press on the line and the arrow keys move.
   * Page Up and Page Down move it ten steps, Home and End to either end.
   *
   * The signal only gets numbers from `min` to `max` that are a whole number of steps
   * from `min`, or `max` itself. What the app writes to it stays as it is, and one
   * outside the slider is shown at the nearer end.
   *
   * @param value - the signal it shows and writes.
   * @param min - the number at the left end.
   * @param max - the number at the right end. Below `min`, the slider only gives `min`.
   * @param step - how far apart the numbers are. With 0 or less it stops anywhere,
   * and an arrow key moves it a hundredth of the way.
   * @returns the node, which is in no tree yet.
   */
  slider(value: Signal<f64>, min: f64, max: f64, step: f64): UiNode {
    const { made, ui } = this
    const n = ui.row().width(SLIDER_WIDTH).height(SLIDER_HEIGHT).itemsCenter()
    const line = ui.row().height(TRACK).basis(0).background(ACCENT)
    const rest = ui.row().height(TRACK).basis(0).background(FACE_PRESSED)
    const c = new Control(null, null, new Slide(value, n, line, rest, min, max, step))
    line.bindGrow(made.computedF64(c, before))
    rest.bindGrow(made.computedF64(c, after))
    const knob = ui.row().width(KNOB).height(KNOB).shrink(0).background(ACCENT)
    return n
      .onPointerDown(made.handler(c, grab))
      .onPointerMove(made.handler(c, drag))
      .onKey(made.handler(c, steer))
      .onClick(made.handler(c, ignore))
      .child(line)
      .child(knob)
      .child(rest)
  }

  /**
   * Makes a node that shows an image, in its own size until another is set.
   * `UiNode.fit` says what happens to an image of another shape than its node.
   *
   * @param rgba - the pixels, row by row from the top: the red, green, blue and alpha of
   * each. They are copied. Pixels that are missing are clear, and more are ignored.
   * @param w - the pixels across. A negative value counts as 0.
   * @param h - the pixels down. A negative value counts as 0.
   * @returns the node, which is in no tree yet.
   */
  image(rgba: u8[], w: i32, h: i32): UiNode {
    const n = this.ui.image(w, h)
    const pixels: u32[] = []
    // In f64, where the size of no image overflows.
    const most = toF64(n.naturalW) * toF64(n.naturalH)
    const last = toI32(rgba.length) - 4
    for (let i: i32 = 0; i <= last && toF64(pixels.length) < most; i += 4) {
      if (i >= 0 && i + 3 < toI32(rgba.length)) {
        const rgb = (toU32(rgba[i]) << 16) | (toU32(rgba[i + 1]) << 8) | toU32(rgba[i + 2])
        pixels.push((toU32(rgba[i + 3]) << 24) | rgb)
      }
    }
    n.picture = new Picture(pixels, n.naturalW, n.naturalH)
    return n
  }

  private flips(on: Signal<boolean>, c: Control): UiNode {
    return this.ui.row().bindChecked(on.ref).onClick(this.made.handler(c, flip))
  }
}

// An updater is a function without a context, so it finds its controls here by the graph
// that calls it, as `nish/ui/node` finds its `Ui`.
const LAST = new Array<Controls | null>(1)

// The one it finds goes first: a closed graph stays in the list, and each run of a control
// would otherwise pass every one closed since.
const ownerOf = (rt: Rt): Controls | null => {
  const first = LAST[0]
  let at = first
  let passed: Controls | null = null
  while (at !== null && at.ui.rt !== rt) {
    passed = at
    at = at.before
  }
  if (at !== null && passed !== null) {
    passed.before = at.before
    at.before = first
    LAST[0] = at
  }
  return at
}

const updateControls = (rt: Rt, n: i32): boolean => ownerOf(rt)?.made.update(n) ?? false

/**
 * The controls of a `Ui`, made at the first call.
 *
 * @param ui - the tree they are for.
 * @returns the controls: a second call with one `Ui` answers the same.
 */
export const makeControls = (ui: Ui): Controls => {
  const had = ownerOf(ui.rt)
  if (had !== null) {
    return had
  }
  const made = new Controls(ui)
  made.before = LAST[0]
  LAST[0] = made
  return made
}
