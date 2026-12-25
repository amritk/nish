// nish/ui/dirty with nish/ui/layout: which nodes a frame lays out again, by name, and
// where the boxes are after it. A text of 16 pixels has letters of 12 by 16.
import { Rt } from 'nish/signals'
import { Suite } from 'nish/testing'
import { Dirty, Mark } from 'nish/ui/dirty'
import { Measured } from 'nish/ui/layout'
import { makeUi, UiNode } from 'nish/ui/node'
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

const box = (n: UiNode): string => `${n.x()} ${n.y()} ${n.w()} ${n.h()}`

// Only the way from what changed to the box that holds it is laid out. What a new size
// pushes along is painted, and what stays is neither.
const paths = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const title = tree.as('title', ui.text('ab'))
  const left = tree.as('left', ui.row()).child(title)
  const icon = tree.as('icon', ui.text('i'))
  const right = tree.as('right', ui.row()).child(icon)
  const bar = tree.as('bar', ui.row()).child(left).child(right)
  const word = tree.as('word', ui.text('word'))
  const body = tree.as('body', ui.column()).child(word)
  const card = tree.as('card', ui.column()).width(200).height(100).child(bar).child(body)
  const foot = tree.as('foot', ui.text('foot'))
  tree.as('page', ui.column()).child(card).child(foot)
  expect('a box is empty before the first frame', box(card) === '0 0 0 0')
  tree.frame()
  same('the icon is after the title', box(icon), '24 0 12 16')

  title.text('abc')
  same('a wider text lays out its way up', tree.frame(), 'layout card bar left title, paint right icon')
  same('and moves the icon along', box(icon), '36 0 12 16')
  title.text('xyz')
  same('one of the same width moves nothing', tree.frame(), 'layout card bar left title, paint')
  title.fontSize(32)
  same('a taller one moves the body too', tree.frame(), 'layout card bar left right title icon, paint body word')
  same('which is below it', box(word), '0 32 200 16')
  expect('the foot is where it was', foot.y() === 100)
  body.gap(5)
  same('a gap with nothing to part reaches no child', tree.frame(), 'layout card body, paint')
}

// What a fixed box in a fixed box holds is laid out from the inner one alone.
const boxes = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const label = tree.as('label', ui.text('a'))
  const inner = tree.as('inner', ui.row()).width(50).height(20).child(label)
  const outer = tree.as('outer', ui.row()).width(80).height(40).padding(5).child(inner)
  tree.as('page', ui.column()).padding(3).child(outer)
  tree.frame()
  label.text('ab')
  same('a fixed box in a fixed box', tree.frame(), 'layout inner label, paint')
  same('keeps its place in the window', box(label), '8 8 24 20')
  outer.paddingLeft(9)
  same('a padding moves what is in the box', tree.frame(), 'layout page outer, paint inner label')
  same('all the way down', box(label), '12 8 24 20')
}

// How far an item shrinks, and the least it can be, depend on its own padding, so
// the padding of a box with both sizes set is its parent's to lay out too.
const edges = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const a = tree.as('a', ui.row()).width(60).height(10).minWidth(0)
  const b = tree.as('b', ui.row()).width(60).height(10).minWidth(0)
  tree.as('tight', ui.row()).width(100).height(10).child(a).child(b)
  const c = tree.as('c', ui.row()).width(140).height(80).maxWidth(0)
  tree.as('start', ui.column()).itemsStart().child(c)
  tree.frame()
  same('two boxes shrink alike', `${box(a)}, ${box(b)}`, '0 0 50 10, 50 0 50 10')
  a.paddingLeft(20)
  same('a padding is not shrunk', tree.frame(), 'layout tight a b, paint')
  same('so its box gives up less', `${box(a)}, ${box(b)}`, '0 0 52 10, 52 0 48 10')
  c.padding(3)
  same('a box is at least its padding', tree.frame(), 'layout start c, paint')
  same('whatever its limit', box(c), '0 0 6 80')
  c.border(1)
  tree.frame()
  same('and its border', box(c), '0 0 8 80')
}

