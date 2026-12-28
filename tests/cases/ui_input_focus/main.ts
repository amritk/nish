// The keyboard focus: the order Tab goes in, the keys that act on a node, and the ring.
import { Rt, signal, Signal, Store } from 'nish/signals'
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  ACTION_REPEAT,
  KEY_CHAR,
  KEY_ENTER,
  KEY_ESCAPE,
  KEY_SPACE,
  KEY_TAB,
  MOD_ALT,
  MOD_CTRL,
  MOD_SHIFT,
  MOD_SUPER,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { Input, UiEvent } from 'nish/ui/events'
import { Focus } from 'nish/ui/focus'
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

class Seen {
  readonly name: string
  readonly log: string[]
  readonly event: UiEvent

  constructor(name: string, log: string[], event: UiEvent) {
    this.name = name
    this.log = log
    this.event = event
  }
}

const onClick = (c: Seen): void => {
  c.log.push(`${c.name}:click`)
}
const onKey = (c: Seen): void => {
  c.log.push(`${c.name}:key${c.event.code}`)
}

const STORE = new Array<Store<Seen> | null>(1)

const updateSeen = (_rt: Rt, n: i32): boolean => {
  const store = STORE[0]
  return store !== null && store.update(n)
}

class World {
  readonly rt: Rt = new Rt()
  readonly ui: Ui
  readonly store: Store<Seen>
  readonly input: Input
  readonly log: string[] = []
  readonly names: string[] = []
  readonly nodes: UiNode[] = []
  readonly root: UiNode

  constructor() {
    this.ui = makeUi(this.rt)
    this.store = new Store<Seen>(this.rt, this.rt.addStore(updateSeen))
    STORE[0] = this.store
    this.input = new Input(this.ui)
    this.root = this.ui.column().width(200).height(200)
  }

  as(name: string, node: UiNode): UiNode {
    this.names.push(name)
    this.nodes.push(node)
    return node
  }

  // A 40 by 20 box that answers a click.
  box(name: string, x: i32, y: i32): UiNode {
    const c = new Seen(name, this.log, this.ui.event)
    const n = this.ui.column().absolute().left(x).top(y).width(40).height(20)
    return this.as(name, n.onClick(this.store.handler(c, onClick)))
  }

  // The name of the node that has the focus. All that says so has to agree.
  at(): string {
    const { focus } = this.input
    const node = focus.node()
    if (node === null) {
      return focus.current.peek() === -1 ? '-' : 'id without a node'
    }
    if (focus.current.peek() !== node.id) {
      return 'another id'
    }
    for (let i = toI32(0); i < toI32(this.nodes.length) && i < toI32(this.names.length); i += 1) {
      if (this.nodes[i] === node) {
        return this.names[i]
      }
    }
    return '?'
  }

  // Where so many presses of Tab go.
  tabs(count: i32, modifiers: i32): string {
    const seen: string[] = []
    for (let i = toI32(0); i < count; i += 1) {
      this.input.key(KEY_TAB, 0, modifiers, ACTION_PRESS)
      seen.push(this.at())
    }
    return seen.join(' ')
  }

  // So many rounds of a Tab, a frame, a click by Enter and a character.
  keys(count: i32): void {
    for (let i = toI32(0); i < count; i += 1) {
      this.input.key(KEY_TAB, 0, 0, ACTION_PRESS)
      this.frame()
      this.input.key(KEY_ENTER, 13, 0, ACTION_PRESS)
      this.input.key(KEY_CHAR, 120, 0, ACTION_PRESS)
    }
  }

  flush(): string {
    const all = this.log.join(' ')
    while (this.log.length > 0) {
      this.log.pop()
    }
    return all
  }

  ring(): string {
    const ring = this.input.focus.ring
    if (ring === null) {
      return 'none'
    }
    return ring.alpha > 0 ? `${ring.x()},${ring.y()} ${ring.w()}x${ring.h()}` : 'hidden'
  }

  frame(): void {
    this.ui.dirty.frame()
    if (this.input.focus.place()) {
      this.ui.dirty.frame()
    }
  }
}

