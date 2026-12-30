// nish/ui/virtual-list with rows as high as what is in them: a height is known once a row was
// near the view, and what is in view stays where it is while the heights come in.
import { Rt, Signal, signal, Store } from 'nish/signals'
import { ACTION_PRESS, KEY_END, KEY_TAB } from 'nish/term'
import { Suite } from 'nish/testing'
import { holds, Input } from 'nish/ui/events'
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
const high = (i: i32): i32 => (i >= 0 ? 20 + (i % 5) * 10 : 0)

const height = (row: Row): i32 => {
  const more: i32 = MORE[0]?.get() ?? 0
  const i = high(row.index.get())
  return more >= 0 && more < 1000 && i >= 0 && i < 1000 ? i + more : 0
}

// Scrolls while a frame is laid out, before the list hears of it.
class Jump {
  to: f64 = -1
  y: Signal<f64> | null = null
}

const JUMPS = new Array<Store<Jump> | null>(1)

const updateJumps = (_rt: Rt, n: i32): boolean => JUMPS[0]?.update(n) ?? false

const jump = (j: Jump): void => {
  const y = j.y
  if (j.to >= 0 && y !== null) {
    y.set(j.to)
    j.to = -1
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
  readonly jump: Jump = new Jump()

  constructor(items: i32, estimate: i32) {
    const rt = new Rt()
    ROWS[0] = new Store<Row>(rt, rt.addStore(updateRows))
    MORE[0] = signal(rt, toI32(0))
    const ui = makeUi(rt)
    ui.viewport(200, 600, 1)
    this.rt = rt
    this.ui = ui
    this.count = signal(rt, items)
    const early = new Store<Jump>(rt, rt.addStore(updateJumps))
    JUMPS[0] = early
    ui.dirty.afterLayout(early.handler(this.jump, jump))
    this.list = measuredList(ui, this.count, estimate, buildRow)
    this.jump.y = this.list.scroll.y
    this.list.view.height(100)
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
    const room = 100 + ((i * 70) % 300)
    list.view.height(room)
    p.to(i % 7 === 0 ? HUGE : toF64((i * 370) % 1600))
    isRight = isRight && isFilled(p) && list.scroll.endY() === 1600 - toF64(room)
  }
  t.ok('and stays so while the view changes and rows go to other items', isRight)
  list.view.height(100)
  isRight = true
  for (let i: i32 = 0; i < 40; i++) {
    p.to(toF64((i * 370) % 900))
    list.view.height(101 - (i % 2))
    p.jump.to = 1390 - toF64(i)
    p.ui.dirty.frame()
    isRight = isRight && isFilled(p) && list.scroll.y.peek() === 1390 - toF64(i)
  }
  t.ok('a row that got its item after the layout has no height for it yet', isRight)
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
  odd(t)
  return t.done()
}