// A size that is set does not make a box fixed when its parent has to look inside.
const looked = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const word = tree.as('word', ui.text('ab'))
  const item = tree.as('item', ui.row()).width(80).height(20).child(word)
  tree.as('narrow', ui.row()).width(10).height(40).child(item)
  tree.frame()
  same('an item shrinks to its text', box(item), '0 0 24 20')
  word.text('abcd')
  same('so its text lays out the row', tree.frame(), 'layout narrow item word, paint')
  same('and it is as wide as that', box(item), '0 0 48 20')

  const small = tree.as('small', ui.text('s'))
  const inner = tree.as('inner', ui.row()).width(40).height(40).child(small)
  const holder = tree.as('holder', ui.row()).width(40).height(50).child(inner)
  const beside = tree.as('beside', ui.text('b'))
  const line = tree.as('line', ui.row().itemsBaseline()).child(holder).child(beside)
  tree.frame()
  same('two baselines meet', box(beside), '40 0 12 16')
  small.fontSize(32)
  same('a baseline two boxes down lays out the line', tree.frame(), 'layout line holder inner small, paint beside')
  same('and moves what is beside it', box(beside), '40 14 12 16')
  line.itemsStart()
  tree.frame()
  same('which without baselines is at the top', box(beside), '40 0 12 16')
  small.fontSize(16)
  same('and the box is fixed again', tree.frame(), 'layout holder inner small, paint')
}

// A size alone does not make a box fixed: one that its padding is larger than, or that
// starts from a `basis`, is its parent's to lay out too.
const loose = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const words: UiNode[] = []
  const wide = tree.as('wide', ui.row()).width(9).height(30).padding(5)
  const high = tree.as('high', ui.row()).width(30).height(9).padding(5)
  const based = tree.as('based', ui.row()).width(30).height(30).minWidth(0).basis(20)
  const share = tree.as('share', ui.row()).width(30).height(30).minWidth(0).basisPct(20)
  const fixed = tree.as('fixed', ui.row()).width(10).height(10).padding(5)
  const page = tree.as('page', ui.row()).width(300).height(40)
  for (const n of [wide, high, based, share, fixed]) {
    const word = ui.text('a')
    words.push(word)
    page.child(n.child(word))
  }
  tree.frame()
  const got: string[] = []
  for (const word of words) {
    word.text('b')
    got.push(tree.marked())
    ui.dirty.frame()
  }
  same('a loose box marks its parent', got.join(', '), 'wide:layout page:layout, high:layout page:layout, based:layout page:layout, share:layout page:layout, fixed:layout')
}

// A percentage in a box is of a height that is set or stretched, not of one that the
// content made, so a box can keep its size and still have to be laid out again.
const stretched = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const share = tree.as('share', ui.text('a')).heightPct(25)
  const inner = tree.as('inner', ui.column()).child(share).child(ui.text('b'))
  const page = tree.as('page', ui.row().itemsStart()).height(32).child(inner)
  tree.frame()
  same('a share of a height from the content is none', `${box(inner)}, ${box(share)}`, '0 0 12 32, 0 0 12 16')
  page.itemsStretch()
  tree.frame()
  same('one of a stretched height is a share', `${box(inner)}, ${box(share)}`, '0 0 12 32, 0 0 12 8')
}

// Each of a property's sides counts, whichever of them is new.
const sides = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const bare = tree.as('bare', ui.row())
  same('a new node is laid out', tree.frame(), 'layout bare, paint')
  bare.paddingTop(5).paddingRight(5).paddingBottom(5)
  tree.frame()
  bare.padding(5)
  same('the first side alone is a change', tree.frame(), 'layout bare, paint')
  bare.padding(5)
  same('and none is not', tree.frame(), 'layout, paint')
}

