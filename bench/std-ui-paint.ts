// The UI painter (std/ui/paint.ts, display-list.ts and paint-cpu.ts) under an
// instruction count: a panel of 8 rows, each with a background,
// a border and a bound text, painted into a 160 by 120 picture with no window.
// A round recolours one row and redraws its rectangle, which is what a frame
// after a click costs. One round in 8 changes a row's text as well, so its ops
// are written again, and one in 64 moves the gap, so everything below the first
// row is redrawn. It prints a sum over the pixels under each redrawn row and the
// rectangles that were redrawn.
import { Rt, signal, Signal, Store, TextBuf } from "nish/signals"
import { makeUi, UiError, UiNode } from "nish/ui/node"
import { Paint } from "nish/ui/paint"
import { CpuPainter } from "nish/ui/paint-cpu"

/** Rows in the panel. */
const ROWS: i32 = 8

/** The picture's size. */
const WIDE: i32 = 160
const HIGH: i32 = 120

/** One row's own state. */
class Row {
  count: Signal<i32>
  ink: Signal<i32>

  constructor(rt: Rt, index: i32) {
    this.count = signal(rt, index)
    this.ink = signal(rt, 0x4060a0)
  }
}

/** Where the bridge finds the one store. */
const STORE = new Array<Store<Row> | null>(1)

const update = (_rt: Rt, node: i32): boolean => {
  const s = STORE[0]
  return s === null ? false : s.update(node)
}

const label = (r: Row, out: TextBuf): void => {
  out.str("row ")
  out.i32(r.count.get())
}

/** One round: a colour, sometimes a text or the gap, and the frame that shows it. */
const round = (page: UiNode, rows: Row[], k: i32): void => {
  const at: i32 = k & 7
  const row = rows[at]
  row.ink.set(0x4060a0 + ((k >> 3) & 15) * 4)
  if (at === 0) {
    row.count.set(k)
  }
  if ((k & 63) === 0) {
    page.gap(2 + ((k >> 6) & 1))
  }
}

export const main = (): i32 => {
  const n: i32 = 1000 // bench:n
  const rt = new Rt()
  const s = new Store<Row>(rt, rt.addStore(update))
  STORE[0] = s
  const ui = makeUi(rt)
  const page = ui.column().width(WIDE).height(HIGH).padding(4).gap(2).background(0xf0f0f0)
  const rows: Row[] = []
  for (let i: i32 = 0; i < ROWS; i++) {
    const row = new Row(rt, i)
    rows.push(row)
    const line = ui.text("").fontSize(8).padding(1).border(1).color(0x203040)
    page.child(line.bindBackground(row.ink.ref).bindText(s.computedStr(row, label)))
  }
  ui.viewport(WIDE, HIGH, 1)
  const paint = new Paint(ui)
  const painter = new CpuPainter()
  if (!painter.resize(WIDE, HIGH)) {
    panic("std-ui-paint: the picture was refused")
  }
  let sum: i32 = 0
  let redrawn: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    round(page, rows, k)
    ui.dirty.frame()
    paint.update(WIDE, HIGH)
    painter.repaint(paint)
    redrawn = redrawn + paint.damageCount
    sum = (sum * 3 + painter.pixel(80, 10 + (k & 7) * 14)) & 16777215
  }
  if (page.error !== UiError.None) {
    panic("std-ui-paint: a setter was refused")
  }
  if (!rt.close()) {
    panic("std-ui-paint: the runtime did not close")
  }
  console.log(`${sum} ${redrawn}`)
  return 0
}
