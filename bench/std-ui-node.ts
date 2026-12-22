// Headless UI bindings (std/ui/node.ts, std/ui/dirty.ts) under an instruction
// count: a page of 64 rows, each a fixed box that holds a label with a bound
// text and a swatch with a bound colour and opacity, under one bound gap. A
// round writes one row's count, writes it again unchanged, swaps the theme's
// colour, and draws a frame; one round in 16 also changes the gap and flips the
// opacity. So a change to a binding's run, the walk up to the nearest fixed box
// or the two queues shows here. A setter that stops comparing does not: the
// signal drops the repeated write before a binding runs. It prints a sum over
// the nodes each frame redid.
import { Rt, Signal, Store, TextBuf, signal } from "nish/signals"
import { Dirty } from "nish/ui/dirty"
import { makeUi, Ui, UiError, UiNode } from "nish/ui/node"

/** Rows in the page. */
const ROWS: i32 = 64

/** The opacity every second change of it sets. */
const FADED: f64 = 0.5
/** The opacity the others set. */
const SOLID: f64 = 1.0

/** What every row reads. */
class Theme {
  accent: Signal<i32>
  alpha: Signal<f64>
  gap: Signal<i32>

  constructor(rt: Rt) {
    this.accent = signal(rt, 0x336699)
    this.alpha = signal(rt, SOLID)
    this.gap = signal(rt, 4)
  }
}

/** One row's own state. */
class Row {
  count: Signal<i32>

  constructor(rt: Rt, index: i32) {
    this.count = signal(rt, index)
  }
}

/** Where the bridge finds the one store. */
const STORE = new Array<Store<Row> | null>(1)

/** How many redraws were asked for. */
const ASKED = new Array<i32>(1)

const update = (_rt: Rt, node: i32): boolean => {
  const s = STORE[0]
  return s === null ? false : s.update(node)
}

const label = (r: Row, out: TextBuf): void => {
  out.str("row ")
  out.i32(r.count.get())
}

const ask = (_dirty: Dirty): void => {
  ASKED[0] = (ASKED[0] + 1) & 16777215
}

const makeRow = (ui: Ui, s: Store<Row>, theme: Theme, row: Row): UiNode => {
  const text = ui.text("").bindText(s.computedStr(row, label))
  const swatch = ui.row().width(8).height(8).bindBackground(theme.accent.ref).bindOpacity(theme.alpha.ref)
  return ui.row().width(200).height(20).padding(2).child(text).child(swatch)
}

const round = (theme: Theme, rows: Row[], k: i32): void => {
  const at: i32 = (k * 7) & 63
  const one = rows[at]
  one.count.set(k)
  one.count.set(k)
  theme.accent.set(k & 1023)
  if ((k & 15) === 0) {
    theme.gap.set((k >> 4) & 7)
    theme.alpha.set((k & 16) === 0 ? SOLID : FADED)
  }
}

export const main = (): i32 => {
  const n: i32 = 2000 // bench:n
  const rt = new Rt()
  const s = new Store<Row>(rt, rt.addStore(update))
  STORE[0] = s
  const ui = makeUi(rt)
  const theme = new Theme(rt)
  const page = ui.column().bindGap(theme.gap.ref)
  const rows: Row[] = []
  for (let i: i32 = 0; i < ROWS; i++) {
    const row = new Row(rt, i)
    rows.push(row)
    page.child(makeRow(ui, s, theme, row))
  }
  ui.dirty.frame()
  ui.dirty.requestRedraw = ask
  let sum: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    round(theme, rows, k)
    ui.dirty.frame()
    sum = (sum * 3 + ui.dirty.laidOut.length * 5 + ui.dirty.painted.length) & 16777215
  }
  if (page.error !== UiError.None) {
    panic("std-ui-node: a setter was refused")
  }
  if (!rt.close()) {
    panic("std-ui-node: the runtime did not close")
  }
  console.log(`${sum} ${ASKED[0]}`)
  return 0
}
