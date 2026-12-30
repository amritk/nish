// What one step of scrolling costs (std/ui/scroll.ts and std/ui/virtual-list.ts):
// a list in a view of 400 by 720 whose row is a box, a title and a value, both of
// which show the item. The rows are 24 high, so 30 are in view.
//
// Each list is scrolled three ways:
//
// - `still`: by less than the row at the top still shows, so no row changes;
// - `row`: by one row, which gives one row of nodes another item;
// - `jump`: to an item far away, which gives every row another item.
//
// `few` has 1,000 items and `many` 1,000,000, both with rows of one height.
// `measured` has 1,000,000 items whose height is taken from the layout. `drawn` is
// `many`, with the picture brought up to date by `Paint` and `CpuPainter` too.
//
// A frame is the wheel or the jump and everything that answers it. Building the
// list and warming it up are outside the clock. A line is
// `<name> <ns> <frames> <boxes> <nodes>`: `boxes` is how many nodes the last frame
// laid out, and `nodes` how many the graph has. `run.mjs` prints both, and fails
// when two runs differ or when a list made a node while it was timed.
import { monotonicNanos } from "nish:process"
import { Rt, Signal, signal, Store, TextBuf } from "nish/signals"
import { Input } from "nish/ui/events"
import { makeUi, Ui, UiError, UiNode } from "nish/ui/node"
import { Paint } from "nish/ui/paint"
import { CpuPainter } from "nish/ui/paint-cpu"
import { measuredList, Row, VirtualList, virtualList } from "nish/ui/virtual-list"

const WIDE: i32 = 400
const HIGH: i32 = 720
const TALL: i32 = 24

const FEW: i32 = 1000
const MANY: i32 = 1000000

/** Where the bridge finds the store of the list that is timed. */
const STORE = new Array<Store<Row> | null>(1)

const update = (_rt: Rt, node: i32): boolean => STORE[0]?.update(node) ?? false

const title = (row: Row, out: TextBuf): void => {
  out.str("item ")
  out.i32(row.index.get())
}

const value = (row: Row, out: TextBuf): void => {
  out.i32(row.index.get() % 100)
}

const buildRow = (row: Row): UiNode => {
  const { ui } = row
  const node = ui.row().itemsCenter().gap(8).height(TALL)
  const store = STORE[0]
  if (store !== null) {
    node
      .child(ui.row().width(16).height(16).background(0x4060a0))
      .child(ui.text("").fontSize(12).grow(1.0).bindText(store.computedStr(row, title)))
      .child(ui.text("").fontSize(12).bindText(store.computedStr(row, value)))
  }
  return node
}

/** A list, with what scrolls it and what draws it. */
class Bench {
  rt: Rt
  ui: Ui
  input: Input
  list: VirtualList
  paint: Paint
  painter: CpuPainter = new CpuPainter()
  isDrawn: boolean

  constructor(rt: Rt, count: Signal<i32>, isMeasured: boolean, isDrawn: boolean) {
    this.rt = rt
    this.ui = makeUi(rt)
    this.ui.viewport(WIDE, HIGH, 1.0)
    this.input = new Input(this.ui)
    this.paint = new Paint(this.ui)
    this.isDrawn = isDrawn
    this.list = isMeasured
      ? measuredList(this.ui, count, TALL, buildRow)
      : virtualList(this.ui, count, TALL, buildRow)
    this.list.view.width(WIDE).height(HIGH)
    if (isDrawn && !this.painter.resize(WIDE, HIGH)) {
      panic("ui-scroll: the picture was refused")
    }
  }

  frame(): void {
    this.ui.dirty.frame()
    if (this.isDrawn) {
      this.paint.update(WIDE, HIGH)
      this.painter.repaint(this.paint)
    }
  }

  /** Turns the wheel by `first`, then back by it, and so on. */
  turn(first: f64, frames: i32): void {
    for (let i: i32 = 0; i < frames; i++) {
      this.input.wheel(0.0, (i & 1) === 0 ? first : -first)
      this.frame()
    }
  }

  /** Turns the wheel by one row, always the same way. */
  walk(frames: i32): void {
    for (let i: i32 = 0; i < frames; i++) {
      this.input.wheel(0.0, toF64(TALL))
      this.frame()
    }
  }

  jump(frames: i32, step: i32): void {
    for (let i: i32 = 0; i < frames; i++) {
      this.list.scrollToIndex((i & 7) * step)
      this.frame()
    }
  }
}

const report = (name: string, from: i64, frames: i32, b: Bench): void => {
  const ns = monotonicNanos() - from
  console.log(`${name} ${ns} ${frames} ${b.ui.dirty.laidOut.length} ${b.rt.flags.length}`)
}

const measure = (name: string, items: i32, isMeasured: boolean, isDrawn: boolean, frames: i32): void => {
  const rt = new Rt()
  STORE[0] = new Store<Row>(rt, rt.addStore(update))
  const b = new Bench(rt, signal(rt, items), isMeasured, isDrawn)
  b.input.move(10.0, 10.0)
  // A row's text, the pool and the kept heights are at their sizes after this.
  const far = items / 10
  b.jump(8, far)
  b.list.scrollToIndex(far)
  b.walk(100)
  b.turn(4.0, 2)
  const nodes: i32 = rt.flags.length

  let from = monotonicNanos()
  b.turn(4.0, frames)
  report(`${name}-still`, from, frames, b)

  // 900 rows at most, so that the list of 1,000 does not come to its end.
  b.list.scrollToIndex(0)
  b.frame()
  const steps: i32 = 900
  from = monotonicNanos()
  b.walk(steps)
  report(`${name}-row`, from, steps, b)

  const jumps = frames / 10
  from = monotonicNanos()
  b.jump(jumps, far)
  report(`${name}-jump`, from, jumps, b)

  if (rt.flags.length !== nodes) {
    panic("ui-scroll: scrolling made a node")
  }
  if (b.list.view.error !== UiError.None || !rt.close()) {
    panic("ui-scroll: the list is not the one this bench names")
  }
}

export const main = (): i32 => {
  measure("few", FEW, false, false, 4000)
  measure("many", MANY, false, false, 4000)
  measure("measured", MANY, true, false, 4000)
  measure("drawn", MANY, false, true, 400)
  return 0
}
