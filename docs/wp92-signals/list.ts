// `virtualList`: a fixed pool of rows over any number of items. The list owns
// the scroll offset. A row that leaves one end is re-pointed at the item that
// enters the other by writing the row's `index`, so scrolling makes no node.

import { expect } from './lib/expect'
import { Rt } from './lib/graph'
import { Scope, Signal, signal, Store } from './lib/signals'
import { TextBuf } from './lib/text'
import { makeUi, Ui, UiNode } from './lib/ui'

/** What a row is built over: the item it shows now, or -1 for none. */
class Row {
  readonly ui: Ui
  readonly index: Signal<i32>
  constructor(ui: Ui, index: Signal<i32>) {
    this.ui = ui
    this.index = index
  }
}

type BuildRow = (row: Row) => UiNode

/** The library's half. */
class VirtualList {
  readonly ui: Ui
  readonly count: Signal<i32>
  readonly scroll: Signal<f64>
  readonly view: UiNode
  readonly rowHeight: i32
  readonly rows: Row[] = []
  // Placed by the list, so they are not the view's children for layout.
  readonly nodes: UiNode[] = []

  constructor(ui: Ui, count: Signal<i32>, rowHeight: i32, viewHeight: i32) {
    this.ui = ui
    this.count = count
    this.scroll = signal(ui.rt, toF64(0))
    this.view = ui.column().width(200).height(viewHeight)
    this.rowHeight = rowHeight
  }
}

// One row more than fits, because the first and the last can both be cut.
const poolSize = (viewHeight: i32, rowHeight: i32): i32 =>
  viewHeight >= 0 && viewHeight < 100000 && rowHeight > 0 ? viewHeight / rowHeight + 2 : 0

const virtualList = (lists: Store<VirtualList>, l: VirtualList, build: BuildRow): VirtualList => {
  const n = poolSize(l.view.heightPx, l.rowHeight)
  for (let i = 0; i < n; i++) {
    const row = new Row(l.ui, signal(l.ui.rt, -1))
    l.rows.push(row)
    l.nodes.push(build(row).width(200).height(l.rowHeight))
  }
  lists.effect(l, place)
  return l
}

// Item `i` always lands on row `i % n`, so an item that stays visible keeps
// its row and only the rows whose item changed do any work.
const place = (l: VirtualList): void => {
  const top = l.scroll.get()
  const count = l.count.get()
  const h = l.rowHeight
  const n = l.rows.length
  if (h <= 0 || n <= 0) {
    return
  }
  // Clamped, so a scroll past either end still places every row.
  const above = top / toF64(h)
  let first = above > 0 ? 1000000000 : 0
  if (above > 0 && above < 1000000000) {
    first = toI32(above)
  }
  if (first < 0 || first > 1000000000) {
    return
  }
  for (let k = 0; k < n && k < 100000; k++) {
    const i = first + k
    const at = i % n
    if (at < l.rows.length && at < l.nodes.length) {
      const row = l.rows[at]
      l.nodes[at].y = toF64(i) * toF64(h) - top
      row.index.set(i < count ? i : -1)
    }
  }
  l.ui.paintOnly(l.view)
}

// The app's half.
class App {
  ui: Ui
  titles: string[]
  count: Signal<i32>
  rows: Store<Row>
  lists: Store<VirtualList>
  constructor(rt: Rt, rows: i32, lists: i32) {
    this.ui = makeUi(rt)
    this.titles = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight']
    this.count = signal(rt, this.titles.length)
    this.rows = new Store<Row>(rt, rows)
    this.lists = new Store<VirtualList>(rt, lists)
  }
}

const APP = new Array<App | null>(1)

const updateRows = (_rt: Rt, n: i32): boolean => {
  const a = APP[0]
  return a === null ? false : a.rows.update(n)
}
const updateLists = (_rt: Rt, n: i32): boolean => {
  const a = APP[0]
  return a === null ? false : a.lists.update(n)
}

const title = (r: Row, out: TextBuf): void => {
  const a = APP[0]
  const i = r.index.get()
  if (a === null) {
    return
  }
  const titles = a.titles
  if (i >= 0 && i < titles.length) {
    out.str(titles[i])
  }
}

const buildRow = (r: Row): UiNode => {
  const a = APP[0]
  const label = r.ui.text('')
  return a === null ? label : label.bindText(a.rows.computedStr(r, title))
}

// What the reader sees, top to bottom, with a row that is partly cut.
const visible = (l: VirtualList): string => {
  let s = ''
  for (let y = 1 - toF64(l.rowHeight); y < toF64(l.view.heightPx); y = y + 1) {
    for (const n of l.nodes) {
      if (n.y === y) {
        s = `${s}${n.shown()} `
      }
    }
  }
  return s
}

export const main = (): void => {
  const rt = new Rt()
  const a = new App(rt, rt.addStore(updateRows), rt.addStore(updateLists))
  APP[0] = a
  const ui = a.ui
  const scope = new Scope(rt)
  scope.enter()
  const l = virtualList(a.lists, new VirtualList(ui, a.count, 20, 60), buildRow)
  scope.leave()
  ui.frame()
  expect('the pool is the view and two more', l.nodes.length === 5)
  expect('it starts at the top', visible(l) === 'zero one two ')
  const nodes = rt.flags.length

  l.scroll.set(5)
  ui.frame()
  expect('a scroll inside a row measures nothing', ui.measured === 0 && ui.painted === 1)
  expect('and shows a cut row at each end', visible(l) === 'zero one two three ')

  l.scroll.set(40)
  ui.frame()
  expect('two rows further, two rows are re-pointed', ui.measured === 2)
  expect('and the right items show', visible(l) === 'two three four ')

  l.scroll.set(-25)
  ui.frame()
  expect('a scroll above the top leaves a gap there', visible(l) === 'zero one ')

  l.scroll.set(120)
  a.count.set(7)
  ui.frame()
  expect('a row past the end is empty', visible(l) === 'six   ')

  l.scroll.set(1000000000000)
  ui.frame()
  let empty = 0
  for (const r of l.rows) {
    empty = r.index.peek() === -1 && empty < 100 ? empty + 1 : empty
  }
  expect('nor does a scroll far past it: no row holds an item', visible(l) === '' && empty === 5)
  expect('no scroll made a graph node', rt.flags.length === nodes)

  expect('disposing the scope takes the list with it', scope.dispose() && !l.scroll.ref.live())
}
