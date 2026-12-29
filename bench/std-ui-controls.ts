// The controls and the input that reaches them (std/ui/controls.ts,
// std/ui/events.ts and std/ui/focus.ts) under an instruction count: a page of 8
// rows, each a label, a checkbox, a toggle, a slider and a button. A round is what
// a person does to one row: the pointer moves over its checkbox and clicks it,
// moves to the slider and drags it, then Tab moves the focus and Space activates
// what has it. A frame follows the click and the keys, so the looks the signals
// change are marked and the ring is placed. It prints a sum over the signals and
// the nodes the frames marked.
import { Rt, Signal, signal, Store } from "nish/signals"
import { ACTION_MOVE, ACTION_PRESS, ACTION_RELEASE, KEY_SPACE, KEY_TAB, MOUSE_LEFT } from "nish/term"
import { Controls, makeControls } from "nish/ui/controls"
import { Input } from "nish/ui/events"
import { makeUi, Ui, UiError, UiNode } from "nish/ui/node"

/** Rows on the page. */
const ROWS: i32 = 8

const LOW: f64 = 0.0
const HIGH: f64 = 1.0
const STEP: f64 = 0.1

/** What the buttons count. */
class Tally {
  clicks: i32 = 0
}

/** Where the bridge finds the one store. */
const STORE = new Array<Store<Tally> | null>(1)

const update = (_rt: Rt, node: i32): boolean => STORE[0]?.update(node) ?? false

const click = (t: Tally): void => {
  t.clicks = (t.clicks + 1) & 65535
}

/** One row's signals, and the controls the pointer goes to. */
class Row {
  done: Signal<boolean>
  loud: Signal<boolean>
  level: Signal<f64>
  box: UiNode
  slider: UiNode
  node: UiNode

  constructor(rt: Rt, ui: Ui, make: Controls, store: Store<Tally>, tally: Tally) {
    this.done = signal(rt, false)
    this.loud = signal(rt, true)
    this.level = signal(rt, LOW)
    this.box = make.checkbox(this.done)
    this.slider = make.slider(this.level, LOW, HIGH, STEP)
    this.node = ui
      .row()
      .gap(8)
      .itemsCenter()
      .child(make.text("row"))
      .child(this.box)
      .child(make.toggle(this.loud))
      .child(this.slider)
      .child(make.button("reset").onClick(store.handler(tally, click)))
  }
}

/** The middle of a node, `part` of the way along it. */
const pointAt = (input: Input, n: UiNode, part: f64, button: i32, action: i32): void => {
  input.pointer(n.x() + n.w() * part, n.y() + n.h() * 0.5, button, 0, action)
}

const round = (ui: Ui, input: Input, row: Row, k: i32): i32 => {
  pointAt(input, row.box, 0.5, 0, ACTION_MOVE)
  pointAt(input, row.box, 0.5, MOUSE_LEFT, ACTION_PRESS)
  pointAt(input, row.box, 0.5, MOUSE_LEFT, ACTION_RELEASE)
  ui.dirty.frame()
  let marked: i32 = ui.dirty.laidOut.length
  pointAt(input, row.slider, 0.2, MOUSE_LEFT, ACTION_PRESS)
  pointAt(input, row.slider, toF64(k & 15) / 16.0, MOUSE_LEFT, ACTION_MOVE)
  pointAt(input, row.slider, toF64(k & 15) / 16.0, MOUSE_LEFT, ACTION_RELEASE)
  input.key(KEY_TAB, 0, 0, ACTION_PRESS)
  input.key(KEY_SPACE, 0, 0, ACTION_PRESS)
  ui.dirty.frame()
  marked = marked + ui.dirty.laidOut.length
  if (input.focus.place()) {
    ui.dirty.frame()
  }
  const on: i32 = (row.done.get() ? 1 : 0) + (row.loud.get() ? 2 : 0)
  return on + marked + toI32(row.level.get() * 10.0) * 4
}

export const main = (): i32 => {
  const n: i32 = 4000 // bench:n
  const rt = new Rt()
  const store = new Store<Tally>(rt, rt.addStore(update))
  STORE[0] = store
  const ui = makeUi(rt)
  const make = makeControls(ui)
  const input = new Input(ui)
  const tally = new Tally()
  ui.viewport(640, 480, 1.0)
  const page = ui.column().gap(8).padding(16)
  const rows: Row[] = []
  for (let i: i32 = 0; i < ROWS; i++) {
    const row = new Row(rt, ui, make, store, tally)
    rows.push(row)
    page.child(row.node)
  }
  ui.dirty.frame()
  let sum: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    const at: i32 = (k * 5) & 7
    if (at >= 0 && at < rows.length) {
      sum = (sum * 3 + round(ui, input, rows[at], k)) & 16777215
    }
  }
  if (page.error !== UiError.None) {
    panic("std-ui-controls: a setter was refused")
  }
  if (!rt.close()) {
    panic("std-ui-controls: the runtime did not close")
  }
  console.log(`${sum} ${tally.clicks}`)
  return 0
}
