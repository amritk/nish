// Pointer events on a laid-out tree: what is found, what captures, which handlers run.
import { Handler, Rt, Scope, Signal, signal, Store } from 'nish/signals'
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_FOCUS,
  EVENT_KEY,
  EVENT_MOUSE,
  KEY_CHAR,
  MOD_SHIFT,
  MOUSE_LEFT,
  MOUSE_RIGHT,
  MOUSE_WHEEL_RIGHT,
  MOUSE_WHEEL_UP,
  TermEvent,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { Input, NodeStates, UiEvent } from 'nish/ui/events'
import { makeUi, Ui, UiError, UiNode } from 'nish/ui/node'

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

// What one node's handlers wrote down.
class Seen {
  readonly name: string
  readonly log: string[]
  readonly event: UiEvent
  readonly count: Signal<i32>

  constructor(rt: Rt, name: string, log: string[], event: UiEvent) {
    this.name = name
    this.log = log
    this.event = event
    this.count = signal(rt, toI32(0))
  }
}

const onClick = (c: Seen): void => {
  c.log.push(`${c.name}:click`)
}
const onDown = (c: Seen): void => {
  c.log.push(`${c.name}:down${c.event.button}@${c.event.x},${c.event.y}`)
}
const onUp = (c: Seen): void => {
  c.log.push(`${c.name}:up${c.event.button}`)
}
const onMove = (c: Seen): void => {
  c.log.push(`${c.name}:move${c.event.button}@${c.event.x},${c.event.y}`)
}
const onWheel = (c: Seen): void => {
  c.log.push(`${c.name}:wheel${c.event.wheelX},${c.event.wheelY}`)
}
const onCount = (c: Seen): void => {
  c.count.set(c.count.peek() === 0 ? 1 : 0)
}

const STORE = new Array<Store<Seen> | null>(1)

const updateSeen = (_rt: Rt, n: i32): boolean => {
  const store = STORE[0]
  return store !== null && store.update(n)
}

const flush = (log: string[]): string => {
  const all = log.join(' ')
  while (log.length > 0) {
    log.pop()
  }
  return all
}

const mouse = (input: Input, e: TermEvent, action: i32, button: i32, x: i32, y: i32): void => {
  e.action = action
  e.button = button
  e.px = x
  e.py = y
  input.take(e)
}

const finds = (input: Input, x: i32, y: i32, n: UiNode): boolean => {
  const found = input.hit(toF64(x), toF64(y))
  return found !== null && found === n
}

class World {
  readonly rt: Rt = new Rt()
  readonly ui: Ui
  readonly store: Store<Seen>
  readonly input: Input
  readonly log: string[] = []

  constructor() {
    this.ui = makeUi(this.rt)
    this.store = new Store<Seen>(this.rt, this.rt.addStore(updateSeen))
    STORE[0] = this.store
    this.input = new Input(this.ui)
  }

  seen(name: string): Seen {
    return new Seen(this.rt, name, this.log, this.ui.event)
  }

  // A 40 by 20 box at a place, with every pointer handler.
  box(name: string, x: i32, y: i32): UiNode {
    const c = this.seen(name)
    return this.ui
      .column()
      .absolute()
      .left(x)
      .top(y)
      .width(40)
      .height(20)
      .onClick(this.store.handler(c, onClick))
      .onPointerDown(this.store.handler(c, onDown))
      .onPointerUp(this.store.handler(c, onUp))
      .onPointerMove(this.store.handler(c, onMove))
  }
}

