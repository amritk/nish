// The scroll view and the virtual list (std/ui/scroll.ts and
// std/ui/virtual-list.ts) under an instruction count: a list of 1,000,000 rows of
// one height, and one of 4,096 rows as high as what is in them. A round turns the
// wheel over both and makes the frame that answers it. One round in 8 also sends
// a Page Down to the first list, and one in 64 jumps to an item far away in both.
// It prints a sum over the items in view and the boxes the frames laid out.
import { Rt, Signal, signal, Store } from "nish/signals"
import { ACTION_PRESS, KEY_PAGE_DOWN } from "nish/term"
import { Input } from "nish/ui/events"
import { makeUi, Ui, UiError, UiNode } from "nish/ui/node"
import { measuredList, Row, VirtualList, virtualList } from "nish/ui/virtual-list"

/** Items in the two lists. */
const MANY: i32 = 1000000
const SOME: i32 = 4096

/** Where the bridge finds the one store. */
const STORE = new Array<Store<Row> | null>(1)

const update = (_rt: Rt, node: i32): boolean => STORE[0]?.update(node) ?? false

const mark = (row: Row): i32 => row.index.get() & 255

const height = (row: Row): i32 => 20 + (row.index.get() % 5) * 6

const flat = (row: Row): UiNode => {
  const node = row.ui.row()
  const store = STORE[0]
  return store === null ? node : node.bindGap(store.computedI32(row, mark))
}

const uneven = (row: Row): UiNode => {
  const node = row.ui.row()
  const store = STORE[0]
  return store === null ? node : node.bindHeight(store.computedI32(row, height))
}

const round = (ui: Ui, input: Input, long: VirtualList, short: VirtualList, k: i32): i32 => {
  const by: f64 = (k & 512) === 0 ? 37.0 : -29.0
  input.move(10.0, 100.0)
  input.wheel(0.0, by)
  input.move(210.0, 100.0)
  input.wheel(0.0, by)
  if ((k & 7) === 0) {
    input.key(KEY_PAGE_DOWN, 0, 0, ACTION_PRESS)
  }
  if ((k & 63) === 0) {
    long.scrollToIndex((k & 1023) * 977)
    short.scrollToIndex((k & 1023) * 4)
  }
  ui.dirty.frame()
  return (long.first() & 65535) + (short.last() & 65535) + ui.dirty.laidOut.length
}

export const main = (): i32 => {
  const n: i32 = 2500 // bench:n
  const rt = new Rt()
  const store = new Store<Row>(rt, rt.addStore(update))
  STORE[0] = store
  const ui = makeUi(rt)
  const input = new Input(ui)
  ui.viewport(400, 300, 1.0)
  const many: Signal<i32> = signal(rt, MANY)
  const some: Signal<i32> = signal(rt, SOME)
  const long = virtualList(ui, many, 24, flat)
  const short = measuredList(ui, some, 30, uneven)
  long.view.width(200).height(300)
  short.view.width(200).height(300)
  const page = ui.row().child(long.view).child(short.view)
  ui.dirty.frame()
  input.focus.focus(long.view)
  let sum: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    sum = (sum * 3 + round(ui, input, long, short, k)) & 16777215
  }
  if (page.error !== UiError.None || long.view.error !== UiError.None) {
    panic("std-ui-scroll: a setter was refused")
  }
  if (!rt.close()) {
    panic("std-ui-scroll: the runtime did not close")
  }
  console.log(`${sum} ${long.rows.length} ${short.rows.length}`)
  return 0
}