// A tree that had frames of its own before it was put in another.
const attached = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const leaf = tree.as('leaf', ui.text('ab'))
  const part = tree.as('part', ui.row()).padding(2).child(leaf)
  same('alone it is laid out as a tree', tree.frame(), 'layout part leaf, paint')
  same('at the corner of the window', box(leaf), '2 2 24 16')
  const head = tree.as('head', ui.text('head'))
  const page = tree.as('page', ui.column()).child(head)
  tree.frame()
  page.child(part)
  same('in a page it is laid out there', tree.frame(), 'layout page part, paint leaf')
  same('and has moved', box(leaf), '2 18 24 16')

  const kid = tree.as('kid', ui.text('k'))
  const fixed = tree.as('fixed', ui.row()).width(30).height(20).child(kid)
  tree.frame()
  same('so does a fixed box', box(kid), '0 0 12 20')
  page.child(fixed)
  same('whose content only moves', tree.frame(), 'layout page fixed, paint kid')
  same('with it', box(kid), '0 36 12 20')

  ui.viewport(200, 100, 1)
  same('a window is of the trees there are now', tree.marked(), 'page:layout')
  same('and stretches what it reaches', tree.frame(), 'layout page head part, paint')
  expect('to its width', page.w() === 200 && page.h() === 56 && part.w() === 200)
  expect('and not the fixed box', fixed.w() === 30)
}

const windows = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const a = tree.as('a', ui.row()).grow(1).height(9)
  const b = tree.as('b', ui.row()).grow(1).height(9)
  const page = tree.as('page', ui.row()).child(a).child(b)
  ui.viewport(25, 9, 1)
  tree.frame()
  same('an edge is a whole pixel', `${box(a)}, ${box(b)}`, '0 0 13 9, 13 0 12 9')
  ui.viewport(25, 9, 1)
  same('the same window marks nothing', tree.marked(), '')
  ui.viewport(25, 9, 2)
  tree.frame()
  same('or half of one at a scale of 2', `${box(a)}, ${box(b)}`, '0 0 12.5 9, 12.5 0 12.5 9')
  ui.viewport(25, 9, 0)
  tree.frame()
  same('a scale of 0 is 1', box(a), '0 0 13 9')
  page.widthPct(50).heightPct(50)
  ui.viewport(80, 60, 1)
  tree.frame()
  same('the top can be a share of the window', box(page), '0 0 40 30')
  ui.viewport(-1, -1, 1)
  tree.frame()
  same('which without one is that of its content', box(page), '0 0 0 9')

  // A new scale is another picture of every box, so each is painted.
  const part = tree.as('part', ui.row()).width(1).height(1)
  const holder = tree.as('holder', ui.row()).width(20).height(20).justifyCenter().child(part)
  tree.as('other', ui.column()).child(holder)
  tree.frame()
  same('half a pixel is rounded', box(part), '10 0 1 1')
  ui.viewport(-1, -1, 2)
  same('a new scale lays out and paints all', tree.frame(), 'layout other page, paint holder part a b')
  same('and rounds to the half', box(part), '9.5 0 1 1')
  a.height(8)
  same('which the frame after it does not repeat', tree.frame(), 'layout page a, paint')
  ui.viewport(-1, -1, 1)
  ui.viewport(50, -1, 1)
  same('a window set again keeps the new scale', tree.frame(), 'layout page a b other, paint holder part')
}

