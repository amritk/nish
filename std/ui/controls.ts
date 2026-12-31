/**
 * `nish/ui/controls` — the basic controls: a button, a checkbox, a
 * toggle, a slider, a text and an image. Each is a `UiNode` like any other, with
 * looks and handlers already on it, and takes the setters of `nish/ui/node`.
 *
 * **The looks come from the theme** of the tree, `Ui.theme`, so one `set` there
 * changes every control in the next frame. The colours, the padding of a button, the
 * font size and the corners follow it. A plain setter for one of those, such as
 * `background`, lasts until the look it replaced changes, and a bind setter, such as
 * `bindBackground`, replaces the control's own for good.
 *
 * A control has no state of its own. The checkbox, the toggle and the slider are
 * given the signal they show and write, and whatever else reads that signal
 * follows. All of them work by the pointer and by the keyboard: Tab goes to the
 * next one, Enter and Space do what a click does, and the arrow keys move a slider.
 *
 * What a control binds and handles belongs to the scope or effect that made it, as a
 * binding of `nish/ui/node` does. When that ends, the control stays as it last looked
 * and no longer does anything of its own. The handler you give to `onClick` belongs to
 * the scope that made the handler, so a button may outlive its looks and still click.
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

import { Ref, Rt, Signal, Store } from "../signals"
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
import { Theme } from "./theme"

// The steps of the spacing scale that a button has at its sides, and above and below.
const PAD_X: i32 = 5
const PAD_Y: i32 = 3

// The shapes, which are the same in every theme. A round one has corners a pixel short
// of half its side, so that the outermost pixels at its middle, and those of a ring
// round it, are wholly covered.
const CHECK_SIZE: i32 = 18
const MARK_SIZE: i32 = 10
const MARK_CORNER: i32 = 2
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
  readonly theme: Signal<Theme>
  readonly states: NodeStates | null
  readonly on: Signal<boolean> | null
  readonly slide: Slide | null
  // What a shared look reads. No control has a use for it.
  readonly look: Look

  constructor(
    theme: Signal<Theme>,
    states: NodeStates | null,
    on: Signal<boolean> | null,
    slide: Slide | null,
    look: Look = Look.Ink
  ) {
    this.theme = theme
    this.states = states
    this.on = on
    this.slide = slide
    this.look = look
  }

  // Whether a checkbox or a toggle is on.
  isOn(): boolean {
    return this.on?.get() ?? false
  }
}

const faceOf = (c: Control): i32 => {
  const { primary, primaryHover, primaryPressed } = c.theme.get()
  if (c.states?.pressed.get() ?? false) {
    return primaryPressed
  }
  return (c.states?.hovered.get() ?? false) ? primaryHover : primary
}

// What a control takes from the theme and nothing else. One function reads them all, because
// each more is another that every update of a graph chooses from.
enum Look {
  Ink,
  Accent,
  OnAccent,
  Edge,
  Paper,
  Size,
  PadX,
  PadY,
  Corner,
  SmallCorner,
}

const lookOf = (c: Control): i32 => {
  const theme = c.theme.get()
  switch (c.look) {
    case Look.Ink:
      return theme.onSurface
    case Look.Accent:
      return theme.primary
    case Look.OnAccent:
      return theme.onPrimary
    case Look.Edge:
      return theme.border
    case Look.Paper:
      return theme.surface
    case Look.Size:
      return theme.fontSizeMd
    case Look.PadX:
      return theme.spacing(PAD_X)
    case Look.PadY:
      return theme.spacing(PAD_Y)
    case Look.Corner:
      return theme.radiusMd
    default:
      return theme.radiusSm
  }
}

// The controls of a tree share these, so a new theme works each out once, and runs only the
// bindings of the ones that changed.
class Looks {
  readonly ink: Ref<i32>
  readonly accent: Ref<i32>
  readonly onAccent: Ref<i32>
  readonly edge: Ref<i32>
  readonly paper: Ref<i32>
  readonly size: Ref<i32>
  readonly padX: Ref<i32>
  readonly padY: Ref<i32>
  readonly corner: Ref<i32>
  readonly smallCorner: Ref<i32>

  constructor(made: Store<Control>, theme: Signal<Theme>) {
    const read = (look: Look): Ref<i32> =>
      made.computedI32(new Control(theme, null, null, null, look), lookOf)
    this.ink = read(Look.Ink)
    this.accent = read(Look.Accent)
    this.onAccent = read(Look.OnAccent)
    this.edge = read(Look.Edge)
    this.paper = read(Look.Paper)
    this.size = read(Look.Size)
    this.padX = read(Look.PadX)
    this.padY = read(Look.PadY)
    this.corner = read(Look.Corner)
    this.smallCorner = read(Look.SmallCorner)
  }
}

const flip = (c: Control): void => {
  const { on } = c
  if (on !== null) {
    on.set(!on.peek())
  }
}

const markOf = (c: Control): f64 => (c.isOn() ? 1 : 0)

const checkFace = (c: Control): i32 => {
  const { primary, surface } = c.theme.get()
  return c.isOn() ? primary : surface
}

const edgeFace = (c: Control): i32 => {
  const { border, primary } = c.theme.get()
  return c.isOn() ? primary : border
}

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
      // The node around the slider may have a use for it.
      s.node.ui.event.pass()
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
  private shared: Looks | null = null

  /** @internal */
  constructor(ui: Ui) {
    const { rt } = ui
    this.ui = ui
    this.made = new Store<Control>(rt, rt.addStore(updateControls))
  }

  /**
   * Makes a node that shows a text in the colour and size the theme has for one.
   *
   * @param s - the text.
   * @returns the node, which is in no tree yet.
   */
  text(s: string): UiNode {
    const looks = this.looks()
    return this.ui.text(s).bindColor(looks.ink).bindFontSize(looks.size)
  }

  /**
   * Makes a button. It does nothing until it has an `onClick`.
   *
   * @param label - what it says. Pass `""` when `bindText` follows.
   * @returns the node, which is in no tree yet.
   */
  button(label: string): UiNode {
    const { made, ui } = this
    const looks = this.looks()
    const n = ui.text(label)
    const c = new Control(ui.theme(), n.states(), null, null)
    return n
      .tabIndex(0)
      .bindPaddingLeft(looks.padX)
      .bindPaddingRight(looks.padX)
      .bindPaddingTop(looks.padY)
      .bindPaddingBottom(looks.padY)
      .bindFontSize(looks.size)
      .bindColor(looks.onAccent)
      .bindRounded(looks.corner)
      .bindBackground(made.computedI32(c, faceOf))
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
    const looks = this.looks()
    const c = new Control(ui.theme(), null, on, null)
    const mark = ui
      .row()
      .width(MARK_SIZE)
      .height(MARK_SIZE)
      .rounded(MARK_CORNER)
      .bindBackground(looks.onAccent)
      .bindOpacity(made.computedF64(c, markOf))
    return this.flips(on, c)
      .width(CHECK_SIZE)
      .height(CHECK_SIZE)
      .border(2)
      .bindRounded(looks.smallCorner)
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
    const c = new Control(ui.theme(), null, on, null)
    const knob = ui
      .row()
      .width(TOGGLE_KNOB)
      .height(TOGGLE_KNOB)
      .rounded(TOGGLE_KNOB / 2 - 1)
      .bindBackground(this.looks().paper)
    return this.flips(on, c)
      .width(TOGGLE_WIDTH)
      .height(TOGGLE_HEIGHT)
      .padding(2)
      .rounded(TOGGLE_HEIGHT / 2 - 1)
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
    const looks = this.looks()
    const line = ui
      .row()
      .height(TRACK)
      .basis(0)
      .rounded(TRACK / 2)
      .bindBackground(looks.accent)
    const rest = ui
      .row()
      .height(TRACK)
      .basis(0)
      .rounded(TRACK / 2)
      .bindBackground(looks.edge)
    const c = new Control(ui.theme(), null, null, new Slide(value, n, line, rest, min, max, step))
    line.bindGrow(made.computedF64(c, before))
    rest.bindGrow(made.computedF64(c, after))
    const knob = ui
      .row()
      .width(KNOB)
      .height(KNOB)
      .shrink(0)
      .rounded(KNOB / 2 - 1)
      .bindBackground(looks.accent)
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

  // In no scope of the program, because the controls of every scope read them.
  private looks(): Looks {
    const had = this.shared
    if (had !== null && had.ink.live()) {
      return had
    }
    const { made, ui } = this
    const theme = ui.theme()
    const owner = ui.enterOwner()
    const looks = new Looks(made, theme)
    if (owner !== null) {
      owner.leave()
    }
    this.shared = looks
    return looks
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
