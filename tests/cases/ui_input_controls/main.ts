// The basic controls by pointer and by keyboard: the signals they write, their looks,
// and which nodes one change marks.
import { Rt, Scope, Signal, signal, Store } from 'nish/signals'
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  KEY_CHAR,
  KEY_DOWN,
  KEY_END,
  KEY_ENTER,
  KEY_HOME,
  KEY_LEFT,
  KEY_PAGE_DOWN,
  KEY_PAGE_UP,
  KEY_RIGHT,
  KEY_SPACE,
  KEY_TAB,
  KEY_UP,
  MOUSE_LEFT,
  MOUSE_RIGHT,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { makeControls, Controls } from 'nish/ui/controls'
import { Shape } from 'nish/ui/display-list'
import { Input } from 'nish/ui/events'
import { Fit, makeUi, Ui, UiNode } from 'nish/ui/node'
import { Named } from '../ui_bind_setters/named'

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

// One of the nodes a control is made of. The control itself, which fails the check, if there is none.
const part = (n: UiNode, i: i32): UiNode => (i >= 0 && i < toI32(n.children.length) ? n.children[i] : n)

class Count {
  clicks: f64 = 0
}

const count = (c: Count): void => {
  c.clicks += 1
}

const STORE = new Array<Store<Count> | null>(1)

const updateCounts = (_rt: Rt, n: i32): boolean => {
  const store = STORE[0]
  return store !== null && store.update(n)
}

const LOW: f64 = 0.0
const HALF: f64 = 0.5
const TENTH: f64 = 0.1

class World {
  readonly rt: Rt = new Rt()
  readonly ui: Ui
  readonly make: Controls
  readonly input: Input
  readonly named: Named
  readonly root: UiNode
  readonly store: Store<Count>

  constructor() {
    this.ui = makeUi(this.rt)
    this.make = makeControls(this.ui)
    this.input = new Input(this.ui)
    this.named = new Named(this.ui)
    this.store = new Store<Count>(this.rt, this.rt.addStore(updateCounts))
    STORE[0] = this.store
    this.root = this.ui.column().width(400).height(400)
  }

  // Puts a control at a place of the window, and draws it.
  put(name: string, n: UiNode, x: i32, y: i32): UiNode {
    this.root.child(this.named.as(name, n.absolute().left(x).top(y)))
    return n
  }

  show(): void {
    this.ui.dirty.frame()
  }

  click(x: f64, y: f64): void {
    this.input.press(x, y)
    this.input.release(x, y)
  }

  key(key: i32): void {
    this.input.key(key, 0, 0, ACTION_PRESS)
    this.input.key(key, 0, 0, ACTION_RELEASE)
  }
}

const faces = (): void => {
  const w = new World()
  const c = new Count()
  const b = w.put('button', w.make.button('Save').onClick(w.store.handler(c, count)), 10, 10)
  const words = w.put('words', w.make.text('Hello'), 10, 50)
  w.show()
  same('text is a text', words.shown(), 'Hello')
  const x = b.x() + 1
  const y = b.y() + 1
  const face = b.fill
  w.input.move(x, y)
  const hovered = b.fill
  expect('a button changes under the pointer', hovered !== face)
  same('a look only paints', w.named.marked(), 'button:paint')
  same('one node is painted', w.named.frame(), 'layout, paint button')
  w.input.press(x, y)
  expect('a button changes when it is held', b.fill !== hovered && b.fill !== face)
  w.input.release(x, y)
  expect('and goes back to the hovered look', b.fill === hovered)
  w.input.leave()
  expect('and to its own', b.fill === face)
  same('a click runs its handler', `${c.clicks}`, '1')
  w.key(KEY_ENTER)
  w.key(KEY_SPACE)
  same('and so do Enter and Space', `${c.clicks}`, '3')
  const red = signal(w.rt, toI32(0xff0000))
  b.bindBackground(red.ref)
  w.input.move(x, y)
  same('a background bound to the button replaces its looks', `${b.fill}`, `${0xff0000}`)
  const bare = w.put('bare', w.make.button('Later'), 10, 90)
  w.show()
  w.input.focus.focus(b)
  w.key(KEY_TAB)
  same('Tab reaches a button that has no handler yet', `${w.input.focus.current.peek()}`, `${bare.id}`)
}