const checkClick = (): void => {
  const w = new World()
  const { input, log, ui } = w
  const a = w.box('a', 10, 10)
  const b = w.box('b', 100, 10)
  ui.column().width(200).height(100).child(a).child(b)
  ui.dirty.frame()
  input.press(20, 15)
  input.release(20, 15)
  same('a press and a release on a node click it', flush(log), 'a:down1@20,15 a:up1 a:click')
  input.press(20, 15)
  input.move(105, 15)
  input.release(105, 15)
  same('a node keeps the pointer until the button is up', flush(log), 'a:down1@20,15 a:move1@105,15 a:up1')
  input.move(105, 15)
  same('and then no more', flush(log), 'b:move0@105,15')
  input.press(20, 15)
  input.move(105, 15)
  input.move(12, 15)
  input.release(12, 15)
  same('one that comes back clicks', flush(log), 'a:down1@20,15 a:move1@105,15 a:move1@12,15 a:up1 a:click')
  input.press(5, 5)
  input.release(20, 15)
  same('a press beside a node is no click on it', flush(log), '')
  input.press(20, 15)
  input.leave()
  input.release(20, 15)
  same('nor is one that the window lost', flush(log), 'a:down1@20,15')
  input.pointer(20, 15, MOUSE_RIGHT, 0, ACTION_PRESS)
  input.pointer(20, 15, MOUSE_RIGHT, 0, ACTION_RELEASE)
  same('the right button does not click', flush(log), 'a:down3@20,15 a:up3')
  input.press(20, 15)
  input.pointer(105, 15, MOUSE_RIGHT, 0, ACTION_PRESS)
  input.pointer(105, 15, MOUSE_RIGHT, 0, ACTION_RELEASE)
  input.release(105, 15)
  same('while a node holds the pointer it has the other buttons', flush(log), 'a:down1@20,15 a:down3@105,15 a:up3 a:up1')
  input.pointer(20, 15, MOUSE_WHEEL_UP, 0, ACTION_PRESS)
  input.pointer(20, 15, MOUSE_WHEEL_RIGHT, 0, ACTION_PRESS)
  same('a notch of the wheel is no button', flush(log), '')
}

const checkHit = (): void => {
  const w = new World()
  const { input, log, ui } = w
  const low = w.box('low', 10, 10)
  const high = w.box('high', 20, 10)
  const root = ui.column().width(200).height(100).child(low).child(high)
  // Outside its parent's box.
  const out = w.box('out', 60, 5)
  high.child(out)
  ui.dirty.frame()
  expect('what is drawn last is found', finds(input, 25, 15, high))
  expect('and what is under it beside it', finds(input, 12, 15, low))
  expect('a child is found outside its parent', finds(input, 85, 20, out))
  expect('a box has its first pixel', finds(input, 10, 10, low))
  expect('and not the one after its last', finds(input, 60, 15, root) && finds(input, 59, 15, high))
  expect('nothing is found beside the tree', input.hit(250, 50) === null && input.hit(-1, 5) === null)
  high.pointerEvents(false)
  expect('pointerEvents(false) lets the pointer through', finds(input, 25, 15, low))
  expect('to what is in the node too', finds(input, 85, 20, root))
  high.pointerEvents(true)
  expect('and true takes it again', finds(input, 25, 15, high))
  high.opacity(0)
  expect('a node with an opacity of 0 is not found', finds(input, 25, 15, low) && finds(input, 85, 20, root))
  high.opacity(1)
  const label = ui.text('hi')
  low.child(label)
  ui.viewport(200, 100, 1)
  ui.dirty.frame()
  expect('a text in a button is found', finds(input, 11, 11, label))
  input.press(11, 11)
  input.release(18, 25)
  same('and pressing it presses the button', flush(log), 'low:down1@11,11 low:up1 low:click')
  ui.viewport(70, 100, 1)
  ui.dirty.frame()
  expect('the window clips', finds(input, 69, 50, root) && input.hit(85, 20) === null && input.hit(5, 100) === null)
}

const checkScale = (): void => {
  const w = new World()
  const { input, log, ui } = w
  const a = w.box('a', 10, 10)
  ui.column().width(200).height(100).child(a)
  ui.viewport(200, 100, 2)
  ui.dirty.frame()
  expect('at a ratio of 2 a box is twice as far', !finds(input, 19, 25, a) && finds(input, 20, 20, a))
  expect('and twice as wide', finds(input, 99, 59, a) && !finds(input, 100, 59, a) && !finds(input, 99, 60, a))
  input.press(40, 30)
  same('and a handler reads the pixels of the layout', flush(log), 'a:down1@20,15')
  input.release(0, 0)
  flush(log)
  a.onWheel(w.store.handler(w.seen('a'), onWheel))
  input.move(40, 30)
  input.wheel(6, -8)
  same('for the wheel too', flush(log), 'a:move0@20,15 a:wheel3,-4')
  input.move(0, 0)
  input.wheel(6, -8)
  same('which goes to what is under the pointer', flush(log), '')
}

const flags = (n: UiNode): string => `${n.states().hovered.peek()},${n.states().pressed.peek()}`