const checkOrder = (): void => {
  const w = new World()
  const { input, root, ui } = w
  same('a tree with nothing to focus keeps no focus', `${input.focus.next()} ${w.at()}`, 'false -')
  const row = ui.row()
  row.child(w.box('a', 0, 0)).child(w.box('b', 50, 0))
  root.child(row).child(w.box('c', 0, 50))
  root.child(w.as('plain', ui.column()))
  w.frame()
  same('Tab goes in tree order and round', w.tabs(4, 0), 'a b c a')
  same('Shift and Tab goes back', w.tabs(4, MOD_SHIFT), 'c b a c')
  same('Tab with Ctrl moves nothing', w.tabs(1, MOD_CTRL), 'c')
  input.key(KEY_TAB, 0, 0, ACTION_RELEASE)
  same('the release of Tab moves nothing', w.at(), 'c')
  input.key(KEY_TAB, 0, 0, ACTION_REPEAT)
  same('a held Tab goes on', w.at(), 'a')
  input.focus.blur()
  same('Shift and Tab with no focus starts at the end', w.tabs(1, MOD_SHIFT), 'c')
}

const checkIndex = (): void => {
  const w = new World()
  const { input, root } = w
  const late = w.box('late', 0, 0).tabIndex(2)
  const never = w.box('never', 50, 0).tabIndex(-1)
  const early = w.box('early', 100, 0).tabIndex(1)
  const twin = w.box('twin', 0, 50).tabIndex(2)
  const rest = w.box('rest', 50, 50)
  const only = w.as('only', w.ui.column().tabIndex(0))
  root.child(late).child(never).child(early).child(twin).child(rest).child(only)
  w.frame()
  same('the indices go first, then the tree', w.tabs(6, 0), 'early late twin rest only early')
  same('and back', w.tabs(6, MOD_SHIFT), 'only rest twin late early only')
  expect('a node Tab skips still takes the focus', input.focus.focus(never) && w.at() === 'never')
  same('and Tab goes on from its place in the tree', w.tabs(1, 0), 'rest')
  input.focus.focus(never)
  same('and back', w.tabs(1, MOD_SHIFT), 'twin')
  early.opacity(0)
  expect('one that is not drawn is refused', !input.focus.focus(early))
  expect('so is one with nothing to press', !input.focus.focus(root))
  expect('and one of another tree', !input.focus.focus(new World().box('x', 0, 0)))
  input.focus.blur()
  same('Tab skips one that is not drawn', w.tabs(1, 0), 'late')
}

const checkKeys = (): void => {
  const w = new World()
  const { input, root, store } = w
  const a = w.box('a', 0, 0).onKey(store.handler(new Seen('a', w.log, w.ui.event), onKey))
  root.child(a).child(w.box('b', 50, 0))
  w.frame()
  input.key(KEY_ENTER, 0, 0, ACTION_PRESS)
  same('Enter with no focus does nothing', w.flush(), '')
  w.tabs(1, 0)
  input.key(KEY_CHAR, 120, 0, ACTION_PRESS)
  same('a key goes to the node with the focus', w.flush(), 'a:key120')
  input.key(KEY_ENTER, 13, 0, ACTION_PRESS)
  input.key(KEY_SPACE, 32, 0, ACTION_PRESS)
  same('Enter and Space click it', w.flush(), 'a:key13 a:click a:key32 a:click')
  input.key(KEY_ENTER, 13, 0, ACTION_REPEAT)
  input.key(KEY_ENTER, 13, 0, ACTION_RELEASE)
  same('a held Enter clicks once', w.flush(), 'a:key13')
  input.key(KEY_ENTER, 13, MOD_CTRL, ACTION_PRESS)
  same('Enter with Ctrl is a key and no click', w.flush(), 'a:key13')
  input.key(KEY_ESCAPE, 27, 0, ACTION_PRESS)
  same('Escape takes the focus away', `${w.flush()} ${w.at()}`, 'a:key27 -')
}

// A handler of a key that sends the focus to a node of its own choice.
// Sends the focus on from one node, from an effect or from a handler.
class Guard {
  readonly focus: Focus
  readonly from: UiNode
  readonly to: UiNode

  constructor(focus: Focus, from: UiNode, to: UiNode) {
    this.focus = focus
    this.from = from
    this.to = to
  }
}

const guard = (c: Guard): void => {
  if (c.focus.current.get() === c.from.id) {
    c.focus.focus(c.to)
  }
}

const jump = (c: Guard): void => {
  c.focus.focus(c.to)
}

const GUARDS = new Array<Store<Guard> | null>(1)

const updateGuards = (_rt: Rt, n: i32): boolean => GUARDS[0]?.update(n) ?? false

