// nish/ui/dirty: where a mark stops, what a frame redoes and in which order, and when a
// redraw is asked for.
import { Rt, signal, Text } from 'nish/signals'
import { Suite } from 'nish/testing'
import { Dirty } from 'nish/ui/dirty'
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

  box.grow(1)
  same('and so does a grow', tree.marked(), 'box:layout page:layout')
  tree.frame()
  label.text('c')
  same('with one the box is not fixed', tree.marked(), 'label:layout row:layout box:layout page:layout')
  tree.frame()
  box.grow(0)
  same('losing it marks around the box too', tree.marked(), 'box:layout page:layout')
  tree.frame()

  label.text('d')
  box.height(-1)
  same('a marked box that stops being fixed marks on', tree.marked(), 'label:layout row:layout box:layout page:layout')
  same('and is laid out once, and what it pushed down is painted', tree.frame(), 'layout page box row label, paint below')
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
  same('two trees are two starts', tree.frame(), 'layout other box row label, paint')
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
  same('and each part is laid out once', tree.frame(), 'layout page inner label, paint')
}

// A frame, one write to a fixed box in a column, and the frame after it.
const box = (tree: Named, name: string, b: UiNode, set: (b: UiNode) => void, want: string): void => {
  tree.frame()
  set(b)
  same(name, tree.frame(), want)
}

const contents = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const words = new Text(rt, 'a')
  const px = signal(rt, toI32(2))
  const b = tree.as('box', ui.row()).width(10).height(10)
  const bound = tree.as('bound', ui.text('')).width(10).height(10).bindText(words.ref)
  const spaced = tree.as('spaced', ui.row()).width(10).height(10)
  spaced.bindGap(px.ref).bindFontSize(px.ref)
  tree.as('column', ui.column()).child(b).child(bound).child(spaced)
  const alone = 'layout box, paint'
  box(tree, 'a gap of a fixed box is its own', b, (b: UiNode): void => { b.gap(1) }, alone)
  box(tree, 'so is a font size', b, (b: UiNode): void => { b.fontSize(1) }, alone)
  box(tree, 'and a text', b, (b: UiNode): void => { b.text('b') }, alone)
  box(tree, 'a width is not', b, (b: UiNode): void => { b.width(11) }, 'layout column box, paint')
  box(tree, 'nor is a height', b, (b: UiNode): void => { b.height(11) }, 'layout column box, paint bound spaced')
  box(tree, 'nor is a padding', b, (b: UiNode): void => { b.padding(1) }, 'layout column box, paint')
  box(tree, 'nor is a border', b, (b: UiNode): void => { b.border(1) }, 'layout column box, paint')
  const kid = tree.as('kid', ui.row())
  tree.frame()
  b.child(kid)
  same('a new child marks the box and not the column', tree.marked(), 'box:layout kid:layout')
  tree.frame()
  b.child(tree.as('late', ui.row()))
  same('and is laid out in it', tree.frame(), 'layout box late, paint')
  words.set('b')
  same('a bound text of a fixed box is its own too', tree.frame(), 'layout bound, paint')
  px.set(3)
  same('and so are bound lengths', tree.frame(), 'layout spaced, paint')
}

// The parent is a fixed box too, and what is inside it still moves.
const sizes = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const kid = tree.as('kid', ui.row()).width(10).height(10)
  const column = tree.as('column', ui.column()).width(100).height(100).child(kid)
  tree.as('page', ui.row()).child(column)
  const both = 'layout column kid, paint'
  box(tree, 'a width marks a parent that is fixed', kid, (n: UiNode): void => { n.width(20) }, both)
  box(tree, 'so does a height', kid, (n: UiNode): void => { n.height(20) }, both)
  box(tree, 'and a grow', kid, (n: UiNode): void => { n.grow(1) }, both)
  box(tree, 'and the end of one', kid, (n: UiNode): void => { n.grow(0) }, both)
}

const foreign = (mine: Ui, theirs: Ui): void => {
  const tree = new Named(theirs)
  const n = tree.as('n', theirs.row())
  tree.as('page', theirs.column()).child(n)
  tree.frame()
  mine.dirty.frame()
  const d = mine.dirty
  expect('a node of another Ui is refused for layout', !d.content(n))
  expect('for its size', !d.size(n))
  expect('and for paint', !d.paint(n))
  same('and stays unmarked', tree.marked(), '')
  expect('and no frame is asked for', !d.waiting && !theirs.dirty.waiting)
  expect('its own Ui takes it', theirs.dirty.paint(n) && theirs.dirty.size(n) && theirs.dirty.content(n))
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
  same('the marks are gone after a frame', tree.frame(), 'layout page a, paint b')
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
  contents(new Rt())
  sizes(new Rt())
  foreign(makeUi(new Rt()), makeUi(new Rt()))
  kinds(new Rt())
  redraws(new Rt())
  deep(new Rt())
  return t.done()
}
