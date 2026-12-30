// nish/ui/virtual-list with rows of one height: which items have a row, what a step of the
// scroll lays out, and that no step makes a node, however many items there are.
import { Rt, Signal, signal, Store, TextBuf } from 'nish/signals'
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  KEY_DOWN,
  KEY_END,
  KEY_HOME,
  KEY_PAGE_DOWN,
  KEY_TAB,
  MOD_SHIFT,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { holds, Input, isNode } from 'nish/ui/events'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Row, VirtualList, virtualList } from 'nish/ui/virtual-list'

const NAN: f64 = 0 / 0
const HUGE: f64 = 1e300
const NONE: i32 = -1
const ALL: i32 = 1000000

const ROWS = new Array<Store<Row> | null>(1)

class Tally {
  // How many rows were built, and which item was clicked last.
  built: i32 = 0
  clicked: i32 = -1
}

const TALLY = new Array<Tally | null>(1)

const built = (): i32 => TALLY[0]?.built ?? NONE

const clicked = (): i32 => TALLY[0]?.clicked ?? NONE

const updateRows = (_rt: Rt, n: i32): boolean => ROWS[0]?.update(n) ?? false

const title = (row: Row, out: TextBuf): void => {
  out.str('item ')
  out.i32(row.index.get())
}

const click = (row: Row): void => {
  const tally = TALLY[0]
  if (tally !== null) {
    tally.clicked = row.index.peek()
  }
}

const buildRow = (row: Row): UiNode => {
  const tally = TALLY[0]
  if (tally !== null) {
    tally.built += 1
  }
  const label = row.ui.text('')
  const rows = ROWS[0]
  if (rows === null) {
    return label
  }
  return label.bindText(rows.computedStr(row, title)).tabIndex(0).onClick(rows.handler(row, click))
}

// A tree and its input, with a list of rows that are 20 high in a view that shows 5.
class Page {
  readonly rt: Rt
  readonly ui: Ui
  readonly input: Input
  readonly count: Signal<i32>
  readonly list: VirtualList

  constructor(items: i32, rowHeight: i32, height: i32) {
    const rt = new Rt()
    ROWS[0] = new Store<Row>(rt, rt.addStore(updateRows))
    TALLY[0] = new Tally()
    const ui = makeUi(rt)
    ui.viewport(200, 600, 1)
    this.rt = rt
    this.ui = ui
    this.count = signal(rt, items)
    this.list = virtualList(ui, this.count, rowHeight, buildRow)
    this.list.view.height(height)
    this.input = new Input(ui)
    ui.dirty.frame()
  }

  range(): string {
    return `${this.list.first()}-${this.list.last()}`
  }

  to(y: f64): string {
    this.list.scroll.y.set(y)
    this.ui.dirty.frame()
    return this.range()
  }

  press(key: i32, mods: i32): void {
    this.input.key(key, 0, mods, ACTION_PRESS)
    this.ui.dirty.frame()
  }
}

// The item each row shows, in the order of the rows.
const items = (list: VirtualList): string => {
  const out: string[] = []
  for (const row of list.rows) {
    out.push(`${row.index.peek()}`)
  }
  return out.join(' ')
}

// The rows a frame laid out, each by the item it shows.
const laid = (p: Page): string => {
  const out: string[] = []
  for (const n of p.ui.dirty.laidOut) {
    for (const row of p.list.rows) {
      if (isNode(n, row.slot)) {
        out.push(`${row.index.peek()}`)
      }
    }
  }
  return out.join(' ')
}

const rowOf = (list: VirtualList, item: i32): Row | null => {
  for (const row of list.rows) {
    if (row.index.peek() === item) {
      return row
    }
  }
  return null
}

const isAt = (list: VirtualList, item: i32, y: f64): boolean => {
  const row = rowOf(list, item)
  return row !== null && row.slot.y() === y && row.slot.h() === 20 && row.slot.alpha === 1
}