const checkStates = (): void => {
  const w = new World()
  const { input, rt, ui } = w
  const inner = ui.column().width(20).height(20)
  const outer = ui.row().padding(10).width(80).height(40).child(inner)
  const late = ui.column().width(20).height(20)
  outer.child(late)
  outer.states()
  inner.states()
  ui.column().width(200).height(100).child(outer)
  ui.dirty.frame()
  same('nothing starts hovered or pressed', `${flags(inner)} ${flags(outer)}`, 'false,false false,false')
  input.move(15, 15)
  same('the pointer hovers a node and what it is in', `${flags(inner)} ${flags(outer)}`, 'true,false true,false')
  input.press(15, 15)
  same('a press shows on both', `${flags(inner)} ${flags(outer)}`, 'true,true true,true')
  input.move(35, 15)
  same('hover follows the pointer while a node holds it', `${flags(inner)} ${flags(outer)}`, 'false,true true,true')
  same('states that are made late start as the node is', flags(late), 'true,false')
  input.release(35, 15)
  same('a release ends the press', `${flags(inner)} ${flags(outer)}`, 'false,false true,false')
  input.press(15, 15)
  const e = new TermEvent(EVENT_FOCUS)
  e.gained = true
  input.take(e)
  same('a window that gains the focus changes nothing', flags(inner), 'true,true')
  e.gained = false
  input.take(e)
  same('one that loses it ends the press and the hover', `${flags(inner)} ${flags(outer)}`, 'false,false false,false')
  expect('states answers the same object', inner.states() === inner.states())
  rt.close()
}

// An effect on two nodes beside each other. `gaps` is 1 once it saw neither hovered or neither held.
class Pair {
  readonly a: NodeStates
  readonly b: NodeStates
  gaps: i32 = 0

  constructor(a: NodeStates, b: NodeStates) {
    this.a = a
    this.b = b
  }
}

const watch = (c: Pair): void => {
  const hovered = c.a.hovered.get()
  const pressed = c.a.pressed.get()
  if (hovered === c.b.hovered.get() || pressed === c.b.pressed.get()) {
    c.gaps = 1
  }
}

const PAIRS = new Array<Store<Pair> | null>(1)

const updatePairs = (_rt: Rt, n: i32): boolean => PAIRS[0]?.update(n) ?? false

const checkAtOnce = (): void => {
  const w = new World()
  const { input, rt, ui } = w
  const a = w.box('a', 10, 10)
  const b = w.box('b', 100, 10)
  ui.column().width(200).height(100).child(a).child(b)
  const pairs = new Store<Pair>(rt, rt.addStore(updatePairs))
  PAIRS[0] = pairs
  const c = new Pair(b.states(), a.states())
  pairs.effect(c, watch)
  ui.dirty.frame()
  input.move(15, 15)
  input.press(15, 15)
  expect('an effect sees what the pointer does', c.gaps === 1)
  c.gaps = 0
  input.move(105, 15)
  expect('it never sees the hover on its way from one node to the next', c.gaps === 0)
  input.press(105, 15)
  expect('nor the press', c.gaps === 0)
}

const checkOwners = (): void => {
  const w = new World()
  const { input, log, rt, ui } = w
  const label = ui.column().width(10).height(10)
  const button = w.box('b', 10, 10).child(label)
  ui.column().width(200).height(100).child(button)
  label.states()
  ui.dirty.frame()
  input.press(15, 15)
  same('a label with states leaves the press to its button', `${flush(log)} ${flags(label)}`, 'b:down1@15,15 true,false')
  input.release(45, 25)
  same('and the click', flush(log), 'b:up1 b:click')

  const scope = new Scope(rt)
  const alone = ui.column().width(10).height(10)
  expect('a scope', scope.enter())
  const kept = alone.states()
  scope.leave()
  scope.dispose()
  expect('states outlive the scope that asked first', alone.states() === kept && kept.hovered.ref.live())

  // A tree whose own scope is gone has no better owner for them than who asks.
  const other = new Rt()
  const short = new Scope(other)
  expect('another scope', short.enter())
  const orphan = makeUi(other)
  short.leave()
  short.dispose()
  const late = orphan.column()
  expect('a tree made in a scope that is gone still has states', late.states().hovered.ref.live())
}

// What asks for the states of a node, and what it binds to them.
class Asker {
  readonly node: UiNode
  readonly again: Signal<i32>
  runs: f64 = 0

  constructor(rt: Rt, node: UiNode) {
    this.node = node
    this.again = signal(rt, toI32(0))
  }
}

const ASKERS = new Array<Store<Asker> | null>(1)

const updateAskers = (_rt: Rt, n: i32): boolean => ASKERS[0]?.update(n) ?? false

const colourOf = (c: Asker): i32 => (c.node.states().hovered.get() ? 1 : 2)

const ask = (c: Asker): void => {
  c.again.get()
  c.runs += 1
  c.node.states()
}

