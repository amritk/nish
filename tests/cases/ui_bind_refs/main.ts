// nish/ui/node: each bind setter, a second binding of one property, a value set by hand
// over a binding, and the refs a node refuses.
import { Rt, Scope, Signal, signal, Store, Text, TextBuf } from 'nish/signals'
import { Suite } from 'nish/testing'
import { makeUi, Ui, UiError, UiNode } from 'nish/ui/node'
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

const HALF: f64 = 0.5

const each = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const px = signal(rt, toI32(1))
  const ink = signal(rt, toI32(1))
  const alpha = signal(rt, HALF)
  const on = signal(rt, false)
  const words = new Text(rt, 'ada')

  tree.as('gap', ui.row().bindGap(px.ref))
  tree.as('padding', ui.row().bindPadding(px.ref))
  const width = tree.as('width', ui.row().bindWidth(px.ref))
  const height = tree.as('height', ui.row().bindHeight(px.ref))
  const flex = tree.as('flex', ui.row().bindFlex(px.ref))
  const font = tree.as('font', ui.row().bindFontSize(px.ref))
  const color = tree.as('color', ui.row().bindColor(ink.ref))
  const fill = tree.as('fill', ui.row().bindBackground(ink.ref))
  const seen = tree.as('opacity', ui.row().bindOpacity(alpha.ref))
  const checked = tree.as('checked', ui.row().bindChecked(on.ref))
  const pressed = tree.as('pressed', ui.row().bindPressed(on.ref))
  const text = tree.as('text', ui.text('').bindText(words.ref))
  expect('a binding sets the value at once', width.widthPx === 1 && seen.alpha === 0.5 && text.shown() === 'ada')
  tree.frame()

  px.set(1)
  ink.set(1)
  alpha.set(0.5)
  on.set(false)
  words.set('ada')
  same('writing what is there marks nothing', tree.marked(), '')
  px.set(2)
  same('an i32 length', tree.marked(), 'gap:layout padding:layout width:layout height:layout flex:layout font:layout')
  expect('reaches each node', height.heightPx === 2 && flex.flexShare === 2 && font.fontPx === 2)
  tree.frame()
  ink.set(2)
  same('a colour', tree.marked(), 'color:paint fill:paint')
  expect('reaches both', color.ink === 2 && fill.fill === 2)
  tree.frame()
  alpha.set(0.25)
  same('an opacity', tree.marked(), 'opacity:paint')
  expect('reaches the node', seen.alpha === 0.25)
  tree.frame()
  on.set(true)
  same('a boolean', tree.marked(), 'checked:paint pressed:paint')
  expect('reaches both looks', checked.isChecked && pressed.isPressed)
  tree.frame()
  words.splice(3, 3, ' löve')
  same('an edit of a text', tree.marked(), 'text:layout')
  expect('shows it', text.shown() === 'ada löve')
  words.dispose()
  expect('and the node keeps its bytes after the text is gone', text.shown() === 'ada löve')
}

const again = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const first = signal(rt, toI32(1))
  const second = signal(rt, toI32(2))
  const other = signal(rt, toI32(3))
  const n = tree.as('n', ui.row().bindPadding(other.ref).bindGap(first.ref).bindGap(second.ref))
  expect('a second binding of one property wins', n.gapPx === 2 && n.error === UiError.None)
  tree.frame()
  first.set(10)
  same('the first one is gone', tree.marked(), '')
  second.set(20)
  other.set(30)
  expect('the second follows, and so does another property', n.gapPx === 20 && n.paddingPx === 30)
  tree.frame()

  n.gap(5)
  expect('a value set by hand holds', n.gapPx === 5)
  second.set(21)
  expect('until what it follows changes', n.gapPx === 21)
  tree.frame()

  second.dispose()
  same('disposing the signal marks nothing', tree.marked(), '')
  expect('and the value stays', n.gapPx === 21)
}

const thrice = (rt: Rt): void => {
  const first = signal(rt, toI32(1))
  const second = signal(rt, toI32(2))
  const third = signal(rt, toI32(3))
  const n = makeUi(rt).row().bindGap(first.ref).bindGap(second.ref).bindGap(third.ref)
  second.set(20)
  expect('a third binding ends the second', n.gapPx === 3)
}

const byHand = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const words = new Text(rt, 'one')
  const n = tree.as('n', ui.text('').bindText(words.ref))
  tree.frame()
  n.text('one')
  same('setting by hand the text a binding shows marks nothing', tree.marked(), '')
  n.text('two')
  expect('another one is shown', n.shown() === 'two')
  same('and marks', tree.marked(), 'n:layout')
  tree.frame()
  words.set('three')
  expect('until the text changes', n.shown() === 'three')
}

