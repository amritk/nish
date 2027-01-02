// The GPU painter (std/ui/paint-gpu.ts) under an instruction count: the panel
// of bench/std-ui-paint.ts at the same size, encoded into the tables a window's
// pass would hand to the GPU. No window and no device is opened: the program
// marks the pass as ready and as having drawn each frame. A finger drags down the
// panel, and a round recolours the row under it. One in 8 changes a row's text as
// well, and one in 64 moves the gap. It prints a sum over the quads of each frame, and the draw calls they take.
import { GfxInput } from "nish/gfx/input"
import { GfxDrag } from "nish/gfx/touch"
import { Rt, signal, Signal, Store, TextBuf } from "nish/signals"
import { makeUi, UiError, UiNode } from "nish/ui/node"
import { Paint } from "nish/ui/paint"
import { GpuPainter } from "nish/ui/paint-gpu"
import {
  UI_GPU,
  UI_GPU_BATCH_COUNT,
  UI_GPU_QUAD_COUNT,
  UI_GPU_QUADS,
  UI_GPU_READY,
  UI_GPU_SHOW,
  UI_GPU_UPLOAD_COUNT,
  UI_QUAD,
} from "nish/ui/ui-shader"

/** Rows in the panel. */
const ROWS: i32 = 8

/** The window's size. */
const WIDE: i32 = 160
const HIGH: i32 = 120

/** How far down the finger moves in a round is 1 << STRIP pixels. */
const STRIP: i32 = 4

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
const round = (page: UiNode, rows: Row[], at: i32, k: i32): void => {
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
  const n: i32 = 10000 // bench:n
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
  const painter = new GpuPainter()
  UI_GPU[UI_GPU_READY] = 1
  if (!painter.resize(WIDE, HIGH)) {
    panic("std-ui-paint-gpu: the size was refused")
  }
  const input = new GfxInput()
  const finger = input.touches[0]
  finger.down = true
  const drag = new GfxDrag(4.0, 500.0)
  let sum: i32 = 0
  let calls: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    finger.x = WIDE >> 1
    finger.y = ((k & 7) << STRIP) + 4
    drag.update(input, 4.0)
    round(page, rows, drag.y >> STRIP, k)
    ui.dirty.frame()
    paint.update(WIDE, HIGH)
    if (!painter.repaint(paint)) {
      panic("std-ui-paint-gpu: a frame was handed back")
    }
    UI_GPU[UI_GPU_SHOW] = 0
    UI_GPU[UI_GPU_UPLOAD_COUNT] = 0
    const quads: i32 = UI_GPU[UI_GPU_QUAD_COUNT]
    calls = calls + UI_GPU[UI_GPU_BATCH_COUNT]
    const last: i32 = (quads - 1) * UI_QUAD
    sum = (sum * 3 + quads + toI32(UI_GPU_QUADS[last] + UI_GPU_QUADS[last + 1])) & 16777215
  }
  if (page.error !== UiError.None) {
    panic("std-ui-paint-gpu: a setter was refused")
  }
  if (!rt.close()) {
    panic("std-ui-paint-gpu: the runtime did not close")
  }
  console.log(`${sum} ${calls}`)
  return 0
}