const checkMoved = (): void => {
  const w = new World()
  const { input, root, rt } = w
  const guards = new Store<Guard>(rt, rt.addStore(updateGuards))
  GUARDS[0] = guards
  const a = w.box('a', 0, 0)
  const b = w.box('b', 50, 0)
  const c = w.box('c', 100, 0)
  root.child(a).child(b).child(c)
  a.onKey(guards.handler(new Guard(input.focus, a, c), jump))
  w.frame()
  w.tabs(1, 0)
  input.key(KEY_ENTER, 13, 0, ACTION_PRESS)
  same('Enter that moves the focus does not click where it went', `${w.flush()} ${w.at()}`, ' c')
  input.focus.focus(a)
  same('nor does Tab go on from there', w.tabs(1, 0), 'c')
  input.focus.focus(a)
  input.key(KEY_ESCAPE, 27, 0, ACTION_PRESS)
  same('nor Escape take it away', w.at(), 'c')

  const first = a.states()
  const second = b.states()
  guards.effect(new Guard(input.focus, b, a), guard)
  input.focus.focus(b)
  same(
    'an effect that moves the focus leaves it on one node',
    `${w.at()} ${first.focused.peek()} ${second.focused.peek()}`,
    'a true false'
  )
}

// The panel `hideIt` hides, for a handler of a store of `Seen`.
const PANEL = new Array<UiNode | null>(1)

const hideIt = (_: Seen): void => {
  const panel = PANEL[0]
  if (panel !== null) panel.opacity(0)
}

const checkHidden = (): void => {
  const w = new World()
  const { input, root, store, ui } = w
  const b = w.box('b', 50, 0).onKey(store.handler(new Seen('b', w.log, ui.event), onKey))
  const panel = ui.row().child(b)
  root.child(w.box('a', 0, 0)).child(panel).child(w.box('c', 100, 0))
  w.frame()
  input.focus.focus(b)
  panel.opacity(0)
  input.key(KEY_ENTER, 13, 0, ACTION_PRESS)
  input.key(KEY_CHAR, 120, 0, ACTION_PRESS)
  same('a node that is not drawn gets no key and no click', `${w.flush()} ${w.at()}`, ' b')
  same('Tab goes on from its place', w.tabs(1, 0), 'c')
  panel.opacity(1)
  input.focus.focus(b)
  panel.opacity(0)
  same('and back', w.tabs(1, MOD_SHIFT), 'a')
  panel.opacity(1)
  input.focus.focus(b)
  panel.opacity(0)
  input.key(KEY_ESCAPE, 27, 0, ACTION_PRESS)
  same('Escape still takes the focus away', w.at(), '-')
  panel.opacity(1)
  input.focus.focus(b)
  w.flush()
  PANEL[0] = panel
  b.onKey(store.handler(new Seen('b', w.log, ui.event), hideIt))
  input.key(KEY_ENTER, 13, 0, ACTION_PRESS)
  same('a key handler that hides the node leaves no click', `${w.flush()} ${panel.alpha}`, ' 0')

  const lone = new World()
  const only = lone.box('only', 0, 0)
  lone.root.child(only)
  lone.frame()
  lone.input.focus.focus(only)
  expect('Tab with one node stays on it', lone.input.focus.next() && lone.at() === 'only')
  only.opacity(0)
  expect('but reaches none when that is not drawn', !lone.input.focus.next() && !lone.input.focus.previous())
}

class Flip {
  readonly on: Signal<boolean>

  constructor(on: Signal<boolean>) {
    this.on = on
  }
}

const flip = (c: Flip): void => {
  c.on.set(!c.on.peek())
}

const FLIPS = new Array<Store<Flip> | null>(1)

const updateFlips = (_rt: Rt, n: i32): boolean => FLIPS[0]?.update(n) ?? false

const checkAllocates = (): void => {
  const w = new World()
  const { root, rt } = w
  const flips = new Store<Flip>(rt, rt.addStore(updateFlips))
  FLIPS[0] = flips
  const h = flips.handler(new Flip(signal(rt, false)), flip)
  root.child(w.box('a', 0, 0).onClick(h).onKey(h)).child(w.box('b', 50, 0).onClick(h))
  w.frame()
  w.keys(4)
  const before = Arena.used()
  w.keys(1000)
  const after = Arena.used()
  expect('keys and moves of the focus allocate nothing', after === before)
}