const steps = (t: Suite): void => {
  const p = new Page(1000, 20, 100)
  const { dirty } = p.ui
  t.eqStr('it shows the items from the first', p.range(), '0-4')
  t.eqI32('with a row for each of five, two more, and three on each side', toI32(p.list.rows.length), 13)
  t.eqStr('item i is on row i', items(p.list), '0 1 2 3 4 5 6 7 8 9 10 11 12')
  t.ok('the end is where the last item is at the bottom', p.list.scroll.endY() === 19900)
  p.input.move(10, 10)
  p.input.wheel(0, 10)
  dirty.frame()
  t.eqStr('a wheel inside a row shows one that is cut at each end', p.range(), '0-5')
  t.eqI32('and lays nothing out', toI32(dirty.laidOut.length), 0)
  t.ok('the rows moved up', isAt(p.list, 0, -10) && isAt(p.list, 5, 90))
  p.input.wheel(0, 90)
  dirty.frame()
  t.eqStr('at 100 the items are 5 to 9', p.range(), '5-9')
  t.eqStr('the rows that went out took the next items', items(p.list), '13 14 2 3 4 5 6 7 8 9 10 11 12')
  t.eqStr('and only they were laid out', laid(p), '13 14')
  p.input.focus.focus(p.list.view)
  p.press(KEY_DOWN, 0)
  t.eqStr('an arrow key goes two rows', p.range(), '7-11')
  t.eqStr('and lays out two', laid(p), '15 16')
  p.press(KEY_PAGE_DOWN, 0)
  t.eqStr('a page goes less than a view', p.range(), '11-16')
  t.eqStr('and lays out what it has to', laid(p), '17 18 19 20')
  p.press(KEY_END, 0)
  t.eqStr('End goes to the last item', p.range(), '995-999')
  t.eqStr('which has the rows in the same order', items(p.list), '988 989 990 991 992 993 994 995 996 997 998 999 987')
  p.press(KEY_HOME, 0)
  t.eqStr('and Home to the first', p.range(), '0-4')
  t.eqI32('no row was built since', built(), 13)
}

// A wheel over all of a list, down or up, by steps that are longer and longer. It says
// whether the first item in view was where it belongs each time.
const sweep = (p: Page, isDown: boolean): boolean => {
  const { scroll } = p.list
  const end = scroll.endY()
  let isRight = true
  let gone: f64 = 0
  let by: f64 = 1
  while (gone < end) {
    gone = Math.min(gone + by, end)
    by = Math.floor(by * 1.1 + 1)
    const y = isDown ? gone : end - gone
    p.input.wheel(0, y - scroll.y.peek())
    p.ui.dirty.frame()
    const first = toI32(Math.floor(y / 20))
    if (p.list.first() !== first || !isAt(p.list, first, toF64(first) * 20 - y)) {
      isRight = false
    }
  }
  return isRight
}

const million = (t: Suite): void => {
  const p = new Page(ALL, 20, 100)
  const { dirty } = p.ui
  const nodes = p.rt.flags.length
  p.input.move(10, 10)
  t.ok('a wheel goes from end to end of a million items', sweep(p, true) && p.list.last() === ALL - 1)
  const frames = dirty.frames
  const used = Arena.used()
  const isRight = sweep(p, false)
  t.ok('and back', isRight && p.list.first() === 0 && dirty.frames > frames + 100)
  t.ok('which took nothing from the arena', Arena.used() === used)
  t.eqI32('there are the 13 rows there were', built(), 13)
  t.ok('and no other node of the graph', p.rt.flags.length === nodes)
}

const jumps = (t: Suite): void => {
  const p = new Page(ALL, 20, 100)
  const { list, ui } = p
  list.scrollToIndex(500000)
  ui.dirty.frame()
  t.eqStr('scrollToIndex puts the item at the top', p.range(), '500000-500004')
  list.scrollToIndex(ALL - 2)
  ui.dirty.frame()
  t.eqStr('or as near as the end lets it', p.range(), '999995-999999')
  list.scrollToIndex(-7)
  ui.dirty.frame()
  t.eqStr('one before the first is the first', p.range(), '0-4')
  list.scrollToIndex(2147483647)
  ui.dirty.frame()
  t.eqStr('and one after the last is the last', p.range(), '999995-999999')
  t.eqStr('NaN is the start', p.to(NAN), '0-4')
  t.eqStr('something huge the end', p.to(HUGE), '999995-999999')
  t.eqStr('and below 0 the start', p.to(-HUGE), '0-4')
  t.ok('which the signal says as well', list.scroll.y.peek() === 0)
}