const pictures = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const photo = tree.as('photo', ui.image(40, 20))
  const under = tree.as('under', ui.text('u'))
  tree.as('page', ui.column().itemsStart()).child(photo).child(under)
  tree.frame()
  same('an image has its own size', box(photo), '0 0 40 20')
  photo.width(20)
  tree.frame()
  same('and its shape at another width', box(photo), '0 0 20 10')
  expect('the text is under it', under.y() === 10)
  photo.widthAuto().height(40)
  tree.frame()
  same('or another height', box(photo), '0 0 80 40')
  photo.height(20).padding(5)
  tree.frame()
  same('which holds its padding too', box(photo), '0 0 30 20')
  photo.heightAuto().maxHeight(20)
  tree.frame()
  same('or under a limit', box(photo), '0 0 30 20')
  photo.maxHeightNone().padding(0).selfStretch()
  ui.viewport(100, -1, 1)
  tree.frame()
  same('or stretched', box(photo), '0 0 100 50')
  photo.selfAuto().width(30).aspectRatio(1)
  tree.frame()
  same('unless another shape is set', box(photo), '0 0 30 30')
  photo.aspectRatio(0).height(40)
  tree.frame()
  same('or both sides are', box(photo), '0 0 30 40')

  const thin = tree.as('thin', ui.image(40, 20)).height(10)
  const square = tree.as('square', ui.image(40, 20)).height(10).aspectRatio(1)
  tree.as('line', ui.row()).width(1).child(thin).child(square)
  tree.frame()
  same('it shrinks to no less than its shape asks', `${box(thin)}, ${box(square)}`, '0 0 20 10, 20 0 10 10')
  const none = tree.as('none', ui.image(-4, -4))
  tree.as('empty', ui.row().itemsStart()).child(none)
  tree.frame()
  same('a negative size is none', box(none), '0 0 0 0')
}

const QUIET = new Array<UiNode | null>(1)
const TREE = new Array<Named | null>(1)
const ASKED = new Array<i32>(1)

const WIDE: f64 = 30

// A widget that measures itself: 30 wide, or the room when that is less. It writes to
// other nodes and asks for a frame, all of which the frame it runs in must leave.
const measureOwn = (n: UiNode, room: f64, out: Measured): void => {
  out.w = Math.min(WIDE, room)
  out.h = (WIDE * WIDE) / out.w
  out.baseline = out.h
  const tree = TREE[0]
  const quiet = QUIET[0]
  if (tree !== null && quiet !== null && n.w() === 0) {
    quiet.background(4)
    tree.ui.dirty.frame()
    for (const c of tree.ui.dirty.layoutDirty) {
      c.gap(7).background(9)
    }
  }
}

const count = (d: Dirty): void => {
  const n = ASKED[0]
  if (d.waiting && n >= 0 && n < 1000) {
    ASKED[0] = n + 1
  }
}

const measured = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const own = tree.as('own', ui.row())
  const quiet = tree.as('quiet', ui.row()).width(5).height(5)
  const page = tree.as('page', ui.column()).itemsStart().child(own).child(quiet)
  tree.frame()
  ui.layout.measure = measureOwn
  TREE[0] = tree
  QUIET[0] = quiet
  ui.dirty.requestRedraw = count
  ui.dirty.content(own)
  ASKED[0] = 0
  same('a frame lays out what a widget measures', tree.frame(), 'layout page own, paint quiet')
  same('with what it answered', box(own), '0 0 30 30')
  same('what it marked waits for the next frame', tree.marked(), 'quiet:paint page:layout')
  expect('which was asked for once', ui.dirty.waiting && ASKED[0] === 1)
  expect('and what it set is set', page.gapPx === 7 && page.fill === 9)
  same('the next frame does it', tree.frame(), 'layout page, paint quiet')
  expect('and nothing waits', !ui.dirty.waiting && ASKED[0] === 1)
  page.width(20)
  tree.frame()
  same('less room is another question', box(own), '0 0 20 45')
  own.color(3)
  expect('a colour still asks', own.mark === Mark.Paint && ui.dirty.waiting)
}

const ANSWER = new Array<f64>(1)

const answers = (_n: UiNode, _room: f64, out: Measured): void => {
  out.w = ANSWER[0]
  out.h = ANSWER[0]
  out.baseline = ANSWER[0]
}

const finite = (n: UiNode): boolean => {
  const sum = n.x() + n.y() + n.w() + n.h()
  return sum - sum === 0 && n.w() >= 0 && n.h() >= 0
}

