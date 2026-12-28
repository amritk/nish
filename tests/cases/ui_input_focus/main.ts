// The keyboard focus: the order Tab goes in, the keys that act on a node, and the ring.
import { Rt, Store } from 'nish/signals'
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  ACTION_REPEAT,
  KEY_CHAR,
  KEY_ENTER,
  KEY_ESCAPE,
  KEY_SPACE,
  KEY_TAB,
  MOD_CTRL,
  MOD_SHIFT,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { Input, UiEvent } from 'nish/ui/events'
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
    for (let i = 0; i < this.nodes.length && i < this.names.length; i += 1) {
      if (this.nodes[i] === node) {
        return this.names[i]
      }
    }
    return '?'
  }

  // Where so many presses of Tab go.
  tabs(count: i32, modifiers: i32): string {
    const seen: string[] = []
    for (let i = 0; i < count; i += 1) {
      this.input.key(KEY_TAB, 0, modifiers, ACTION_PRESS)
      seen.push(this.at())
    }
    return seen.join(' ')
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
  same('and Tab goes on from it', w.tabs(1, 0), 'early')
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
  checkPointer()
  checkRing()
  return t.done()
}