// Counts and heights that are none.
const counts = (t: Suite): void => {
  const p = new Page(100, 20, 100)
  const { count, list, ui } = p
  p.to(HUGE)
  count.set(50)
  ui.dirty.frame()
  t.eqStr('fewer items while it is at the end leave it at the new end', p.range(), '45-49')
  t.ok('and so does the signal', list.scroll.y.peek() === 900)
  count.set(3)
  ui.dirty.frame()
  t.eqStr('fewer than fit show all of them', p.range(), '0-2')
  t.eqStr('and the other rows show none', items(list), '0 1 2 -1 -1 -1 -1 -1 -1 -1 -1 -1 -1')
  let isHidden = true
  for (const row of list.rows) {
    isHidden = isHidden && row.slot.alpha === (row.index.peek() >= 0 ? 1 : 0)
  }
  t.ok('which is not drawn', isHidden)
  t.ok('so there is nothing to scroll', list.scroll.endY() === 0)
  count.set(0)
  ui.dirty.frame()
  t.eqStr('no items show none', p.range(), '-1--1')
  list.scrollToIndex(5)
  ui.dirty.frame()
  t.eqStr('and there is none to go to', p.range(), '-1--1')
  count.set(-5)
  ui.dirty.frame()
  t.eqStr('fewer than none are none', p.range(), '-1--1')
  count.set(2147483647)
  ui.dirty.frame()
  t.eqStr('the most there can be start at the first', p.range(), '0-4')
  t.eqStr('and end where the rows still have a number', p.to(HUGE), '1073741819-1073741823')
  const none = new Page(0, 20, 100)
  t.eqI32('an empty list builds no row', toI32(none.list.rows.length), 0)
  none.count.set(2)
  none.ui.dirty.frame()
  t.eqStr('until there is an item', `${none.range()} ${none.list.rows.length}`, '0-1 2')
}

const sizes = (t: Suite): void => {
  const p = new Page(100, 20, 0)
  t.eqStr('a view with no height shows nothing', `${p.range()} ${p.list.rows.length}`, '-1--1 0')
  p.list.scrollToIndex(30)
  p.ui.dirty.frame()
  t.eqStr('and still nothing after a jump', p.range(), '-1--1')
  p.list.view.height(100)
  p.ui.dirty.frame()
  t.eqStr('but remembers it', p.range(), '30-34')
  p.list.view.height(200)
  p.ui.dirty.frame()
  t.eqStr('a higher view makes more rows', `${p.range()} ${p.list.rows.length}`, '30-39 18')
  p.list.view.height(100)
  p.ui.dirty.frame()
  t.eqStr('and keeps them when it is lower again', `${p.range()} ${p.list.rows.length}`, '30-34 18')
  t.eqStr('a row height of 0 is 1', new Page(1000, 0, 100).range(), '0-99')
  t.eqStr('and so is one below it', new Page(1000, -20, 100).range(), '0-99')
  const large = new Page(ALL, 1, 100000)
  t.eqI32('no view has more than 4096 rows', toI32(large.list.rows.length), 4096)
}

// The focus and a press belong to an item, and end when its row is given to another.
const holding = (t: Suite): void => {
  const p = new Page(1000, 20, 100)
  const { input, list, ui } = p
  const row = rowOf(list, 2)
  if (row === null) {
    t.ok('item 2 has a row', false)
    return
  }
  input.press(10, 50)
  input.release(10, 50)
  t.eqI32('a click is one on the item', clicked(), 2)
  t.ok('whose row has the focus', holds(row.slot, input.focus.node()))
  p.to(60)
  t.ok('it keeps it while it is a little out of view', holds(row.slot, input.focus.node()))
  p.to(400)
  t.ok('and the view has it once the row has another item', isNode(input.focus.node(), list.view))
  p.press(KEY_DOWN, 0)
  t.ok('so the keys still scroll', list.scroll.y.peek() === 440)
  p.to(0)
  t.ok('to come back gives it to no row', isNode(input.focus.node(), list.view))
  TALLY[0] = new Tally()
  input.press(10, 50)
  p.to(400)
  input.release(10, 50)
  t.eqI32('a press whose row went to another item is no click', clicked(), NONE)
  p.to(0)
  input.touch(1, 50, 90, ACTION_PRESS, 0)
  input.touch(1, 50, 90, ACTION_RELEASE, 10)
  t.eqI32('a tap is a click', clicked(), 4)
  TALLY[0] = new Tally()
  input.touch(1, 50, 90, ACTION_PRESS, 1000)
  input.touch(1, 50, 30, ACTION_MOVE, 1010)
  ui.dirty.frame()
  input.touch(1, 50, 30, ACTION_RELEASE, 2000)
  t.eqStr('a finger that drags from a row scrolls', p.range(), '3-7')
  t.eqI32('and clicks nothing', clicked(), NONE)
}