// Each box is ten million times the one around it, which no number holds for long.
const nested = (rt: Rt, isRow: boolean, onBaseline: boolean): boolean => {
  const ui = makeUi(rt)
  ui.viewport(400, 300, 1)
  let last = ui.row().width(100).height(100)
  let ok = true
  const all: UiNode[] = [last]
  for (let i: i32 = 0; i < 60; i++) {
    const n = isRow ? ui.row() : ui.column()
    n.widthPct(1e9).heightPct(1e9).flexWrap()
    if (onBaseline) {
      n.itemsBaseline()
    }
    const x = ui.text('x').grow(1e9).shrink(1e9).aspectRatio(1e9)
    last.child(n).child(ui.row().widthPct(0).heightPct(0).grow(1).child(ui.text('q'))).child(x)
    all.push(n)
    all.push(x)
    last = n
  }
  ui.dirty.frame()
  for (const n of all) {
    ok = ok && finite(n)
  }
  return ok
}

// An image almost without a width, which a width of its own makes very high.
const answersThin = (n: UiNode, _room: f64, out: Measured): void => {
  out.w = n.isImage ? 1e-320 : 10
  out.h = 100
  out.baseline = 7
}

// How large a text and the row around it are when the measure function answers `v`.
const answered = (rt: Rt, v: f64): string => {
  const ui = makeUi(rt)
  ui.layout.measure = answers
  ANSWER[0] = v
  const a = ui.text('a')
  const top = ui.row().itemsBaseline().flexWrap().child(ui.column().itemsBaseline().child(a))
  ui.dirty.frame()
  return finite(a) && finite(top) ? `${a.w()} ${a.h()} ${top.h()}` : 'not finite'
}

// A box is never Infinity or NaN, whatever it is made of.
const limits = (rt: Rt): void => {
  expect('nested percentages of a row end', nested(rt, true, false))
  expect('and on a baseline', nested(rt, true, true))
  expect('and of a column', nested(rt, false, false))
  expect('and on its baseline', nested(rt, false, true))
  same('NaN is no size', answered(rt, 0.0 / 0.0), '0 0 0')
  same('nor is less than nothing', answered(rt, -5.0), '0 0 0')
  const most = '1000000000000 1000000000000 1000000000000'
  same('Infinity is the longest there is', answered(rt, 1.0 / 0.0), most)
  same('and so is what is longer than that', answered(rt, 1e308), most)
  const ui = makeUi(new Rt())
  const thin = ui.text('a').aspectRatio(1e-320).minWidth(0).basis(100)
  ui.column().height(500).child(thin)
  const wide = ui.image(100, 100).width(1000000000).aspectRatio(1e-9)
  const beside = ui.image(10, 10)
  const page = ui.row().itemsBaseline().child(wide).child(beside)
  ui.dirty.frame()
  same('a ratio of almost nothing is a ratio', `${thin.h()}`, '100')
  expect('the longest image is the longest box', wide.h() === 1e12 && page.h() === 1e12)
  same('and ends where one beside it does', box(beside), '1000000000 999999999990 10 10')
  const other = makeUi(new Rt())
  other.layout.measure = answersThin
  const high = other.image(1, 1).width(100)
  const low = other.text('a')
  other.row().itemsBaseline().child(high).child(low)
  other.dirty.frame()
  expect('an image that is measured has a baseline that ends', finite(high) && finite(low))
}

export const main = (): i32 => {
  const t = new Suite('ui_layout_dirty')
  SUITE[0] = t
  paths(new Rt())
  boxes(new Rt())
  edges(new Rt())
  looked(new Rt())
  loose(new Rt())
  stretched(new Rt())
  sides(new Rt())
  attached(new Rt())
  windows(new Rt())
  pictures(new Rt())
  measured(new Rt())
  limits(new Rt())
  return t.done()
}