class Cx {
  ui: Ui
  on: Signal<i32>
  made: UiNode | null = null
  constructor(ui: Ui, on: Signal<i32>) {
    this.ui = ui
    this.on = on
  }
}

const refused = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const gap = signal(rt, toI32(8))
  const n = tree.as('n', ui.row().bindGap(gap.ref))
  tree.frame()
  const gone = signal(rt, toI32(9))
  gone.dispose()
  const nodes = toI32(rt.flags.length)

  const foreign = new Rt()
  const px = signal(foreign, toI32(5))
  const half = signal(foreign, HALF)
  const on = signal(foreign, true)
  const words = new Text(foreign, 'theirs')
  const theirs = ui.row().bindGap(px.ref).padding(3)
  expect('a ref of another graph is refused, and the chain goes on', theirs.error === UiError.DeadRef && theirs.paddingPx === 3)
  expect('and sets nothing', theirs.gapPx === 0)
  const a = ui.row().bindOpacity(half.ref)
  expect('so is one of an f64', a.error === UiError.DeadRef && a.alpha === 1)
  const b = ui.row().bindChecked(on.ref)
  expect('of a boolean', b.error === UiError.DeadRef && !b.isChecked)
  const c = ui.text('mine').bindText(words.ref)
  expect('and of a text', c.error === UiError.DeadRef && c.shown() === 'mine')

  n.bindGap(gone.ref)
  expect('a disposed ref is refused', n.error === UiError.DeadRef && n.gapPx === 8)
  n.child(n)
  expect('the first reason is the one kept', n.error === UiError.DeadRef)
  expect('and no refusal leaves a graph node', toI32(rt.flags.length) === nodes)
  gap.set(11)
  expect('the binding there was goes on', n.gapPx === 11)
}

const STORE = new Array<Store<Cx> | null>(1)

const update = (_rt: Rt, n: i32): boolean => {
  const s = STORE[0]
  return s !== null && s.update(n)
}

// A computed may not make effects, so a bind setter called in one is refused.
const bindsInside = (c: Cx): i32 => {
  const n = c.made
  if (n !== null) {
    n.bindGap(c.on.ref)
  }
  return c.on.get()
}

const busy = (rt: Rt): void => {
  const ui = makeUi(rt)
  const before = signal(rt, toI32(4))
  const c = new Cx(ui, signal(rt, toI32(7)))
  const store = new Store<Cx>(rt, rt.addStore(update))
  STORE[0] = store
  const n = ui.row().bindGap(before.ref)
  c.made = n
  expect('the computed answers', store.computedI32(c, bindsInside).get() === 7)
  expect('and the binding made in it is refused', n.error === UiError.NoBinding && n.gapPx === 4)
  before.set(6)
  expect('while the one before goes on', n.gapPx === 6)
}

const say = (c: Cx, out: TextBuf): void => {
  out.str(c.on.get() === 7 ? 'seven' : 'other')
}

// The batch runs the binding after its text is gone and another has its slot.
const swapped = (rt: Rt): void => {
  const c = new Cx(makeUi(rt), signal(rt, toI32(7)))
  const store = new Store<Cx>(rt, rt.addStore(update))
  STORE[0] = store
  const words = store.computedStr(c, say)
  const n = c.ui.text('').bindText(words)
  expect('a computed text is shown', n.shown() === 'seven')
  rt.begin()
  c.on.set(8)
  words.peek()
  words.dispose()
  store.computedStr(c, say)
  rt.end()
  same('and stays when it is disposed in the batch that changes it', n.shown(), 'seven')
}

const closed = (rt: Rt): void => {
  const ui = makeUi(rt)
  const gap = signal(rt, toI32(4))
  const n = ui.row().bindGap(gap.ref)
  rt.close()
  n.bindPadding(gap.ref).width(3)
  expect('a closed graph binds nothing, and constants still work', n.error === UiError.DeadRef && n.widthPx === 3)
}

const scoped = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const gap = signal(rt, toI32(8))
  const words = new Text(rt, 'kept')
  const n = tree.as('n', ui.row())
  const scope = new Scope(rt)
  scope.enter()
  n.bindGap(gap.ref).bindText(words.ref)
  scope.leave()
  tree.frame()
  expect('disposing the scope', scope.dispose())
  gap.set(40)
  words.set('new')
  same('ends its bindings', tree.marked(), '')
  expect('and the last values stay', n.gapPx === 8 && n.shown() === 'kept')
}

export const main = (): i32 => {
  const t = new Suite('ui_bind_refs')
  SUITE[0] = t
  each(new Rt())
  again(new Rt())
  thrice(new Rt())
  byHand(new Rt())
  refused(new Rt())
  busy(new Rt())
  swapped(new Rt())
  closed(new Rt())
  scoped(new Rt())
  return t.done()
}
