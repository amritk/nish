// nish/ui/node: each constant setter, what it stores, what it marks, and that a value
// the property has already marks nothing. It runs in both number modes.
import { Handler, Rt, Store } from 'nish/signals'
import { Suite } from 'nish/testing'
import { makeUi, UiError, UiNode } from 'nish/ui/node'
import { Named } from './named'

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

const NONE: string = 'layout, paint'

// Two calls of one setter with one value: the first marks `first`, the second nothing.
const twice = (tree: Named, name: string, set: (n: UiNode) => void, n: UiNode, first: string): void => {
  set(n)
  same(`${name} marks`, tree.marked(), first)
  tree.frame()
  set(n)
  same(`${name} again marks nothing`, tree.marked(), '')
  expect(`${name} again asks for no frame`, !tree.ui.dirty.waiting)
}

const checked = (n: UiNode): void => {
  n.checked(true)
}

const clicked = (n: UiNode): void => {
  n.pressed(true)
}

const HANDLERS = new Array<Store<UiNode> | null>(1)

const updateHandlers = (_rt: Rt, n: i32): boolean => {
  const s = HANDLERS[0]
  return s !== null && s.update(n)
}

const setters = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const nodes = toI32(rt.flags.length)
  const n = tree.as('n', ui.row())
  tree.as('page', ui.column()).child(tree.as('box', ui.column()).child(n).child(tree.as('next', ui.text('next'))))
  expect('a new node says what was asked for', n.isRow && n.widthPx === -1 && n.heightPx === -1 && n.alpha === 1)
  const plain = ui.column()
  expect('a column is not a row, and a text node is', !plain.isRow && ui.text('').isRow)
  expect('the other lengths start at 0', plain.gapPx === 0 && plain.paddingPx === 0)
  expect('the font at 16, the text black and no background', plain.fontPx === 16 && plain.ink === 0 && plain.fill === -1)
  plain.background(0)
  expect('a black background is a background', plain.fill === 0)
  plain.background(-0x20)
  expect('and a negative one is none', plain.fill === -1)
  expect('with neither look and no text', !plain.isChecked && !plain.isPressed && plain.shown() === '')
  tree.frame()
  same('a second frame has nothing to do', tree.frame(), NONE)

  const up = 'n:layout page:layout box:layout'
  twice(tree, 'gap', (n: UiNode): void => { n.gap(8) }, n, up)
  twice(tree, 'padding', (n: UiNode): void => { n.padding(4) }, n, up)
  twice(tree, 'fontSize', (n: UiNode): void => { n.fontSize(24) }, n, up)
  twice(tree, 'text', (n: UiNode): void => { n.text('héllo') }, n, up)
  twice(tree, 'width', (n: UiNode): void => { n.width(200) }, n, up)
  twice(tree, 'height', (n: UiNode): void => { n.height(100) }, n, up)
  twice(tree, 'color', (n: UiNode): void => { n.color(0x202020) }, n, 'n:paint')
  twice(tree, 'background', (n: UiNode): void => { n.background(0xffffff) }, n, 'n:paint')
  twice(tree, 'opacity', (n: UiNode): void => { n.opacity(0.5) }, n, 'n:paint')
  twice(tree, 'checked', (n: UiNode): void => { n.checked(true) }, n, 'n:paint')
  twice(tree, 'pressed', (n: UiNode): void => { n.pressed(true) }, n, 'n:paint')
  expect('the lengths are kept', n.gapPx === 8 && n.paddingPx === 4 && n.widthPx === 200 && n.heightPx === 100)
  expect('and the font and the text', n.fontPx === 24 && n.shown() === 'héllo')
  expect('and the colours', n.ink === 0x202020 && n.fill === 0xffffff && n.alpha === 0.5)
  expect('and the looks', n.isChecked && n.isPressed)
  expect('a constant style makes no graph node', toI32(rt.flags.length) === nodes)
  expect('and nothing was refused', n.error === UiError.None)
}

const outside = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const n = tree.as('n', ui.row())
  tree.frame()
  n.gap(-3).padding(-1).grow(-2).width(-7).height(-9).opacity(2)
  same('a value outside its range that counts as the present one marks nothing', tree.marked(), '')
  n.fontSize(-1)
  expect('a negative font size is 0', n.fontPx === 0)
  tree.frame()
  const nan = toF64(0) / toF64(0)
  n.opacity(nan)
  expect('NaN is transparent', n.alpha === 0)
  tree.frame()
  n.opacity(nan).opacity(-1)
  same('and marks once', tree.marked(), '')
}

const children = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const a = tree.as('a', ui.row())
  const b = tree.as('b', ui.row())
  const page = tree.as('page', ui.column()).child(a)
  tree.frame()
  page.child(b)
  same('a new child marks what holds it', tree.marked(), 'b:layout page:layout')
  same('it is laid out in its new place, and the first child is not again', tree.frame(), 'layout page b, paint')
  const late = tree.as('late', ui.row())
  page.child(late)
  same('one made since is laid out with it', tree.frame(), 'layout page late, paint')

  const other = ui.column().child(a)
  expect('a child of another node is refused', other.error === UiError.BadChild && toI32(other.children.length) === 0)
  a.child(a)
  expect('a node is not its own child', a.error === UiError.BadChild && toI32(a.children.length) === 0)
  const alone = ui.row()
  alone.child(alone)
  expect('even without a parent', alone.error === UiError.BadChild && toI32(alone.children.length) === 0)
  b.child(page)
  expect('nor is what holds it', b.error === UiError.BadChild && page.parent === null)
  const c = tree.as('c', ui.row())
  b.child(c)
  tree.frame()
  c.child(page)
  expect('nor is what holds that', c.error === UiError.BadChild && toI32(c.children.length) === 0 && page.parent === null)
  const foreign = makeUi(new Rt()).row()
  const mine = ui.row().child(foreign).gap(3)
  expect('nor is a node of another Ui, and the chain goes on', mine.error === UiError.BadChild && mine.gapPx === 3)
  same('and a refused child marks none of them', tree.marked(), '')
}

const clicks = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const handlers = new Store<UiNode>(rt, rt.addStore(updateHandlers))
  HANDLERS[0] = handlers
  const button = tree.as('button', ui.text('ok'))
  tree.frame()
  const h: Handler = handlers.handler(button, clicked)
  button.onClick(h)
  same('a handler marks nothing', tree.marked(), '')
  const click = button.click
  expect('the handler is the one to fire', click !== null && click.fire())
  same('and it sets a look', tree.marked(), 'button:paint')
  tree.frame()
  const second = handlers.handler(button, checked)
  button.onClick(second)
  const now = button.click
  expect('a second handler takes its place', now !== null && now.fire() && button.isChecked)
  h.dispose()
  expect('a disposed one answers false', click !== null && !click.fire())
}

export const main = (): i32 => {
  const t = new Suite('ui_bind_setters')
  SUITE[0] = t
  setters(new Rt())
  outside(new Rt())
  children(new Rt())
  clicks(new Rt())
  return t.done()
}
