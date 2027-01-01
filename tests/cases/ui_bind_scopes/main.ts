// nish/ui/node: bindings made by code that runs again, and two graphs with a Ui each.
import { Effect, Rt, Scope, Signal, signal, Store } from 'nish/signals'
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

// An effect that builds a row whenever `kind` changes, with a scope of its own in it.
class Cx {
  ui: Ui
  tree: Named
  kind: Signal<i32>
  gap: Signal<i32>
  ink: Signal<i32>
  scope: Scope | null = null
  shown: UiNode | null = null
  fixed: UiNode

  constructor(ui: Ui) {
    this.ui = ui
    this.tree = new Named(ui)
    this.kind = signal(ui.rt, toI32(0))
    this.gap = signal(ui.rt, toI32(1))
    this.ink = signal(ui.rt, toI32(1))
    this.fixed = this.tree.as('fixed', ui.row())
  }
}

const STORE = new Array<Store<Cx> | null>(1)

const update = (_rt: Rt, n: i32): boolean => {
  const s = STORE[0]
  return s !== null && s.update(n)
}

const build = (c: Cx): void => {
  const kind = c.kind.get()
  const scope = new Scope(c.ui.rt)
  scope.enter()
  c.shown = c.tree.as(`row${kind}`, c.ui.row().bindGap(c.gap.ref))
  scope.leave()
  c.scope = scope
  // One node that outlives the run is bound again by each.
  c.fixed.bindColor(c.ink.ref)
}

const reruns = (rt: Rt): void => {
  const c = new Cx(makeUi(rt))
  const store = new Store<Cx>(rt, rt.addStore(update))
  STORE[0] = store
  const e: Effect = store.effect(c, build)
  c.tree.frame()
  c.gap.set(2)
  same('a binding made in a scope inside an effect runs', c.tree.marked(), 'row0:layout')
  c.tree.frame()

  c.kind.set(1)
  const nodes = toI32(rt.flags.length)
  c.tree.frame()
  c.gap.set(3)
  same('when the effect runs again the old row is not bound', c.tree.marked(), 'row1:layout')
  c.tree.frame()
  c.ink.set(2)
  same('and a node bound by every run follows once', c.tree.marked(), 'fixed:paint')
  expect('without a refusal', c.fixed.error === UiError.None && c.fixed.ink === 2)
  c.tree.frame()

  for (let i: i32 = 2; i < 50; i++) {
    c.kind.set(i)
  }
  expect('and fifty runs make no more graph nodes than two', toI32(rt.flags.length) === nodes)
  c.tree.frame()

  const inner = c.scope
  expect('the inner scope can be ended alone', inner !== null && inner.dispose())
  c.gap.set(4)
  c.ink.set(3)
  same('which leaves what is outside it', c.tree.marked(), 'fixed:paint')
  c.tree.frame()
  expect('the effect takes the rest with it', e.dispose())
  c.ink.set(4)
  same('so nothing follows', c.tree.marked(), '')
}

const graphs = (): void => {
  const one = new Rt()
  const two = new Rt()
  const a = new Named(makeUi(one))
  const b = new Named(makeUi(two))
  expect('one graph has one Ui', makeUi(one) === a.ui && makeUi(two) === b.ui && a.ui !== b.ui)
  const left = signal(one, toI32(1))
  const right = signal(two, toI32(1))
  a.as('left', a.ui.row().bindGap(left.ref))
  b.as('right', b.ui.row().bindGap(right.ref))
  a.frame()
  b.frame()
  left.set(2)
  same('a write on one graph marks its tree', a.marked(), 'left:layout')
  same('and not the other', b.marked(), '')
  right.set(2)
  same('which has its own', b.marked(), 'right:layout')
}

export const main = (): i32 => {
  const t = new Suite('ui_bind_scopes')
  SUITE[0] = t
  reruns(new Rt())
  graphs()
  return t.done()
}
