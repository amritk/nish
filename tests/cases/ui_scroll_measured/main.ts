// nish/ui/virtual-list with rows as high as what is in them: a height is known once a row was
// near the view, and what is in view stays where it is while the heights come in.
import { Rt, Signal, signal, Store } from 'nish/signals'
import { ACTION_MOVE, ACTION_PRESS, ACTION_RELEASE, KEY_END, KEY_TAB } from 'nish/term'
import { Suite } from 'nish/testing'
import { holds, Input, isNode } from 'nish/ui/events'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { measuredList, Row, VirtualList } from 'nish/ui/virtual-list'

const NAN: f64 = 0 / 0
const HUGE: f64 = 1e300
const ALL: i32 = 1000000

const ROWS = new Array<Store<Row> | null>(1)
// What every row is higher by.
const MORE = new Array<Signal<i32> | null>(1)

const updateRows = (_rt: Rt, n: i32): boolean => ROWS[0]?.update(n) ?? false

const higher = (by: i32): void => {
  const more = MORE[0]
  if (more !== null) {
    more.set(by)
  }
}

// 20, 30, 40, 50, 60 and again from 20: 40 on average.
const LOW: i32 = 20
const ODD: i32 = 101

// How high every row is instead, or 0.
const FLAT = new Array<i32>(1)

const high = (i: i32): i32 => (i < 0 ? 0 : FLAT[0] > 0 ? FLAT[0] : LOW + (i % 5) * 10)

const height = (row: Row): i32 => {
  const more: i32 = MORE[0]?.get() ?? 0
  const i = high(row.index.get())
  return more > -20 && more < 1000 && i >= 0 && i < 1000 ? i + more : 0
}

// Where to scroll while a frame is laid out, before the list hears of it, or 0.
const TO = new Array<f64>(1)
const Y = new Array<Signal<f64> | null>(1)

const jump = (_row: Row): void => {
  const y = Y[0]
  if (TO[0] > 0 && y !== null) {
    y.set(TO[0])
    TO[0] = 0
  }
}

const buildRow = (row: Row): UiNode => {
  const box = row.ui.column().tabIndex(0)
  const rows = ROWS[0]
  if (rows !== null) {
    box.child(row.ui.row().bindHeight(rows.computedI32(row, height)))
  }
  return box
}

class Page {
  readonly rt: Rt
  readonly ui: Ui
  readonly input: Input
  readonly count: Signal<i32>
  readonly list: VirtualList