const tabs = (t: Suite): void => {
  const p = new Page(1000, 20, 100)
  const { input, list } = p
  p.press(KEY_TAB, 0)
  t.ok('Tab goes to the view first', isNode(input.focus.node(), list.view))
  let isRight = true
  for (let i: i32 = 0; i < 40; i++) {
    p.press(KEY_TAB, 0)
    const row = rowOf(list, i)
    if (row === null || !holds(row.slot, input.focus.node()) || i < list.first() || i > list.last()) {
      isRight = false
    }
  }
  t.ok('then to every item in turn, and each is in view', isRight)
  t.eqStr('which scrolled no further than it had to', p.range(), '35-39')
  for (let i: i32 = 38; i >= 10; i--) {
    p.press(KEY_TAB, MOD_SHIFT)
    const row = rowOf(list, i)
    if (row === null || !holds(row.slot, input.focus.node()) || i < list.first() || i > list.last()) {
      isRight = false
    }
  }
  t.ok('and back', isRight)
  t.eqStr('up to where it came', p.range(), '10-14')
}

// A finger that goes up 60 in 30 ms from 90, and lets go on the way.
const flick = (p: Page): void => {
  const { input, ui } = p
  input.touch(1, 50, 90, ACTION_PRESS, 1000)
  input.touch(1, 50, 70, ACTION_MOVE, 1010)
  input.touch(1, 50, 50, ACTION_MOVE, 1020)
  input.touch(1, 50, 30, ACTION_MOVE, 1030)
  input.touch(1, 50, 30, ACTION_RELEASE, 1030)
  input.tick(1040)
  ui.dirty.frame()
}

const glides = (t: Suite): void => {
  const p = new Page(1000, 20, 100)
  const { input, list, ui } = p
  const { routing } = ui
  flick(p)
  const { at } = list.scroll.down
  t.ok('a finger leaves the list on its way', isNode(routing.gliding, list.view) && at.peek() > 60)
  list.scrollToIndex(500)
  t.ok('scrollToIndex ends that', routing.gliding === null)
  input.tick(1050)
  ui.dirty.frame()
  input.tick(1060)
  ui.dirty.frame()
  t.ok('and the item is at the top', list.first() === 500 && isAt(list, 500, 0))
  flick(p)
  input.tick(1050)
  ui.dirty.frame()
  p.to(400)
  input.tick(1060)
  ui.dirty.frame()
  input.tick(1070)
  ui.dirty.frame()
  t.ok('so does a write to the signal', at.peek() === 400 && routing.gliding === null)
  t.eqStr('which is where the list is', p.range(), '20-24')
}

// More rows are made for a larger view, and the items that had one keep it.
const grows = (t: Suite): void => {
  const p = new Page(1000, 20, 100)
  const { input, list, ui } = p
  p.to(340)
  TALLY[0] = new Tally()
  const before: (Row | null)[] = []
  for (let i: i32 = 0; i < 5; i++) {
    before.push(rowOf(list, 17 + i))
  }
  input.press(10, 50)
  t.ok('a press is on item 19', holds(rowOf(list, 19)?.slot ?? list.view, input.focus.node()))
  const focused = input.focus.node()
  const size = list.rows.length
  list.view.height(400)
  ui.dirty.frame()
  t.ok('a larger view makes rows', list.rows.length > size)
  let isKept = true
  for (let i: i32 = 0; i < toI32(before.length); i++) {
    const row = before[i]
    isKept = isKept && row !== null && row.index.peek() === 17 + i && isAt(list, 17 + i, toF64(i) * 20)
  }
  t.ok('and leaves the ones in view on their items', isKept)
  t.ok('with the focus', focused !== null && isNode(input.focus.node(), focused))
  input.release(10, 50)
  t.eqI32('and the press', clicked(), 19)
}

// Two lists over two graphs, one after the other.
const graphs = (t: Suite): void => {
  const a = new Page(100, 20, 100)
  const rows = ROWS[0]
  const b = new Page(100, 20, 100)
  b.to(200)
  t.eqStr('one graph leaves the list of another alone', `${a.range()} ${b.range()}`, '0-4 10-14')
  ROWS[0] = rows
  a.to(400)
  t.eqStr('both ways', `${a.range()} ${b.range()}`, '20-24 10-14')
}

export const main = (): i32 => {
  const t = new Suite('ui_scroll_list')
  steps(t)
  million(t)
  jumps(t)
  counts(t)
  sizes(t)
  holding(t)
  tabs(t)
  glides(t)
  grows(t)
  graphs(t)
  return t.done()
}
