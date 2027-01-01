// A virtual list: a fixed pool of rows over any number of items. A row that leaves one end
// is pointed at the item that enters the other by a write of its `index`, so scrolling
// makes no node. The list places its rows itself, so they are not children of the view.
import { Rt, Scope, Signal, signal, Store, TextBuf } from 'nish/signals'
import { Suite } from 'nish/testing'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Named } from '../ui_bind_setters/named'

const SUITE = new Array<Suite | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

// A failure shows what it got.
const same = (name: string, got: string, want: string): void => {
  expect(got === want ? name : `${name}: got '${got}', want '${want}'`, got === want)
}

const MOST: i32 = 1000000

class Row {
  readonly ui: Ui
  // The item it shows, or -1 for none.
  readonly index: Signal<i32>
  node: UiNode | null = null
  y: f64 = 0

  constructor(ui: Ui) {
    this.ui = ui
    this.index = signal(ui.rt, toI32(-1))
  }
}

class VirtualList {
  readonly count: Signal<i32>
  readonly scroll: Signal<f64>
  readonly view: UiNode
  readonly rowHeight: i32
  readonly rows: Row[] = []

  constructor(ui: Ui, count: Signal<i32>, rowHeight: i32, viewHeight: i32) {
    this.count = count
    this.scroll = signal(ui.rt, toF64(0))
    this.view = ui.column().width(200).height(viewHeight)
    this.rowHeight = rowHeight
  }
}

// One row more than fits, because the first and the last can both be cut.
const poolSize = (viewHeight: i32, rowHeight: i32): i32 =>
  viewHeight >= 0 && viewHeight < MOST && rowHeight > 0 && rowHeight < MOST ? viewHeight / rowHeight + 2 : 0

// Item `i` is always on row `i % n`, so one that stays visible keeps its row.
const place = (l: VirtualList): void => {
  const top = l.scroll.get()
  const count = l.count.get()
  const h = l.rowHeight
  const n = toI32(l.rows.length)
  if (h <= 0 || n <= 0) {
    return
  }
  // Clamped, so a scroll past either end still places every row.
  const above = top / toF64(h)
  const first: i32 = above <= 0 ? 0 : above < toF64(MOST) ? toI32(above) : MOST
  if (first < 0 || first > MOST) {
    return
  }
  for (let k: i32 = 0; k < n && k < MOST; k++) {
    const i = first + k
    const at: i32 = i % n
    if (at >= 0 && at < toI32(l.rows.length)) {
      const row = l.rows[at]
      row.y = toF64(i) * toF64(h) - top
      row.index.set(i < count ? i : -1)
    }
  }
  l.view.ui.dirty.paint(l.view)
}

class App {
  ui: Ui
  titles: string[]
  count: Signal<i32>
  rows: Store<Row>
  lists: Store<VirtualList>

  constructor(rt: Rt, rows: i32, lists: i32) {
    this.ui = makeUi(rt)
    this.titles = ['zero', 'one', 'zwölf', 'three', '四', 'five', 'six', 'seven', 'eight']
    this.count = signal(rt, toI32(0))
    this.rows = new Store<Row>(rt, rows)
    this.lists = new Store<VirtualList>(rt, lists)
  }
}

const APP = new Array<App | null>(1)

const updateRows = (_rt: Rt, n: i32): boolean => {
  const a = APP[0]
  return a !== null && a.rows.update(n)
}

const updateLists = (_rt: Rt, n: i32): boolean => {
  const a = APP[0]
  return a !== null && a.lists.update(n)
}

const title = (r: Row, out: TextBuf): void => {
  const a = APP[0]
  const i = r.index.get()
  if (a !== null) {
    const titles = a.titles
    if (i >= 0 && i < toI32(titles.length)) {
      out.str(titles[i])
    }
  }
}

