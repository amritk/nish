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

const QUARTER: f64 = 0.25
const HALF: f64 = 0.5
const ONE: f64 = 1
const TWO: f64 = 2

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

// A binding goes through the setter that compares and clamps.
const clamped = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const px = signal(rt, toI32(-3))
  const alpha = signal(rt, TWO)
  const n = tree.as('n', ui.row())
  tree.frame()
  n.bindGap(px.ref).bindPadding(px.ref).bindFlex(px.ref).bindWidth(px.ref).bindHeight(px.ref).bindOpacity(alpha.ref)
  same('a bound value past an end that counts as the present one marks nothing', tree.marked(), '')
  expect('and asks for no frame', !ui.dirty.waiting)
  expect('a length ends at 0', n.gapPx === 0 && n.paddingPx === 0 && n.flexShare === 0)
  expect('a size at -1 and an opacity at 1', n.widthPx === -1 && n.heightPx === -1 && n.alpha === 1)
  alpha.set(-1)
  expect('and at 0', n.alpha === 0)
  n.bindFontSize(px.ref)
  expect('a font size ends at 0', n.fontPx === 0)
}

const unchanged = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const zero = signal(rt, toI32(0))
  const auto = signal(rt, toI32(-1))
  const font = signal(rt, toI32(16))
  const one = signal(rt, ONE)
  const off = signal(rt, false)
  const n = tree.as('n', ui.row())
  tree.frame()
  n.bindGap(zero.ref).bindPadding(zero.ref).bindFlex(zero.ref).bindWidth(auto.ref).bindHeight(auto.ref)
  n.bindFontSize(font.ref)
  same('binding the length that is there marks nothing', tree.marked(), '')
  n.bindColor(zero.ref).bindBackground(zero.ref).bindOpacity(one.ref)
  same('nor does the colour or the opacity', tree.marked(), '')
  n.bindChecked(off.ref).bindPressed(off.ref)
  same('nor does the look', tree.marked(), '')
  expect('and no frame is asked for', !ui.dirty.waiting && n.error === UiError.None)
}

// One of each kind of value, on one node, each bound twice.
const rebound = (rt: Rt): void => {
  const ui = makeUi(rt)
  const tree = new Named(ui)
  const px = signal(rt, toI32(1))
  const alpha = signal(rt, HALF)
  const on = signal(rt, false)
  const words = new Text(rt, 'one')
  const n = tree.as('n', ui.text(''))
  n.bindGap(px.ref).bindOpacity(alpha.ref).bindChecked(on.ref).bindPressed(on.ref).bindText(words.ref)
  expect('a binding of each kind is made', n.error === UiError.None && toI32(n.bindings.length) === 5)

  const px2 = signal(rt, toI32(2))
  const alpha2 = signal(rt, QUARTER)
  const on2 = signal(rt, false)
  const words2 = new Text(rt, 'two')
  n.bindGap(px2.ref).bindOpacity(alpha2.ref).bindChecked(on2.ref).bindPressed(on2.ref).bindText(words2.ref)
  expect('and so is a second', n.error === UiError.None && n.alpha === 0.25 && n.shown() === 'two')
  expect('in the place of the first', toI32(n.bindings.length) === 5)
  tree.frame()
  px.set(9)
  same('the first i32 is not followed', tree.marked(), '')
  alpha.set(0.75)
  same('nor the first f64', tree.marked(), '')
  on.set(true)
  same('nor the first boolean, for either look', tree.marked(), '')
  words.set('nine')
  same('nor the first text', tree.marked(), '')
  px2.set(3)
  alpha2.set(0.75)
  on2.set(true)
  words2.set('three')
  expect('the second of each is', n.gapPx === 3 && n.alpha === 0.75 && n.shown() === 'three')
  expect('and for both looks', n.isChecked && n.isPressed)
}

// One node on a graph of its own, with its gap bound.
class Graph {
  ui: Ui
  gap: Signal<i32>
  node: UiNode

  constructor(rt: Rt) {
    this.ui = makeUi(rt)
    this.gap = signal(rt, toI32(1))
    this.node = this.ui.row().bindGap(this.gap.ref)
  }

  // Whether `g` is the graph looked at after this one.
  before(g: Graph): boolean {
    const next = this.ui.before
    return next !== null && next === g.ui
  }
}

// A binding finds its `Ui` in a list, where the one that ran last goes first.
const graphs = (): void => {
  const a = new Graph(new Rt())
  const b = new Graph(new Rt())
  const c = new Graph(new Rt())
  expect('the last one made is first', c.before(b) && b.before(a))
  b.gap.set(5)
  expect('one in the middle that ran goes first', b.before(c) && c.before(a))
  a.gap.set(6)
  expect('and so does one further on', a.before(b) && b.before(c))
  c.gap.set(7)
  expect('and none is lost', a.node.gapPx === 6 && b.node.gapPx === 5 && c.node.gapPx === 7)
  expect('each graph still has its one Ui', makeUi(b.ui.rt) === b.ui && makeUi(a.ui.rt) === a.ui)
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
  clamped(new Rt())
  unchanged(new Rt())
  rebound(new Rt())
  graphs()
  byHand(new Rt())
  refused(new Rt())
  busy(new Rt())
  swapped(new Rt())
  closed(new Rt())
  scoped(new Rt())
  return t.done()
}