// What a control does itself ends with the scope that made it. A handler ends with its own.
const ends = (): void => {
  const w = new World()
  const c = new Count()
  const on = signal(w.rt, false)
  const handler = w.store.handler(c, count)
  const scope = new Scope(w.rt)
  scope.enter()
  const box = w.put('box', w.make.checkbox(on), 10, 10)
  const b = w.put('button', w.make.button('Save').onClick(handler), 10, 50)
  scope.leave()
  w.show()
  scope.dispose()
  const face = b.fill
  w.click(15, 15)
  same('a checkbox whose scope has ended takes no click', `${on.peek()} ${box.isChecked}`, 'false false')
  w.input.move(b.x() + 1, b.y() + 1)
  expect('and a button keeps the look it had', b.fill === face)
  w.click(b.x() + 1, b.y() + 1)
  same('but runs a handler made outside that scope', `${c.clicks}`, '1')
}

const flips = (): void => {
  const w = new World()
  const on = signal(w.rt, false)
  const loud = signal(w.rt, false)
  const box = w.put('box', w.make.checkbox(on), 10, 10)
  const knob = w.put('toggle', w.make.toggle(loud), 10, 50)
  w.named.as('mark', part(box, 0))
  w.named.as('knob', part(knob, 0))
  w.show()
  const face = box.fill
  const track = knob.fill
  same('the track starts as grey as the edge of a box', `${track}`, `${box.ink}`)
  same('a checkbox starts as its signal', `${on.peek()} ${part(box, 0).alpha} ${box.isChecked}`, 'false 0 false')
  same('the knob is at the left', `${part(knob, 0).x()}`, '12')
  w.click(15, 15)
  same('a click checks it', `${on.peek()} ${part(box, 0).alpha} ${box.isChecked}`, 'true 1 true')
  expect('and colours it', box.fill !== face)
  same('its border goes with it', `${box.ink === box.fill}`, 'true')
  same('its box and its mark are painted', w.named.marked(), 'box:paint mark:paint')
  w.ui.dirty.frame()
  w.key(KEY_SPACE)
  same('Space clears it', `${on.peek()}`, 'false')
  w.key(KEY_ENTER)
  same('Enter checks it', `${on.peek()}`, 'true')
  w.click(12, 52)
  w.ui.dirty.frame()
  same('a click moves the knob', `${loud.peek()} ${part(knob, 0).x()}`, 'true 28')
  expect('and colours the track', knob.fill !== track)
  w.key(KEY_ENTER)
  same('Enter moves it back', `${loud.peek()}`, 'false')
  on.set(false)
  expect('the app can write the signal too', box.fill === face)
  expect('its border shows again', box.ink !== box.fill)

  const c = new Count()
  box.onClick(w.store.handler(c, count))
  w.click(15, 15)
  same('a handler of its own decides', `${c.clicks} ${on.peek()}`, '1 false')
}

// Numbers such as 0.30000000000000004 are rounded, to be read.
const near = (v: f64): string => `${Math.round(v * 1000) / 1000}`