const checkPointer = (): void => {
  const w = new World()
  const { input, root, ui } = w
  const a = w.box('a', 0, 0)
  const label = ui.column().width(10).height(10)
  const b = w.box('b', 50, 0)
  root.child(a.child(label)).child(b)
  const first = a.states()
  w.frame()
  input.press(5, 5)
  input.release(5, 5)
  same('a press on a child gives the focus to the node around it', w.at(), 'a')
  expect('and its signal says so', first.focused.peek())
  const second = b.states()
  expect('states made later start as they are', a.states() === first && !second.focused.peek())
  input.press(55, 5)
  expect('the focus is on one node at a time', !first.focused.peek() && second.focused.peek())
  input.release(55, 5)
  input.press(150, 150)
  same('a press on nothing takes the focus away', w.at(), '-')
  expect('from the signal as well', !second.focused.peek())
  input.release(150, 150)
  const keyed = w.as('keyed', ui.column().absolute().left(0).top(50).width(40).height(20))
  const indexed = w.as('indexed', ui.column().absolute().left(50).top(50).width(40).height(20))
  root.child(keyed.onKey(w.store.handler(new Seen('keyed', w.log, ui.event), onKey))).child(indexed.tabIndex(-1))
  w.frame()
  input.press(5, 55)
  input.release(5, 55)
  same('a press on a node that only takes keys gives them to it', w.at(), 'keyed')
  input.press(55, 55)
  same('and so does one on a node with a tabIndex', w.at(), 'indexed')
}

const checkAround = (): void => {
  const w = new World()
  const { input, log, root, rt, store, ui } = w
  const a = w.box('a', 0, 0)
  const b = w.box('b', 50, 0)
  const panel = w.as('panel', ui.column().width(200).height(100))
  const leaf = ui.column().width(10).height(10)
  root.child(panel.child(a.child(ui.row().child(ui.row().child(leaf)))).child(b))
  w.frame()
  input.press(5, 5)
  input.release(5, 5)
  same('a press deep in a node gives it the focus', w.at(), 'a')
  expect('and states made after that have it', a.states().focused.peek() && !b.states().focused.peek())
  w.flush()
  panel.onKey(store.handler(new Seen('panel', log, ui.event), onKey))
  input.key(KEY_CHAR, 120, 0, ACTION_PRESS)
  same('a key reaches a node around the one with the focus', w.flush(), 'panel:key120')
  same('Tab is not ours with Alt or the system key', `${w.tabs(1, MOD_ALT)} ${w.tabs(1, MOD_SUPER)}`, 'a a')

  const guards = new Store<Guard>(rt, rt.addStore(updateGuards))
  GUARDS[0] = guards
  a.onPointerDown(guards.handler(new Guard(input.focus, a, b), jump))
  input.press(5, 5)
  same('a handler of a press that moves the focus has the last word', w.at(), 'b')
}

const checkRing = (): void => {
  const w = new World()
  const { input, root } = w
  const a = w.box('a', 10, 20)
  root.child(a).child(w.box('b', 60, 20))
  w.frame()
  same('there is no ring before there is a focus', w.ring(), 'none')
  w.tabs(1, 0)
  w.frame()
  same('the ring is around the node', w.ring(), '7,17 46x26')
  expect('and stays while nothing moves', !input.focus.place())
  a.left(30)
  w.frame()
  same('it follows the node in the same frame', w.ring(), '27,17 46x26')
  a.width(60).height(30)
  w.frame()
  same('and its size', w.ring(), '27,17 66x36')
  a.width(0)
  w.frame()
  same('which has no ring when it is 0', w.ring(), 'hidden')
  a.width(40).height(20)
  w.frame()
  same('and Tab', `${w.tabs(1, 0)}`, 'b')
  w.frame()
  same('to the next node', w.ring(), '57,17 46x26')
  const at = input.hit(58, 18)
  expect('the pointer goes through the ring', at === null || at === root)
  root.opacity(0)
  w.frame()
  same('a node that is not drawn has no ring', w.ring(), 'hidden')
  root.opacity(1)
  w.frame()
  same('and has it back', w.ring(), '57,17 46x26')
  input.focus.blur()
  w.frame()
  same('no focus, no ring', w.ring(), 'hidden')
}

export const main = (): i32 => {
  const t = new Suite('ui focus')
  SUITE[0] = t
  checkOrder()
  checkIndex()
  checkKeys()
  checkMoved()
  checkHidden()
  checkAllocates()
  checkPointer()
  checkAround()
  checkRing()
  return t.done()
}
