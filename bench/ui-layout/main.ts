// Flexbox layout (std/ui/layout.ts) of a page of exactly 10,000 nodes: one
// column, 101 sections of 14 rows, and seven nodes a row (the row, an icon, a
// column of two texts, a spacer and a value). The page comes in two forms:
//
// - `open`: every box takes its size from its content, so nothing stops a
//   change on its way up and a text edit asks the whole path to the page again;
// - `boxed`: every row has a width and a height, so a text edit stops there.
//
// For each form it times:
//
// - `first`: the first frame of a page nothing has laid out yet;
// - `resize`: a frame after the window's width changed, every other cache kept;
// - `leaf`: a frame after one row's value took a text of another width.
//
// Building the page and writing the text are outside the clock. A row is
// `<name> <ns> <frames> <boxes>`, where `boxes` is how many nodes the last
// frame laid out (`dirty.laidOut`): `run.mjs` prints it, and fails when two
// runs differ.
import { monotonicNanos } from "nish:process"
import { Rt } from "nish/signals"
import { makeUi, Ui, UiError, UiNode } from "nish/ui/node"

/** Sections in the page. */
const SECTIONS: i32 = 101
/** Rows in a section. With seven nodes a row it makes 1 + 101 × 99 nodes. */
const ROWS: i32 = 14
/** How many nodes that is. */
const NODES: i32 = 10000

/** The value every row starts with, and the two the edited rows swap between. */
const START: string = "100"
const LONG: string = "12345"
const SHORT: string = "7"

/** A laid out page and the texts that are edited. */
class Page {
  ui: Ui
  top: UiNode
  values: UiNode[] = []
  nodes: i32 = 1

  constructor(rt: Rt) {
    this.ui = makeUi(rt)
    this.ui.viewport(1280, 720, 1.0)
    this.top = this.ui.column()
  }

  /** Adds one row to `section`. */
  row(section: UiNode, boxed: boolean): void {
    const { ui } = this
    const value = ui.text(START)
    const names = ui.column().gap(2).child(ui.text("A row's title")).child(ui.text("and what it says"))
    const row = ui.row().itemsCenter().gap(8).padding(4)
    if (boxed) {
      row.width(600).height(40)
    }
    row.child(ui.row().width(24).height(24)).child(names).child(ui.row().grow(1.0)).child(value)
    section.child(row)
    this.values.push(value)
    this.nodes += 7
  }
}

const build = (rt: Rt, boxed: boolean): Page => {
  const page = new Page(rt)
  for (let s: i32 = 0; s < SECTIONS; s++) {
    const section = page.ui.column().gap(4).padding(8)
    page.nodes += 1
    for (let r: i32 = 0; r < ROWS; r++) {
      page.row(section, boxed)
    }
    page.top.child(section)
  }
  if (page.nodes !== NODES || page.top.error !== UiError.None) {
    panic("ui-layout: the page is not the one this bench names")
  }
  return page
}

const report = (name: string, ns: i64, frames: i32, page: Page): void => {
  console.log(`${name} ${ns} ${frames} ${page.ui.dirty.laidOut.length}`)
}

/** Times one frame of `page`. */
const frame = (page: Page): i64 => {
  const from = monotonicNanos()
  page.ui.dirty.frame()
  return monotonicNanos() - from
}

const measure = (rt: Rt, form: string, boxed: boolean, resizes: i32, edits: i32): void => {
  const page = build(rt, boxed)
  report(`${form}-first`, frame(page), 1, page)

  let ns: i64 = 0
  for (let i: i32 = 0; i < resizes; i++) {
    page.ui.viewport((i & 1) === 0 ? 1281 : 1280, 720, 1.0)
    ns += frame(page)
  }
  report(`${form}-resize`, ns, resizes, page)

  ns = 0
  const rows: i32 = page.values.length
  let at: i32 = 0
  for (let i: i32 = 0; i < edits; i++) {
    at = (at + 389) % rows
    if (at >= 0 && at < page.values.length) {
      const value = page.values[at]
      value.text(value.shown() === LONG ? SHORT : LONG)
    }
    ns += frame(page)
  }
  report(`${form}-leaf`, ns, edits, page)
}

export const main = (): i32 => {
  const rt = new Rt()
  measure(rt, "open", false, 20, 4000)
  measure(rt, "boxed", true, 20, 100000)
  if (!rt.close()) {
    panic("ui-layout: the runtime did not close")
  }
  return 0
}