  constructor(items: i32, estimate: i32, room: i32 = 100) {
    const rt = new Rt()
    const rows = new Store<Row>(rt, rt.addStore(updateRows))
    ROWS[0] = rows
    MORE[0] = signal(rt, toI32(0))
    const ui = makeUi(rt)
    ui.viewport(200, 2400, 1)
    this.rt = rt
    this.ui = ui
    this.count = signal(rt, items)
    ui.dirty.afterLayout(rows.handler(new Row(ui), jump))
    this.list = measuredList(ui, this.count, estimate, buildRow)
    Y[0] = this.list.scroll.y
    this.list.view.height(room)
    this.input = new Input(ui)
    this.input.move(10, 10)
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
}

const rowOf = (list: VirtualList, item: i32): Row | null => {
  for (const row of list.rows) {
    if (row.index.peek() === item) {
      return row
    }
  }
  return null
}

const topOf = (list: VirtualList, item: i32): f64 => rowOf(list, item)?.slot.y() ?? NAN

// Whether the rows in view fill it, each below the one before and as high as its item is.
const isFilled = (p: Page): boolean => {
  const { list } = p
  let y = topOf(list, list.first())
  if (!(y <= 0)) {
    return false
  }
  for (let i = list.first(); i <= list.last() && i < ALL; i++) {
    const row = rowOf(list, i)
    if (row === null || Math.abs(row.slot.y() - y) > 0.01 || row.slot.h() !== toF64(high(i))) {
      return false
    }
    y += row.slot.h()
  }
  return y >= 100
}

const starts = (t: Suite): void => {
  const p = new Page(1000, 30)
  const { list } = p
  t.eqStr('the first frame has the heights that were measured', p.range(), '0-3')
  t.ok('and no gap', isFilled(p) && topOf(list, 3) === 90)
  const end = list.scroll.endY()
  t.eqStr('further down', p.to(200), '5-8')
  t.ok('the items that were measured say where it is', isFilled(p) && topOf(list, 5) === 0)
  t.ok('and how high all are', list.scroll.endY() !== end)
  p.ui.dirty.frame()
  t.eqI32('the next frame has nothing to lay out', toI32(p.ui.dirty.laidOut.length), 0)
}

// Up from a place whose rows above were never measured.
const anchors = (t: Suite): void => {
  const p = new Page(1000, 30)
  const { input, list, ui } = p
  p.to(12005)
  const first = list.first()
  t.ok('a jump finds rows to fill the view', isFilled(p))
  let isRight = true
  for (let i: i32 = 0; i < 200; i++) {
    const item = list.first()
    const before = topOf(list, item)
    input.wheel(0, -7)
    ui.dirty.frame()
    const row = rowOf(list, item)
    // Within a pixel: a place is a whole one.
    if (!isFilled(p) || row === null || Math.abs(row.slot.y() - before - 7) > 1) {
      isRight = false
    }
  }
  t.ok('what is in view moves by the wheel, and by no height that came in', isRight)
  t.ok('all the way', list.first() < first - 20)
  p.to(3)
  higher(5)
  ui.dirty.frame()
  t.ok('a row that grows in view leaves the first where it was', topOf(list, 0) === -3)
  t.ok('and moves what is below', topOf(list, 1) === 22 && topOf(list, 2) === 57)
}

const ends = (t: Suite): void => {
  const p = new Page(1000, 30)
  const { count, input, list, ui } = p
  input.focus.focus(list.view)
  input.key(KEY_END, 0, 0, ACTION_PRESS)
  ui.dirty.frame()
  t.ok('End is at the last item', isFilled(p) && list.last() === 999 && topOf(list, 999) === 40)
  count.set(500)
  ui.dirty.frame()
  t.ok('and fewer items at their last', isFilled(p) && list.last() === 499 && topOf(list, 499) === 40)
  count.set(0)
  ui.dirty.frame()
  t.eqStr('none show none', p.range(), '-1--1')
  count.set(2)
  ui.dirty.frame()
  t.eqStr('and two both', p.range(), '0-1')
  t.ok('which is all there is', list.scroll.endY() === 0 && list.scroll.y.peek() === 0)
  count.set(2147483647)
  ui.dirty.frame()
  p.to(HUGE)
  t.eqI32('the most items there can be', list.last(), 16777215)
  t.eqStr('NaN is the start', p.to(NAN), '0-3')
}

const steps = (p: Page, by: f64): void => {
  for (let i: i32 = 0; i < 300; i++) {
    p.input.wheel(0, by)
    p.ui.dirty.frame()
  }
}

const jumps = (t: Suite): void => {
  const p = new Page(ALL, 30)
  const { input, list, ui } = p
  list.scrollToIndex(600002)
  ui.dirty.frame()
  t.ok('scrollToIndex puts the item at the top', list.first() === 600002 && topOf(list, 600002) === 0 && isFilled(p))
  list.scrollToIndex(600000)
  ui.dirty.frame()
  t.ok('and one above it', list.first() === 600000 && topOf(list, 600000) === 0 && isFilled(p))
  ui.dirty.frame()
  t.ok('where it stays', topOf(list, 600000) === 0)
  list.scrollToIndex(ALL)
  ui.dirty.frame()
  t.ok('the last one is at the end', list.last() === ALL - 1 && topOf(list, ALL - 1) === 40)
  input.wheel(0, -500)
  ui.dirty.frame()
  t.ok('from which the wheel goes on', isFilled(p) && list.last() < ALL - 5)
  p.to(0)
  steps(p, 33)
  steps(p, -33)
  const nodes = p.rt.flags.length
  const size = list.rows.length
  const used = Arena.used()
  steps(p, 33)
  t.ok('a step takes nothing from the arena', Arena.used() === used)
  t.ok('and makes no row and no node', list.rows.length === size && p.rt.flags.length === nodes)
}

// Both are new to the list: the heights that put the first at the top are measured in the frame
// that goes there, and until then the list looks shorter than it is.
const firsts = (t: Suite): void => {
  const p = new Page(ALL, 30)
  p.list.scrollToIndex(ALL - 2)
  p.ui.dirty.frame()
  t.ok('an item near the end is at the top once the last one is measured', topOf(p.list, ALL - 2) === 0)
}

// 40 items of 40 on average.
const resizes = (t: Suite): void => {
  const p = new Page(40, 30)
  const { list } = p
  for (let y: i32 = 0; y <= 1600; y += 50) {
    p.to(toF64(y))
  }
  t.ok('a list whose items were all seen is as high as they are', list.scroll.endY() === 1500)
  let isRight = true
  for (let i: i32 = 0; i < 60; i++) {
    const room = ((i * 70) % 300) + 100
    list.view.height(room)
    p.to(i % 7 === 0 ? HUGE : toF64((i * 370) % 1600))
    isRight = isRight && isFilled(p) && list.scroll.endY() === 1600 - toF64(room)
  }
  t.ok('and stays so while the view changes and rows go to other items', isRight)
  list.view.height(100)
  isRight = true
  for (let i: i32 = 0; i < 40; i++) {
    p.to(toF64((i * 370) % 900))
    list.view.height(ODD - (i % 2))
    TO[0] = 1390 - toF64(i)
    p.ui.dirty.frame()
    isRight = isRight && isFilled(p) && list.scroll.y.peek() === 1390 - toF64(i)
  }
  t.ok('a row that got its item after the layout has no height for it yet', isRight)
}

// Rows of `high` where the estimate says 100, in a view of `room`.
const isFull = (rowHeight: i32, room: i32): boolean => {
  FLAT[0] = rowHeight
  const p = new Page(1000, 100, room)
  const { list } = p
  const last = rowOf(list, list.last())
  if (last === null || topOf(list, 0) !== 0) {
    return false
  }
  for (const row of list.rows) {
    if (row.index.peek() >= 0 && row.slot.h() !== toF64(rowHeight)) {
      return false
    }
  }
  return last.slot.y() < toF64(room) && last.slot.y() + last.slot.h() >= toF64(room)
}

// Rows much lower than the estimate: how many it takes is known only from the ones there are.
const lows = (t: Suite): void => {
  t.ok('rows of 10 fill a view of 1000 in one frame', isFull(10, 1000))
  t.ok('and rows of 40 one of 2000', isFull(40, 2000))
  t.ok('and rows of 77 one of 1000', isFull(77, 1000))
  FLAT[0] = 0
}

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
  const p = new Page(ALL, 30)
  const { input, list, ui } = p
  const { routing } = ui
  p.to(30000)
  flick(p)
  const from = list.scroll.y.peek()
  let isRight = isNode(routing.gliding, list.view)
  for (let ms = 1050; ms < 1500; ms += 10) {
    input.tick(toF64(ms))
    ui.dirty.frame()
    isRight = isRight && isFilled(p) && routing.gliding !== null
  }
  t.ok('a glide goes on while the heights come in', isRight && list.scroll.y.peek() > from + 200)
  p.to(60000)
  input.touch(1, 50, 30, ACTION_PRESS, 2000)
  input.touch(1, 50, 60, ACTION_MOVE, 2010)
  input.touch(1, 50, 90, ACTION_MOVE, 2020)
  input.touch(1, 50, 90, ACTION_RELEASE, 2020)
  isRight = true
  for (let ms = 2030; ms < 2500; ms += 10) {
    input.tick(toF64(ms))
    ui.dirty.frame()
    isRight = isRight && isFilled(p) && routing.gliding !== null
  }
  t.ok('and one the other way, with those above', isRight && list.first() < 1990)
  list.scrollToIndex(5000)
  for (let ms = 1500; ms < 1600; ms += 10) {
    input.tick(toF64(ms))
    ui.dirty.frame()
  }
  t.ok('scrollToIndex ends it on the item', topOf(list, 5000) === 0 && isFilled(p) && routing.gliding === null)
  flick(p)
  p.to(700)
  input.tick(1050)
  ui.dirty.frame()
  t.ok('and a write to the signal where it says', routing.gliding === null && isFilled(p) && list.first() < 30)
}