// Whoever asks first, the states are the tree's: a computed cannot make them, and an effect
// that runs again must not take them away from what is bound to them.
const checkFirstAsk = (): void => {
  const w = new World()
  const { input, rt, ui } = w
  const askers = new Store<Asker>(rt, rt.addStore(updateAskers))
  ASKERS[0] = askers
  const early = ui.column().absolute().left(10).top(10).width(40).height(20)
  const late = ui.column().absolute().left(100).top(10).width(40).height(20)
  ui.column().width(200).height(100).child(early).child(late)
  const c = new Asker(rt, early)
  const d = new Asker(rt, late)
  askers.effect(c, ask)
  early.bindBackground(askers.computedI32(c, colourOf))
  const first = early.states()
  c.again.set(1)
  same('an effect that asked first ran again', `${c.runs}`, '2')
  expect('and the states are the same ones', early.states() === first && first.hovered.ref.live())
  ui.dirty.frame()
  input.move(15, 15)
  ui.dirty.frame()
  same('what is bound to them follows the pointer', `${early.fill} ${early.error === UiError.None}`, '1 true')
  input.move(150, 80)
  ui.dirty.frame()
  same('both ways', `${early.fill}`, '2')

  late.bindBackground(askers.computedI32(d, colourOf))
  ui.dirty.frame()
  expect('a computed that asks first is an error', late.error === UiError.NoStates && late.fill === 2)
  expect('and asking outside it makes them', late.states().hovered.ref.live())
}

// A node without a handler leaves the event to the nearest node around it that has one.
const checkAround = (): void => {
  const w = new World()
  const { input, log, store, ui } = w
  const outer = ui.column().width(200).height(100)
  outer.onClick(store.handler(w.seen('outer'), onClick)).onWheel(store.handler(w.seen('outer'), onWheel))
  const inner = ui.column().width(40).height(20)
  outer.child(ui.row().child(inner))
  ui.dirty.frame()
  input.move(5, 5)
  input.wheel(0, 3)
  same('the wheel reaches a node around the one under the pointer', flush(log), 'outer:wheel0,3')
  outer.opacity(0)
  input.wheel(0, 3)
  same('but not one that is no longer drawn', flush(log), '')
  outer.opacity(1)
  outer.pointerEvents(false)
  input.wheel(0, 3)
  same('nor one that gave up the pointer since', flush(log), '')
  outer.pointerEvents(true)
  const above = ui.column().absolute().left(0).top(0).width(20).height(20)
  above.onWheel(store.handler(w.seen('above'), onWheel))
  outer.child(above)
  ui.dirty.frame()
  input.wheel(0, 3)
  same('the wheel goes to what a frame put under a pointer that is still', flush(log), 'above:wheel0,3')
  above.left(100)
  ui.dirty.frame()
  input.wheel(0, 3)
  same('and back when it moves away', flush(log), 'outer:wheel0,3')
  input.leave()
  input.wheel(0, 3)
  same('and nowhere once the pointer has left', flush(log), '')

  input.press(5, 5)
  same('states made during a press say so', `${inner.states().pressed.peek()} ${outer.states().pressed.peek()}`, 'false true')
  input.release(5, 5)
  same('a press in it is a click on it', flush(log), 'outer:click')

  inner.onPointerUp(store.handler(w.seen('inner'), onUp))
  input.press(5, 5)
  input.release(5, 5)
  same('a node that only hears a button come up holds the press', flush(log), 'inner:up1 outer:click')
  const other = ui.column().width(40).height(20)
  outer.child(other.onPointerMove(store.handler(w.seen('other'), onMove)))
  ui.dirty.frame()
  const y = other.y() + 5
  input.press(5, y)
  input.move(100, y)
  input.release(100, y)
  same('and so does one that only hears moves', flush(log), `other:move1@100,${y}`)
}

// Two trees in one window: the one made last is on top, and both take input.
const checkTrees = (): void => {
  const w = new World()
  const { input, log, ui } = w
  ui.column().width(200).height(100).child(w.box('a', 10, 10)).child(w.box('b', 150, 10))
  ui.column().width(100).height(100).child(w.box('c', 10, 10))
  ui.dirty.frame()
  input.press(15, 15)
  input.release(15, 15)
  same('the tree on top takes the press', flush(log), 'c:down1@15,15 c:up1 c:click')
  input.press(155, 15)
  input.release(155, 15)
  same('the one below takes what is beside it', flush(log), 'b:down1@155,15 b:up1 b:click')
}