const slides = (): void => {
  const w = new World()
  const v = signal(w.rt, HALF)
  const s = w.put('slider', w.make.slider(v, 0, 1, TENTH), 10, 10)
  w.named.as('line', part(s, 0))
  w.named.as('knob', part(s, 1))
  w.named.as('rest', part(s, 2))
  w.show()
  same('the knob is in the middle', `${part(s, 1).x()}`, '82')
  w.input.move(20, 20)
  same('passing over moves nothing', near(v.peek()), '0.5')
  w.input.pointer(20, 20, MOUSE_RIGHT, 0, ACTION_PRESS)
  w.input.pointer(20, 20, MOUSE_RIGHT, 0, ACTION_RELEASE)
  same('nor does the right button', near(v.peek()), '0.5')
  w.input.pointer(133, 20, MOUSE_LEFT, 0, ACTION_PRESS)
  same('a press moves it there', near(v.peek()), '0.8')
  w.ui.dirty.frame()
  same('and the knob with it', `${Math.round(part(s, 1).x())}`, '125')
  w.input.move(61, 300)
  same('a drag goes on outside', near(v.peek()), '0.3')
  w.input.move(-50, 20)
  same('and stops at the left end', near(v.peek()), '0')
  w.input.move(900, 20)
  same('and at the right one', near(v.peek()), '1')
  w.input.release(900, 20)
  w.input.move(20, 20)
  same('a release ends it', near(v.peek()), '1')
  const around = new Count()
  w.root.onClick(w.store.handler(around, count))
  w.click(20, 20)
  w.input.focus.focus(s)
  w.input.key(KEY_CHAR, 32, 0, ACTION_PRESS)
  same('neither its press nor its Space clicks a node around it', `${around.clicks}`, '0')
  w.click(200, 200)
  same('which has the clicks beside it', `${around.clicks}`, '1')
  w.input.focus.focus(s)
  const none: f64 = 0
  v.set(none / none)
  w.ui.dirty.frame()
  same('a value that is no number is the left end', `${part(s, 1).x()}`, '10')

  v.set(HALF)
  const seen: string[] = []
  for (const key of [KEY_RIGHT, KEY_UP, KEY_UP, KEY_LEFT, KEY_DOWN, KEY_END, KEY_RIGHT, KEY_HOME, KEY_LEFT]) {
    w.key(key)
    seen.push(near(v.peek()))
  }
  same('the keys go by a step', seen.join(' '), '0.6 0.7 0.8 0.7 0.6 1 1 0 0')
  w.key(KEY_CHAR)
  same('another key does nothing', near(v.peek()), '0')
  w.ui.dirty.frame()
  w.key(KEY_RIGHT)
  same('a step lays out the slider', w.named.marked(), 'slider:layout line:layout rest:layout')
}

// Where a slider goes for each of some keys, from `from`.
const steps = (from: f64, min: f64, max: f64, step: f64, keys: i32[]): string => {
  const w = new World()
  const v: Signal<f64> = signal(w.rt, from)
  const s = w.put('slider', w.make.slider(v, min, max, step), 10, 10)
  w.show()
  w.input.focus.focus(s)
  const seen: string[] = []
  for (const key of keys) {
    w.key(key)
    seen.push(near(v.peek()))
  }
  return seen.join(' ')
}

const edges = (): void => {
  same('a page is ten steps', steps(50, 0, 100, 1, [KEY_PAGE_UP, KEY_PAGE_DOWN, KEY_PAGE_DOWN]), '60 50 40')
  same('no step moves by a hundredth', steps(50, 0, 200, 0, [KEY_RIGHT, KEY_LEFT, KEY_PAGE_UP]), '52 50 70')
  same('an end that is no whole step', steps(9, 0, 10, 3, [KEY_RIGHT, KEY_LEFT, KEY_LEFT]), '10 9 6')
  same('and End gets to it', steps(0, 0, 10, 3, [KEY_END, KEY_LEFT]), '10 9')
  same('between two steps', steps(4, 0, 10, 3, [KEY_RIGHT]), '6')
  same('between two steps, down', steps(4, 0, 10, 3, [KEY_LEFT]), '3')
  same('from above the slider', steps(500, 0, 100, 10, [KEY_LEFT]), '90')
  same('from below it', steps(-500, 0, 100, 10, [KEY_RIGHT]), '10')
  same('from no number', steps(LOW / LOW, 0, 100, 10, [KEY_RIGHT]), '10')
  same('a step longer than the slider', steps(5, 0, 10, 1 / LOW, [KEY_RIGHT, KEY_LEFT]), '10 0')
  same('ends the wrong way round', steps(5, 10, 0, 1, [KEY_RIGHT, KEY_END, KEY_LEFT]), '10 10 10')

  const w = new World()
  const v = signal(w.rt, LOW)
  const s = w.put('slider', w.make.slider(v, 0, 1, 0), 10, 10)
  w.show()
  v.set(7)
  w.ui.dirty.frame()
  same('a number outside shows at the end', `${v.peek()} ${part(s, 1).x()}`, '7 154')
  v.set(LOW / LOW)
  w.ui.dirty.frame()
  same('and no number at the start', `${part(s, 1).x()}`, '10')
  s.width(16)
  w.ui.dirty.frame()
  v.set(HALF)
  w.click(12, 12)
  same('no room for a drag', near(v.peek()), '0.5')

  const p = w.put('padded', w.make.slider(v, 0, 1, 0).padding(20), 10, 100)
  w.show()
  const knob = part(p, 1)
  const at = knob.x() + knob.w() / 2
  w.click(at - 20, 120)
  w.ui.dirty.frame()
  same('with a padding the knob goes to the pointer', near(knob.x() + knob.w() / 2), near(at - 20))

  const g = w.put('gapped', w.make.slider(v, 0, 1, 0).gap(8), 10, 150)
  w.show()
  const dot = part(g, 1)
  const to = dot.x() + dot.w() / 2 - 20
  w.click(to, 160)
  w.ui.dirty.frame()
  same('and with a gap as well', near(dot.x() + dot.w() / 2), near(to))

  const tens: Signal<f64> = signal(w.rt, LOW)
  w.put('tens', w.make.slider(tens, 0, 10, 3), 10, 200)
  w.show()
  w.click(168, 205)
  same('a drag gets to an end that is no whole step', near(tens.peek()), '10')
  w.click(156, 205)
  same('which is where it goes from nearer to that than to the step before', near(tens.peek()), '10')
  w.click(152, 205)
  same('and not from further', near(tens.peek()), '9')
}