// The rows turn out lower than the estimate, and so there are more of them in a view of one size.
const keeps = (t: Suite): void => {
  const p = new Page(1000, 30)
  const { input, list, ui } = p
  list.scrollToIndex(60)
  ui.dirty.frame()
  const item: i32 = 61
  const row = rowOf(list, item)
  if (row === null) {
    t.ok('the second in view has a row', false)
    return
  }
  input.focus.focus(row.slot.children[0])
  const size = list.rows.length
  higher(-15)
  ui.dirty.frame()
  t.ok('lower rows take more of them', list.rows.length > size)
  t.ok('and one in view stays on its item', row.index.peek() === item && row.slot.y() === 5 && row.slot.h() === 15)
  t.ok('with the focus', holds(row.slot, input.focus.node()))
}

const odd = (t: Suite): void => {
  const p = new Page(1000, -5)
  t.ok('an estimate below 1 is 1', isFilled(p))
  t.eqStr('and the rows are right', p.range(), '0-3')
  const flat = new Page(10, 30)
  higher(1000)
  flat.ui.dirty.frame()
  t.eqStr('rows with no height count as 1 high', flat.range(), '0-9')
  higher(0)
  flat.ui.dirty.frame()
  t.eqStr('until they have one', flat.range(), '0-3')
  const { input, list } = new Page(1000, 30)
  let isRight = true
  input.key(KEY_TAB, 0, 0, ACTION_PRESS)
  for (let i: i32 = 0; i < 30; i++) {
    input.key(KEY_TAB, 0, 0, ACTION_PRESS)
    input.ui.dirty.frame()
    const row = rowOf(list, i)
    if (row === null || !holds(row.slot, input.focus.node()) || row.slot.y() < 0 || row.slot.y() + row.slot.h() > 100) {
      isRight = false
    }
  }
  t.ok('Tab brings every item into view, whole', isRight)
}

export const main = (): i32 => {
  const t = new Suite('ui_scroll_measured')
  starts(t)
  anchors(t)
  ends(t)
  jumps(t)
  firsts(t)
  resizes(t)
  lows(t)
  glides(t)
  keeps(t)
  odd(t)
  return t.done()
}
