// Who owns the signals a tree makes when something first asks: neither what made the tree
// nor what asked, so they work until the graph closes.
import { Act, Derive, Rt, Scope, Signal, signal, Store } from 'nish/signals'
import { Suite } from 'nish/testing'
import { makeControls } from 'nish/ui/controls'
import { Input } from 'nish/ui/events'
import { makeUi, Ui, UiNode } from 'nish/ui/node'

const SUITE = new Array<Suite | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

const same = (name: string, got: string, want: string): void => {
  expect(got === want ? name : `${name}: got '${got}', want '${want}'`, got === want)
}

// What of a tree is made by the first who asks, and by whom.
enum By {
  Scope = 0,
  Effect = 1,
  Computed = 2,
}

const nameOf = (by: By): string => {
  switch (by) {
    case By.Scope:
      return 'a scope that is gone'
    case By.Effect:
      return 'an effect that ran again'
    default:
      return 'a computed'
  }
}

class First {
  readonly rt: Rt = new Rt()
  readonly again: Signal<i32>
  ui: Ui | null = null
  node: UiNode | null = null
  input: Input | null = null
  made: f64 = 0
  asked: f64 = 0

  constructor() {
    this.again = signal(this.rt, toI32(0))
  }
}

const FIRSTS = new Array<Store<First> | null>(1)

const updateFirsts = (_rt: Rt, n: i32): boolean => FIRSTS[0]?.update(n) ?? false

const makeTree = (c: First): void => {
  c.again.get()
  c.made += 1
  c.ui = makeUi(c.rt)
}

const askAll = (c: First): void => {
  c.again.get()
  c.asked += 1
  const { node, ui } = c
  if (node !== null && ui !== null) {
    node.states()
    makeControls(ui)
    c.input = new Input(ui)
  }
}

const makeTreeI32 = (c: First): i32 => {
  makeTree(c)
  return 1
}

const askAllI32 = (c: First): i32 => {
  askAll(c)
  return 1
}

// Which of the four signals of a tree tell of the node.
const signalsOf = (c: First): i32 => {
  const { input, node } = c
  if (node === null || input === null) {
    return -1
  }
  const { focused, hovered, pressed } = node.states()
  const over = hovered.get() ? 1 : 0
  const held = pressed.get() ? 2 : 0
  const keys = focused.get() ? 4 : 0
  return toI32(over + held + keys + (input.focus.current.get() === node.id ? 8 : 0))
}

const runBy = (c: First, by: By, store: Store<First>, f: Act<First>, g: Derive<First, i32>): void => {
  if (by === By.Computed) {
    store.computedI32(c, g).get()
    return
  }
  if (by === By.Effect) {
    store.effect(c, f)
    c.again.set(c.again.peek() + 1)
    expect('the effect ran twice', (c.asked > 0 ? c.asked : c.made) === 2)
    return
  }
  const scope = new Scope(c.rt)
  scope.enter()
  f(c)
  scope.leave()
  scope.dispose()
}

// Neither what made the tree nor what asked first may take its signals away from what is
// bound to them. The bindings are made outside both, and must follow until the graph closes.
const checkWhoMade = (made: By, asked: By): void => {
  const c = new First()
  const { rt } = c
  const store = new Store<First>(rt, rt.addStore(updateFirsts))
  FIRSTS[0] = store
  runBy(c, made, store, makeTree, makeTreeI32)
  const ui = makeUi(rt)
  expect('the tree is the one made first', (c.ui ?? makeUi(new Rt())) === ui)
  const node = ui.column().width(40).height(20).tabIndex(0)
  ui.column().width(200).height(100).child(node)
  c.node = node
  runBy(c, asked, store, askAll, askAllI32)
  const first = node.states()
  const input = asked === By.Computed ? new Input(ui) : (c.input ?? new Input(ui))
  c.input = input
  node.bindBackground(store.computedI32(c, signalsOf))
  ui.dirty.frame()
  const seen: string[] = [`${node.fill}`]
  input.move(5, 5)
  seen.push(`${node.fill}`)
  input.press(5, 5)
  seen.push(`${node.fill}`)
  // Whatever still waits to run again does so while the signals are in use.
  c.again.set(c.again.peek() + 1)
  c.input = input
  input.release(5, 5)
  seen.push(`${node.fill}`)
  input.move(150, 80)
  seen.push(`${node.fill}`)
  input.focus.blur()
  seen.push(`${node.fill}`)
  const name = `a tree made by ${nameOf(made)} and asked first by ${nameOf(asked)}`
  same(name, seen.join(' '), '0 1 15 13 12 0')
  expect(`${name} keeps its states`, node.states() === first && first.hovered.ref.live())

  const on = signal(rt, false)
  const box = makeControls(ui).checkbox(on)
  ui.column().width(200).height(100).child(box)
  ui.dirty.frame()
  input.press(2, 2)
  input.release(2, 2)
  expect(`${name} has controls that work`, on.peek())
  rt.close()
  expect('and its signals end with the graph', !first.hovered.ref.live() && !input.focus.current.ref.live())
}

const checkAll = (): void => {
  const all: By[] = [By.Scope, By.Effect, By.Computed]
  for (const made of all) {
    for (const asked of all) {
      checkWhoMade(made, asked)
    }
  }
}

export const main = (): i32 => {
  const t = new Suite('ui input owners')
  SUITE[0] = t
  checkAll()
  return t.done()
}