const box = (n: UiNode): string => {
  const at = n.imageBox(new Shape())
  return `${at.x},${at.y} ${at.w}x${at.h}`
}

const pixels = (n: UiNode): string => {
  const { picture } = n
  if (picture === null) {
    return 'none'
  }
  const found: string[] = []
  for (const p of picture.pixels) {
    found.push(`${p}`)
  }
  return `${picture.width}x${picture.height} ${found.join(' ')}`
}

const images = (): void => {
  const w = new World()
  const { make } = w
  const rgba: u8[] = [1, 2, 3, 4, 255, 0, 0, 255]
  const n = w.put('image', make.image(rgba, 2, 1), 10, 10)
  w.show()
  same('the pixels', pixels(n), `2x1 67174915 4294901760`)
  if (rgba.length > 0) {
    rgba[0] = 9
  }
  same('are copied', pixels(n), `2x1 67174915 4294901760`)
  same('its own size', box(n), '10,10 2x1')
  same('too many bytes', pixels(make.image(rgba, 1, 1)), `1x1 67699203`)
  same('too few', pixels(make.image([1, 2, 3, 4, 5], 2, 2)), `2x2 67174915`)
  same('no size', pixels(make.image(rgba, -1, 4)), '0x4 ')
  same('nor either way', pixels(make.image(rgba, -1, -2)), '0x0 ')
  n.width(40).height(40)
  w.ui.dirty.frame()
  same('fill stretches', box(n), '10,10 40x40')
  n.fit(Fit.Contain)
  same('a fit only paints', w.named.marked(), 'image:paint')
  same('contain shows all of it', box(n), '10,20 40x20')
  n.fit(Fit.Cover)
  same('cover fills the node', box(n), '-10,10 80x40')
  n.padding(5)
  w.ui.dirty.frame()
  same('a padding is left free', box(n), '0,15 60x30')
  const tall = w.put('tall', make.image(rgba, 1, 2).width(8).height(8), 100, 10)
  w.ui.dirty.frame()
  tall.fit(Fit.Contain)
  same('contain shows the height of a tall one', box(tall), '102,10 4x8')
  tall.fit(Fit.Cover)
  same('cover fills its width', box(tall), '100,6 8x16')
  const none = w.put('none', make.image(rgba, 0, 2).width(8).height(8), 120, 10).fit(Fit.Contain)
  w.ui.dirty.frame()
  same('one with no pixels has no shape to keep', box(none), '120,10 8x8')
  same('no image', box(w.ui.text('x')), '0,0 0x0')
}

const two = (): void => {
  const a = new World()
  const b = new World()
  const inA = signal(a.rt, false)
  const inB = signal(b.rt, false)
  a.put('box', a.make.checkbox(inA), 10, 10)
  b.put('box', b.make.checkbox(inB), 10, 10)
  a.show()
  b.show()
  expect('one set of controls for each tree', makeControls(a.ui) === a.make && makeControls(b.ui) === b.make)
  a.click(15, 15)
  same('a click stays in its tree', `${inA.peek()} ${inB.peek()}`, 'true false')
  b.click(15, 15)
  same('in both', `${inA.peek()} ${inB.peek()}`, 'true true')
}

export const main = (): i32 => {
  const t = new Suite('ui controls')
  SUITE[0] = t
  faces()
  ends()
  flips()
  slides()
  edges()
  images()
  two()
  return t.done()
}
