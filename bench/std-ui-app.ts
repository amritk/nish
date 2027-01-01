// The UI app runner (std/ui/app.ts) under an instruction count: a column of 16
// rows with a bound text, drawn by `UiApp.draw` with no window. A round draws
// four frames, as a loop that has work for one of them does: one after a
// signal is set and three with nothing dirty. One round in 16 first queues a
// key press, whose handler sets the column's gap, so the read of the runner's
// input is counted with the frame that takes it. The painter walks the nodes
// the frame lays out and draws nothing. It prints a sum over those nodes and the
// redraws that were asked for.
import { gfxTakeRedraw } from "nish/gfx/clock"
import { gfxPushInput } from "nish/gfx/input"
import { Rt, Signal, Store, TextBuf, signal } from "nish/signals"
import { ACTION_PRESS, EVENT_KEY, TermEvent } from "nish/term"
import { UiApp } from "nish/ui/app"
import { makeUi, Ui, UiError } from "nish/ui/node"

/** Rows in the column. */
const ROWS: i32 = 16

/** One row's own state. */
class Row {
  count: Signal<i32>

  constructor(rt: Rt, index: i32) {
    this.count = signal(rt, index)
  }
}

/** Where the bridge finds the one store. */
const STORE = new Array<Store<Row> | null>(1)

/** Where the key handler finds the column's gap. */
const GAP = new Array<Signal<i32> | null>(1)

/** The painter's running sum. */
const SEEN = new Array<i32>(1)

const update = (_rt: Rt, node: i32): boolean => {
  const s = STORE[0]
  return s === null ? false : s.update(node)
}

const label = (r: Row, out: TextBuf): void => {
  out.str("row ")
  out.i32(r.count.get())
}

const paint = (ui: Ui): void => {
  let sum = SEEN[0]
  for (const node of ui.dirty.laidOut) {
    sum = (sum * 3 + node.fontPx + node.gapPx) & 16777215
  }
  SEEN[0] = sum
}

const press = (event: TermEvent): void => {
  const gap = GAP[0]
  if (gap !== null && event.type === EVENT_KEY) {
    gap.set(event.key & 7)
  }
}

/** One round's four frames: the redraws asked for before them. */
const round = (app: UiApp, rows: Row[], k: i32): i32 => {
  if ((k & 15) === 0) {
    gfxPushInput(EVENT_KEY, k >> 4, 0, 0, ACTION_PRESS, 0, 0)
  }
  const at: i32 = k & 15
  rows[at].count.set(k)
  const asked: i32 = gfxTakeRedraw() ? 1 : 0
  for (let i: i32 = 0; i < 4; i++) {
    app.draw()
  }
  return asked
}

export const main = (): i32 => {
  const n: i32 = 5000 // bench:n
  const rt = new Rt()
  const s = new Store<Row>(rt, rt.addStore(update))
  STORE[0] = s
  const ui = makeUi(rt)
  const gap = signal(rt, 1)
  GAP[0] = gap
  const page = ui.column().bindGap(gap.ref)
  const rows: Row[] = []
  for (let i: i32 = 0; i < ROWS; i++) {
    const row = new Row(rt, i)
    rows.push(row)
    page.child(ui.text("").bindText(s.computedStr(row, label)))
  }
  const app = new UiApp(ui)
  app.painter = paint
  app.onEvent = press
  app.draw()
  let asked: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    asked = asked + round(app, rows, k)
  }
  if (page.error !== UiError.None) {
    panic("std-ui-app: a setter was refused")
  }
  if (!rt.close()) {
    panic("std-ui-app: the runtime did not close")
  }
  console.log(`${SEEN[0]} ${asked}`)
  return 0
}