const virtualList = (a: App, tree: Named, rowHeight: i32, viewHeight: i32): VirtualList => {
  const l = new VirtualList(a.ui, a.count, rowHeight, viewHeight)
  const n = poolSize(viewHeight, rowHeight)
  for (let i: i32 = 0; i < n && i < MOST; i++) {
    const row = new Row(a.ui)
    const node = a.ui.text('').bindText(a.rows.computedStr(row, title)).width(200).height(rowHeight)
    row.node = tree.as(`row${i}`, node)
    l.rows.push(row)
  }
  a.lists.effect(l, place)
  return l
}

// What the reader sees, top to bottom, with a row that is cut.
const visible = (l: VirtualList): string => {
  const seen: string[] = []
  for (let y: f64 = 1 - toF64(l.rowHeight); y < toF64(l.view.heightPx); y = y + 1) {
    for (const r of l.rows) {
      const n = r.node
      if (r.y === y && r.index.peek() >= 0 && n !== null) {
        seen.push(n.shown())
      }
    }
  }
  return seen.join(' ')
}

export const main = (): i32 => {
  const t = new Suite('ui_scenario_list')
  SUITE[0] = t
  const rt = new Rt()
  const a = new App(rt, rt.addStore(updateRows), rt.addStore(updateLists))
  APP[0] = a
  const tree = new Named(a.ui)
  const scope = new Scope(rt)
  scope.enter()
  const l = virtualList(a, tree, 20, 60)
  scope.leave()
  tree.as('view', l.view)
  tree.frame()
  expect('the pool is the view and two more', toI32(l.rows.length) === 5)
  const nodes = toI32(rt.flags.length)

  same('an empty list shows nothing', visible(l), '')
  l.scroll.set(5)
  same('and a scroll of it draws the view alone', tree.frame(), 'layout, paint view')
  same('still empty', visible(l), '')
  l.scroll.set(0)
  tree.frame()

  a.count.set(1)
  same('one item marks one row', tree.marked(), 'row0:layout view:paint')
  same('and is shown', visible(l), 'zero')
  tree.frame()
  a.count.set(9)
  same('more items leave it alone', tree.marked(), 'row1:layout row2:layout row3:layout row4:layout view:paint')
  same('and fill the view', visible(l), 'zero one zwölf')
  tree.frame()

  l.scroll.set(5)
  same('a scroll inside a row marks no row', tree.marked(), 'view:paint')
  same('and shows a cut row at each end', visible(l), 'zero one zwölf three')
  tree.frame()
  l.scroll.set(5)
  same('a scroll to where it is marks nothing', tree.marked(), '')
  l.scroll.set(40)
  same('two rows further, two rows change', tree.marked(), 'row0:layout row1:layout view:paint')
  same('and the right items show', visible(l), 'zwölf three 四')
  tree.frame()

  l.scroll.set(130)
  same('at the end the last item is whole and the first is cut at the top', visible(l), 'six seven eight')
  l.scroll.set(110)
  same('a little above it the last one is cut at the bottom', visible(l), 'five six seven eight')
  l.scroll.set(-25)
  same('a scroll above the top leaves a gap there', visible(l), 'zero one')
  l.scroll.set(120)
  tree.frame()
  a.count.set(7)
  same('fewer items empty the rows past the end', tree.marked(), 'row2:layout row3:layout view:paint')
  same('and leave the rest', visible(l), 'six')
  l.scroll.set(1000000000000)
  same('a scroll far past the end shows nothing', visible(l), '')
  const held: string[] = []
  for (const r of l.rows) {
    held.push(`${r.index.peek()}`)
  }
  same('because no row holds an item', held.join(' '), '-1 -1 -1 -1 -1')
  expect('no scroll made a graph node', toI32(rt.flags.length) === nodes)
  tree.frame()

  expect('disposing the scope takes the list with it', scope.dispose())
  a.count.set(3)
  same('so nothing is marked', tree.marked(), '')
  return t.done()
}
