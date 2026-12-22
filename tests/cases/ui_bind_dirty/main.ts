// nish/ui/dirty: where a mark stops, what a frame redoes and in which order, and when a
// redraw is asked for.
import { Rt, signal } from 'nish/signals'
import { Suite } from 'nish/testing'
import { Dirty } from 'nish/ui/dirty'
import { makeUi } from 'nish/ui/node'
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

class Count {
  asked: i32 = 0
}

const ASKED = new Array<Count | null>(1)

const count = (d: Dirty): void => {
  const c = ASKED[0]
  if (c !== null && d.waiting) {
    const n = c.asked
    if (n >= 0 && n < 1000) {
      c.asked = n + 1
    }
  }
}

const walks = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const label = tree.as('label', ui.text('a'))
  const row = tree.as('row', ui.row()).child(label)
  const box = tree.as('box', ui.column()).width(200).height(100).child(row)
  const below = tree.as('below', ui.text('below'))
  tree.as('page', ui.column()).child(box).child(below)
  same('a new tree is laid out from the top', tree.frame(), 'layout page box below row label, paint')

  label.text('b')
  same('a mark stops at the fixed box', tree.marked(), 'label:layout row:layout box:layout')
  same('which is where layout starts', tree.frame(), 'layout box row label, paint')

  box.gap(4)
  same('what is inside the box marks the box alone', tree.marked(), 'box:layout')
  tree.frame()
  box.width(300)
  same('its own width marks what is around it', tree.marked(), 'box:layout page:layout')
  tree.frame()

  box.flex(1)
  same('and so does a flex', tree.marked(), 'box:layout page:layout')
  tree.frame()
  label.text('c')
  same('with one the box is not fixed', tree.marked(), 'label:layout row:layout box:layout page:layout')
  tree.frame()
  box.flex(0)
  same('losing it marks around the box too', tree.marked(), 'box:layout page:layout')
  tree.frame()

  label.text('d')
  box.height(-1)
  same('a marked box that stops being fixed marks on', tree.marked(), 'label:layout row:layout box:layout page:layout')
  same('and is laid out once', tree.frame(), 'layout page box row label, paint')
  label.text('dd')
  same('a width alone is not fixed', tree.marked(), 'label:layout row:layout box:layout page:layout')
  tree.frame()
  box.height(0).width(-1)
  tree.frame()
  label.text('ddd')
  same('nor is a height alone', tree.marked(), 'label:layout row:layout box:layout page:layout')
  tree.frame()
  box.width(0)
  tree.frame()
  label.text('e')
  same('a width and a height of 0 are fixed', tree.marked(), 'label:layout row:layout box:layout')
  tree.frame()

  label.text('f')
  below.text('g')
  same('a box in a marked page is laid out through it, once', tree.frame(), 'layout page box below row label, paint')

  const other = tree.as('other', ui.row())
  tree.frame()
  label.text('h')
  other.gap(1)
  same('two trees are two starts', tree.frame(), 'layout box other row label, paint')
}

// Two fixed boxes, one in the other, where only what is inside the inner one and what
// is around the outer one changed.
const nested = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const label = tree.as('label', ui.text('a'))
  const inner = tree.as('inner', ui.row()).width(10).height(10).child(label)
  const outer = tree.as('outer', ui.row()).width(20).height(20).child(inner)
  const page = tree.as('page', ui.column()).child(outer)
  tree.frame()
  label.text('b')
  page.gap(3)
  same('a box between two marked parts is left alone', tree.marked(), 'label:layout inner:layout page:layout')
  same('and each part is laid out once', tree.frame(), 'layout inner page label, paint')
}

const kinds = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const a = tree.as('a', ui.text('a'))
  const b = tree.as('b', ui.text('b'))
  tree.as('page', ui.row()).child(a).child(b)
  tree.frame()

  a.color(1)
  b.color(1)
  a.text('A')
  same('a painted node can still need layout', tree.marked(), 'a:layout b:paint page:layout')
  same('and is then not painted twice', tree.frame(), 'layout page a, paint b')
  a.text('AA').color(2)
  same('nor when layout came first', tree.marked(), 'a:layout page:layout')
  same('the marks are gone after a frame', tree.frame(), 'layout page a, paint')
  same('and the next has nothing to do', tree.frame(), 'layout, paint')

  ui.dirty.paint(b)
  same('a widget can ask for paint', tree.frame(), 'layout, paint b')
  ui.dirty.content(b)
  same('or for layout', tree.frame(), 'layout page b, paint')

  b.color(5).color(6).background(7)
  expect('a node is queued for paint once', toI32(ui.dirty.paintDirty.length) === 1)
  same('and painted once', tree.frame(), 'layout, paint b')
  expect('and the queue is empty after', toI32(ui.dirty.paintDirty.length) === 0)
}

const redraws = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const c = new Count()
  ASKED[0] = c
  const gap = signal(rt, toI32(8))
  const ink = signal(rt, toI32(1))
  tree.as('row', ui.row().bindGap(gap.ref).bindColor(ink.ref))
  const other = tree.as('other', ui.row())
  expect('without a hook a mark still waits', ui.dirty.waiting && c.asked === 0)
  tree.frame()
  ui.dirty.requestRedraw = count

  gap.set(8)
  expect('an unchanged write asks for no frame', c.asked === 0 && !ui.dirty.waiting)
  gap.set(20)
  gap.set(24)
  ink.set(2)
  other.color(1).gap(1)
  expect('any number of writes to any node ask for one', c.asked === 1)
  tree.frame()
  expect('a frame asks for none', c.asked === 1 && !ui.dirty.waiting)
  ink.set(3)
  expect('the next write asks again', c.asked === 2)
}

const deep = (rt: Rt): void => {
  const ui = makeUi(rt)
  const leaf = ui.text('x')
  let top = leaf
  for (let i: i32 = 0; i < 100000; i++) {
    top = ui.row().child(top)
  }
  ui.dirty.frame()
  expect('a tree of any depth is laid out', toI32(ui.dirty.laidOut.length) === 100001)
}

export const main = (): i32 => {
  const t = new Suite('ui_bind_dirty')
  SUITE[0] = t
  walks(new Rt())
  nested(new Rt())
  kinds(new Rt())
  redraws(new Rt())
  deep(new Rt())
  return t.done()
}