// The event is one record, so what the last one said must not be in the next.
const checkRecord = (): void => {
  const { input } = new World()
  const { event } = input
  const e = new TermEvent(EVENT_MOUSE)
  e.modifiers = MOD_SHIFT
  mouse(input, e, ACTION_PRESS, MOUSE_LEFT, 5, 5)
  expect('a press says which keys are held', event.modifiers === MOD_SHIFT && event.button === MOUSE_LEFT)
  input.wheel(3, 4)
  expect('a wheel has no button', event.button === 0 && event.wheelX === 3 && event.wheelY === 4)
  const k = new TermEvent(EVENT_KEY)
  k.action = ACTION_PRESS
  k.key = KEY_CHAR
  k.code = 120
  input.take(k)
  expect('a key has no wheel', event.wheelX === 0 && event.wheelY === 0 && event.code === 120)
  input.move(5, 5)
  expect('and a move no key', event.key === 0 && event.code === 0 && event.modifiers === 0)
}

// At 1.25 pixels a unit, 9 is at pixel 11.25: pixel 11 is mostly in the box, pixel 10 is not.
const checkPixels = (): void => {
  const w = new World()
  const { input, ui } = w
  ui.viewport(100, 50, 1.25)
  const box = w.box('a', 9, 9)
  const wide = ui.column().absolute().left(-20).top(20).width(200).height(100)
  ui.column().width(100).height(50).child(box).child(wide)
  ui.dirty.frame()
  expect('a pixel is in the box its middle is in', finds(input, 11, 11, box))
  expect('and not in one it only touches', !finds(input, 10, 11, box) && !finds(input, 11, 10, box))
  expect('the last pixel of the window is in it', finds(input, 124, 61, wide))
  expect('nothing is found past its far edges', input.hit(125, 40) === null && input.hit(50, 63) === null)
  expect('nor before its near ones', input.hit(-1, 40) === null)
}

// At 1.1 pixels each an edge is a fraction no f64 holds, so `left + width` can miss it by a hair.
const checkEdges = (): void => {
  const w = new World()
  const { input, ui } = w
  ui.viewport(200, 50, 1.1)
  const box = w.box('a', 0, 0)
  ui.column().width(200).height(50).child(box)
  let wrong: i32 = 0
  for (let x: i32 = 0; x < 100; x++) {
    box.left(x)
    ui.dirty.frame()
    const near = toI32(Math.round(box.x() * 1.1))
    const far = toI32(Math.round((box.x() + box.w()) * 1.1))
    if (!finds(input, near, 5, box) || finds(input, near - 1, 5, box)) {
      wrong++
    }
    if (!finds(input, far - 1, 5, box) || finds(input, far, 5, box)) {
      wrong++
    }
  }
  expect('a box has the same pixels as its picture wherever it is', wrong === 0)
}

const checkAllocates = (): void => {
  const w = new World()
  const { input, ui } = w
  const c = w.seen('a')
  const h = w.store.handler(c, onCount)
  const a = ui.column().width(40).height(20).onClick(h).onPointerDown(h).onPointerMove(h).onWheel(h)
  a.states()
  ui.column().width(200).height(100).child(a)
  ui.dirty.frame()
  const e = new TermEvent(EVENT_MOUSE)
  mouse(input, e, ACTION_PRESS, MOUSE_LEFT, 5, 5)
  mouse(input, e, ACTION_RELEASE, MOUSE_LEFT, 5, 5)
  c.count.set(0)
  input.wheel(0, 1)
  expect('the wheel turns over the node', c.count.peek() === 1)
  const before = Arena.used()
  for (let i = 0; i < 2000; i++) {
    mouse(input, e, ACTION_MOVE, 0, 5, 5)
    mouse(input, e, ACTION_PRESS, MOUSE_LEFT, 5, 5)
    mouse(input, e, ACTION_RELEASE, MOUSE_LEFT, 6, 6)
    input.wheel(0, 1)
    mouse(input, e, ACTION_MOVE, 0, 150, 80)
  }
  const after = Arena.used()
  expect('10,000 events allocate nothing', after === before)
}

export const main = (): i32 => {
  const t = new Suite('ui pointer input')
  SUITE[0] = t
  checkClick()
  checkHit()
  checkScale()
  checkStates()
  checkOwners()
  checkFirstAsk()
  checkAtOnce()
  checkAround()
  checkTrees()
  checkRecord()
  checkPixels()
  checkEdges()
  checkAllocates()
  return t.done()
}
