// nish/ui/scroll under a finger: the child follows it, glides on when it lets go, and comes
// to rest, after which nothing asks for a frame. The second half goes through a `UiApp`, with
// the events a native window sends and a clock the case sets.
import { GFX_APP, GFX_APP_STEP_AT, gfxTakeRedraw } from 'nish/gfx/clock'
import { GFX_EVENT_WHEEL, GFX_WHEEL_FIXED, GFX_WINDOW_EVENT_WORDS, gfxPushInput, gfxPushWindowEvent } from 'nish/gfx/input'
import { Rt, signal, Store } from 'nish/signals'
import { ACTION_MOVE, ACTION_PRESS, ACTION_RELEASE, EVENT_KEY, EVENT_MOUSE, KEY_DOWN, KEY_END, KEY_TAB, MOUSE_LEFT } from 'nish/term'
import { Suite } from 'nish/testing'
import { UiApp } from 'nish/ui/app'
import { Input } from 'nish/ui/events'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Scroll, scrollView } from 'nish/ui/scroll'
import { Row, virtualList } from 'nish/ui/virtual-list'

class Tally {
  clicks: f64 = 0
  downs: f64 = 0
  moves: f64 = 0
}

const STORE = new Array<Store<Tally> | null>(1)

const update = (_rt: Rt, n: i32): boolean => STORE[0]?.update(n) ?? false

const click = (t: Tally): void => {
  t.clicks += 1
}

const down = (t: Tally): void => {
  t.downs += 1
}

const move = (t: Tally): void => {
  t.moves += 1
}

const NAN: f64 = 0 / 0

const view = (ui: Ui, child: UiNode, h: i32): Scroll => {
  const s = scrollView(ui, child)
  s.view.height(h)
  return s
}

// A finger that goes from one height to another in ten moves, `ms` apart, and lets go.
const swipe = (input: Input, from: f64, to: f64, start: f64, ms: f64): f64 => {
  let now = start
  input.touch(1, 50, from, ACTION_PRESS, now)
  for (let i: i32 = 1; i <= 10; i++) {
    now += ms
    input.touch(1, 50, from + ((to - from) * toF64(i)) / 10, ACTION_MOVE, now)
  }
  input.touch(1, 50, to, ACTION_RELEASE, now)
  return now
}

// Ticks until it is at rest, and says how long that took.
const settle = (input: Input, start: f64, ms: f64): f64 => {
  let now = start
  for (let i: i32 = 0; i < 100000; i++) {
    now += ms
    if (!input.tick(now)) {
      return now - start
    }
    input.ui.dirty.frame()
  }
  return -1
}

const isNear = (v: f64, wanted: f64): boolean => Math.abs(v - wanted) <= wanted * 0.02

const drags = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 200, 1)
  const s = view(ui, ui.column().height(5000), 200)
  const input = new Input(ui)
  ui.dirty.frame()
  input.touch(1, 50, 150, ACTION_PRESS, 0)
  input.touch(1, 50, 145, ACTION_MOVE, 10)
  t.ok('a finger that hardly moves does not scroll', s.y.peek() === 0)
  input.touch(1, 50, 100, ACTION_MOVE, 20)
  t.ok('the child follows the finger from where it went down', s.y.peek() === 50)
  input.touch(1, 50, 120, ACTION_MOVE, 30)
  t.ok('both ways', s.y.peek() === 30)
  input.touch(1, 50, 120, ACTION_RELEASE, 500)
  t.ok('one that waits before it lets go leaves no glide', !input.tick(520) && s.y.peek() === 30)
  input.touch(1, 50, 100, ACTION_PRESS, 600)
  input.touch(1, 50, NAN, ACTION_MOVE, 610)
  input.touch(1, 50, 100, ACTION_RELEASE, 620)
  settle(input, 620, 16)
  ui.dirty.frame()
  const y = s.y.peek()
  t.ok('one that is nowhere leaves the view in range', y >= 0 && y <= s.endY())
  s.y.set(1000)
  swipe(input, 100, 90, 700, 10)
  settle(input, 800, 16)
  input.touch(1, 50, 100, ACTION_PRESS, 2000)
  input.touch(1, 50, 80, ACTION_MOVE, 2010)
  const from = s.y.peek()
  input.touch(1, 50, NAN, ACTION_RELEASE, 2020)
  t.ok('and one that lifts nowhere leaves no glide', !input.tick(2030) && s.y.peek() === from)
}

// How long a glide takes and how far it goes, in milliseconds and pixels, for the speed the
// finger had: what the web does on a phone.
const glide = (t: Suite, speed: f64, time: f64, way: f64): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 600, 1)
  const s = view(ui, ui.column().height(100000), 600)
  const input = new Input(ui)
  ui.dirty.frame()
  const far = 100 * speed
  const up = swipe(input, 550, 550 - far, 0, 10)
  const took = settle(input, up, 1)
  const went = s.y.peek() - far
  const isRight = isNear(took, time) && isNear(went, way)
  t.ok(`${speed} pixels a millisecond: ${time} ms, ${way} pixels`, isRight)
}

const curve = (t: Suite): void => {
  glide(t, 0.5, 333, 58)
  glide(t, 1, 555, 194)
  glide(t, 2, 925, 647)
  glide(t, 5, 1816, 3178)
}

const glides = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 200, 1)
  const s = view(ui, ui.column().height(100000), 200)
  const input = new Input(ui)
  ui.dirty.frame()
  const up = swipe(input, 150, 50, 0, 10)
  t.ok('the finger scrolled as far as it went', s.y.peek() === 100)
  input.tick(up + 10)
  const first = s.y.peek() - 100
  t.ok('it goes on at the speed of the finger', first > 9.5 && first < 10)
  input.tick(up + 200)
  const half = s.y.peek()
  settle(input, up + 200, 1000 / 60)
  const far = s.y.peek()
  t.ok('and stays where it came to rest', !input.tick(up + 5000) && s.y.peek() === far)
  s.y.set(0)
  const again = swipe(input, 150, 50, 10000, 10)
  for (let i: i32 = 1; i <= 48; i++) {
    input.tick(again + (toF64(i) * 1000) / 240)
  }
  t.ok('it is at the same place at any time', Math.abs(s.y.peek() - half) < 0.001)
  settle(input, again + 200, 1000 / 240)
  t.ok('and at the end, however many frames it takes', s.y.peek() === far)
  swipe(input, 150, 50, 20000, 10)
  input.tick(20120)
  t.ok('a view glides', input.tick(20130))
  input.touch(1, 50, 50, ACTION_PRESS, 20140)
  const caught = s.y.peek()
  input.touch(1, 50, 50, ACTION_RELEASE, 20150)
  t.ok('until a finger goes down, and stays there', !input.tick(20200) && s.y.peek() === caught && caught > far + 100)
  s.y.set(1000)
  swipe(input, 150, 50, 21000, 10)
  input.tick(21150)
  input.tick(21100)
  t.ok('a clock that goes back does not stop it', input.tick(21110) && settle(input, 21110, 10) < 600)
  t.ok('or bring it further', s.y.peek() === 1000 + far)
  s.y.set(s.endY() - 150)
  ui.dirty.frame()
  const end = swipe(input, 150, 50, 30000, 10)
  t.ok('a glide that comes to the end stops there', settle(input, end, 16) < 200 && s.y.peek() === s.endY())
  ui.dirty.frame()
  ui.dirty.waiting = false
  const last = swipe(input, 150, 50, 40000, 10)
  t.ok('a swipe at the end neither glides nor asks for a frame', !input.tick(last + 16) && !ui.dirty.waiting)
  s.y.set(1000)
  const back = swipe(input, 50, 50, 50000, 10)
  input.touch(1, 50, 50, ACTION_PRESS, back + 10)
  input.touch(1, 50, 150, ACTION_MOVE, back + 10)
  input.touch(1, 50, 180, ACTION_MOVE, back + 10)
  input.touch(1, 50, 180, ACTION_RELEASE, back + 10)
  t.ok('moves with no time between them have no speed', !input.tick(back + 26) && s.y.peek() === 870)
  s.y.set(1000)
  input.touch(1, 50, 100, ACTION_PRESS, 60000)
  input.touch(1, 50, 50, ACTION_MOVE, 60000.125)
  input.touch(1, 50, 0, ACTION_MOVE, 60000.25)
  input.touch(1, 50, 0, ACTION_RELEASE, 60000.25)
  settle(input, 60000.25, 16)
  // At 8 pixels a millisecond, which is as fast as a finger is taken to be: 7187 pixels.
  t.ok('a finger is never faster than a finger', isNear(s.y.peek() - 1100, 7187))
}

// Flicks up, then again `after` ms into the glide, 100 pixels in `ms` for each of ten moves,
// and then `wait` for the next 4 pixels before 10 more. Answers how far the second glide goes.
const twice = (s: Scroll, input: Input, start: f64, to: f64, ms: f64, wait: f64): f64 => {
  s.y.set(5000)
  const up = swipe(input, 150, 50, start, 10)
  input.tick(up + 100)
  let now = up + 100
  input.touch(1, 50, 100, ACTION_PRESS, now)
  for (let i: i32 = 1; i <= 10; i++) {
    now += ms
    input.touch(1, 50, 100 + ((to - 100) * toF64(i)) / 10, ACTION_MOVE, now)
  }
  if (wait > 0) {
    now += wait
    input.touch(1, 50, to - 4, ACTION_MOVE, now)
    now += 10
    input.touch(1, 50, to - 14, ACTION_MOVE, now)
  }
  input.touch(1, 50, wait > 0 ? to - 14 : to, ACTION_RELEASE, now)
  const from = s.y.peek()
  settle(input, now, 16)
  return s.y.peek() - from
}

const adds = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 200, 1)
  const s = view(ui, ui.column().height(100000), 200)
  const input = new Input(ui)
  ui.dirty.frame()
  // After 100 of 555 ms, 0.69 of the first pixel a millisecond is left.
  t.ok('a second flick the same way goes on at both speeds', isNear(twice(s, input, 0, 0, 10, 0), 485))
  t.ok('one the other way at its own', isNear(-twice(s, input, 10000, 200, 10, 0), 194))
  t.ok('and so does one that is slow', isNear(twice(s, input, 20000, 70, 10, 0), 24))
  t.ok('or that waited on the way', isNear(twice(s, input, 30000, 0, 10, 60), 194))
  t.ok('or nearly did', isNear(twice(s, input, 40000, 0, 10, 40), 70))
}

// A glide of the view around another one is not the speed of the one inside.
const others = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 200, 1)
  const inner = view(ui, ui.column().height(100000), 5000)
  const outer = view(ui, ui.column().child(ui.row().height(100)).child(inner.view), 200)
  const input = new Input(ui)
  ui.dirty.frame()
  input.touch(1, 50, 60, ACTION_PRESS, 0)
  input.touch(1, 50, 40, ACTION_MOVE, 20)
  input.touch(1, 50, 20, ACTION_MOVE, 40)
  input.touch(1, 50, 0, ACTION_MOVE, 60)
  input.touch(1, 50, 0, ACTION_RELEASE, 60)
  input.tick(100)
  ui.dirty.frame()
  t.ok('a finger leaves the view around on its way', outer.y.peek() > 60 && inner.y.peek() === 0)
  const up = swipe(input, 190, 90, 120, 10)
  const from = inner.y.peek()
  settle(input, up, 16)
  t.ok('and a flick of the one inside has its own speed', from === 100 && isNear(inner.y.peek() - from, 194))
}

const nested = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 200, 1)
  const store = new Store<Tally>(rt, rt.addStore(update))
  STORE[0] = store
  const tally = new Tally()
  const button = ui.row().height(100).onClick(store.handler(tally, click))
  const inner = view(ui, ui.column().child(button).child(ui.row().height(100)), 150)
  const outer = view(ui, ui.column().child(inner.view).child(ui.row().height(500)), 200)
  const input = new Input(ui)
  ui.dirty.frame()
  input.touch(1, 50, 90, ACTION_PRESS, 0)
  input.touch(1, 50, 88, ACTION_RELEASE, 50)
  t.ok('a finger that comes up where it went down clicks', tally.clicks === 1 && inner.y.peek() === 0)
  input.touch(1, 50, 90, ACTION_PRESS, 1000)
  t.ok('a button under a finger is pressed', button.states().pressed.peek())
  input.touch(1, 50, 60, ACTION_MOVE, 1010)
  t.ok('until the finger scrolls', !button.states().pressed.peek() && inner.y.peek() === 30)
  input.touch(1, 50, 60, ACTION_RELEASE, 1500)
  t.ok('and then it does not click', tally.clicks === 1)
  input.touch(1, 50, 90, ACTION_PRESS, 2000)
  input.touch(1, 50, 20, ACTION_MOVE, 2010)
  t.eqStr('the view under the finger takes all of a drag it began', `${inner.y.peek()} ${outer.y.peek()}`, '50 0')
  input.touch(1, 50, 20, ACTION_RELEASE, 2500)
  ui.dirty.frame()
  input.touch(1, 50, 90, ACTION_PRESS, 3000)
  input.touch(1, 50, 20, ACTION_MOVE, 3010)
  t.eqStr('and one at its end leaves it to the one around it', `${inner.y.peek()} ${outer.y.peek()}`, '50 70')
  input.touch(1, 50, 20, ACTION_RELEASE, 3500)
}

// Which node a finger is for, and which finger.
const holdsOn = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 200, 1)
  const store = new Store<Tally>(rt, rt.addStore(update))
  STORE[0] = store
  const tally = new Tally()
  const button = ui.row().height(20000).onClick(store.handler(tally, click))
  const s = view(ui, ui.column().child(button), 200)
  const input = new Input(ui)
  ui.dirty.frame()
  const up = swipe(input, 150, 50, 0, 10)
  input.tick(up + 10)
  t.ok('a view glides over a button', input.tick(up + 20))
  input.touch(1, 50, 100, ACTION_PRESS, up + 30)
  t.ok('a finger that stops it does not press the button', !button.states().pressed.peek())
  input.touch(1, 50, 100, ACTION_RELEASE, up + 40)
  t.ok('or click it', tally.clicks === 0)
  s.y.set(0)
  ui.dirty.frame()
  input.touch(1, 50, 150, ACTION_PRESS, 5000)
  input.touch(2, 50, 90, ACTION_PRESS, 5010)
  input.touch(2, 50, 20, ACTION_MOVE, 5020)
  t.ok('a second finger does not scroll', s.y.peek() === 0)
  input.touch(1, 50, 130, ACTION_MOVE, 5030)
  t.ok('and the first one still does', s.y.peek() === 20)
  input.touch(1, 50, 130, ACTION_RELEASE, 5500)
  button.onPointerMove(store.handler(tally, move))
  s.y.set(0)
  ui.dirty.frame()
  input.touch(1, 50, 150, ACTION_PRESS, 6000)
  input.touch(1, 50, 50, ACTION_MOVE, 6010)
  t.ok('a node that takes the moves keeps the finger', s.y.peek() === 0 && tally.moves > 0)
  input.touch(1, 50, 50, ACTION_RELEASE, 6500)
}

const turn = (dy: i32): void => {
  gfxPushInput(GFX_EVENT_WHEEL, 0, 0, 0, 0, 0, dy * GFX_WHEEL_FIXED)
}

// The kinds of a window's event, as `gfxPushWindowEvent` has them: a finger's is 4 more than
// the mouse's.
const MOVED: i32 = 11
const LANDED: i32 = 9
const LIFTED: i32 = 10

const sendAt = (kind: i32, button: i32, x: i32, y: i32, ofFinger: i32, at: f64): void => {
  const event: i32[] = []
  for (let i: i32 = 0; i < GFX_WINDOW_EVENT_WORDS; i++) {
    event.push(0)
  }
  event[0] = kind
  event[2] = button
  event[4] = x
  event[5] = y
  event[6] = ofFinger
  event[10] = toI32(at * 8)
  gfxPushWindowEvent(event)
}

const send = (kind: i32, button: i32, y: i32, ofFinger: i32, at: f64): void => {
  sendAt(kind, button, 50, y, ofFinger, at)
}

// A native window sends the mouse's event for a finger too, and sends it first.
const finger = (kind: i32, y: i32, at: f64): void => {
  if (kind === MOVED) {
    send(4, 0, y, 0, at)
  } else {
    send(kind === LANDED ? 5 : 6, MOUSE_LEFT, y, 1, at)
  }
  send(kind, 7, y, 0, at)
}

// One frame at a time of the app's clock.
const frame = (app: UiApp, now: f64): void => {
  GFX_APP[GFX_APP_STEP_AT] = now
  app.draw()
}

// Frames until none is asked for, and when the last was.
const rest = (app: UiApp, start: f64, ms: f64): f64 => {
  let now = start
  gfxTakeRedraw()
  for (let i: i32 = 0; i < 10000; i++) {
    now += ms
    frame(app, now)
    if (!gfxTakeRedraw()) {
      return now
    }
  }
  return -1
}

// A flick of 100 pixels in 100 ms that ends at `start + 100`, in a frame for each move.
const flick = (app: UiApp, start: f64): f64 => {
  finger(LANDED, 140, start)
  frame(app, start)
  for (let i: i32 = 1; i <= 10; i++) {
    finger(MOVED, toI32(140 - 10 * toF64(i)), start + 10 * toF64(i))
    frame(app, start + 10 * toF64(i))
  }
  finger(LIFTED, 40, start + 100)
  frame(app, start + 110)
  return start + 110
}

const appOf = (rt: Rt): UiApp => {
  const app = new UiApp(makeUi(rt))
  app.ui.viewport(200, 200, 1)
  return app
}

// A window draws when something asks it to. At rest and at an end nothing does.
const sleeps = (t: Suite): void => {
  const rt = new Rt()
  const app = appOf(rt)
  const { ui } = app
  const s = view(ui, ui.column().height(500), 200)
  frame(app, 1000)
  gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, 50, 50)
  gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, 50, 50)
  frame(app, 1010)
  frame(app, 1020)
  gfxTakeRedraw()
  turn(48)
  frame(app, 1030)
  t.ok('the wheel scrolls in the frame that reads it', s.y.peek() === 48 && s.body.y() === -48)
  t.ok('and that frame is the last', !gfxTakeRedraw())
  gfxPushInput(EVENT_KEY, KEY_TAB, 0, 0, ACTION_PRESS, 0, 0)
  gfxPushInput(EVENT_KEY, KEY_END, 0, 0, ACTION_PRESS, 0, 0)
  frame(app, 1040)
  frame(app, 1050)
  t.ok('so does a key', s.y.peek() === 300)
  gfxTakeRedraw()
  turn(48)
  frame(app, 1060)
  t.ok('a wheel at the end asks for nothing', !gfxTakeRedraw() && app.paint.damageCount === 0)
  s.y.set(0)
  frame(app, 1070)
  finger(LANDED, 150, 1080)
  frame(app, 1080)
  finger(MOVED, 90, 1090)
  frame(app, 1090)
  t.ok('a finger scrolls in the frame that reads it', s.y.peek() === 60 && s.body.y() === -60)
  finger(LIFTED, 90, 1200)
  frame(app, 1200)
  gfxTakeRedraw()
  frame(app, 1210)
  t.ok('and leaves nothing to draw when it waited', !gfxTakeRedraw() && s.y.peek() === 60)
  s.y.set(0)
  const up = flick(app, 2000)
  t.ok('a glide asks for the next frame', gfxTakeRedraw())
  const last = rest(app, up, 10)
  t.ok('and stops asking once it is at rest', last > up + 400 && last < up + 600)
  t.ok('where the finger sent it', isNear(s.y.peek() - 100, 194) && s.body.y() === -Math.round(s.y.peek()))
}

const buildView = (row: Row): UiNode => scrollView(row.ui, row.ui.column().height(1000)).view

// A view in a row does not go on once the row is of another item.
const inners = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  ui.viewport(200, 600, 1)
  const list = virtualList(ui, signal(rt, toI32(1000)), 100, buildView)
  list.view.height(100)
  const input = new Input(ui)
  ui.dirty.frame()
  input.touch(1, 50, 90, ACTION_PRESS, 1000)
  input.touch(1, 50, 60, ACTION_MOVE, 1010)
  input.touch(1, 50, 30, ACTION_MOVE, 1020)
  input.touch(1, 50, 30, ACTION_RELEASE, 1020)
  t.ok('a view in a row glides', input.tick(1030) && list.scroll.y.peek() === 0)
  list.scrollToIndex(500)
  ui.dirty.frame()
  t.ok('until the row has another item', ui.routing.gliding === null)
}

// Everything a finger does is sent twice, as a mouse's event and as its own.
const taps = (t: Suite): void => {
  const rt = new Rt()
  const app = appOf(rt)
  const { ui } = app
  const store = new Store<Tally>(rt, rt.addStore(update))
  STORE[0] = store
  const tally = new Tally()
  const list = ui.row().height(20000).onClick(store.handler(tally, click)).onPointerDown(store.handler(tally, down))
  const s = view(ui, list, 150)
  const beside = new Tally()
  const button = ui.row().height(50).onClick(store.handler(beside, click))
  ui.column().child(s.view).child(button)
  frame(app, 1000)
  finger(LANDED, 60, 1010)
  frame(app, 1010)
  finger(LIFTED, 60, 1050)
  frame(app, 1050)
  t.eqStr('a tap is one press and one click', `${tally.downs} ${tally.clicks}`, '1 1')
  finger(LANDED, 60, 1100)
  finger(LIFTED, 60, 1110)
  frame(app, 1110)
  t.eqStr('and so is one within a frame', `${tally.downs} ${tally.clicks}`, '2 2')
  send(5, MOUSE_LEFT, 60, 0, 1200)
  frame(app, 1200)
  send(6, MOUSE_LEFT, 60, 0, 1210)
  frame(app, 1210)
  t.eqStr('and a click of the mouse after them', `${tally.downs} ${tally.clicks}`, '3 3')
  finger(LANDED, 60, 1300)
  frame(app, 1300)
  send(LIFTED, 7, 60, 0, 1310)
  frame(app, 1310)
  send(6, MOUSE_LEFT, 60, 1, 1310)
  frame(app, 1320)
  t.ok('no pointer is left where a finger was', !list.states().hovered.peek())
  const up = flick(app, 2000)
  const at = s.y.peek()
  tally.clicks = 0
  tally.downs = 0
  finger(LANDED, 60, up + 10)
  frame(app, up + 10)
  finger(LIFTED, 60, up + 20)
  frame(app, up + 20)
  const caught = s.y.peek()
  rest(app, up + 20, 10)
  t.ok('a tap on a view that glides stops it', at > 105 && caught === at && s.y.peek() === caught)
  t.eqStr('and presses and clicks nothing', `${tally.downs} ${tally.clicks}`, '0 0')
  const again = flick(app, 4000)
  finger(LANDED, 170, again + 10)
  frame(app, again + 10)
  finger(LIFTED, 170, again + 20)
  frame(app, again + 20)
  t.ok('a tap beside it is a tap', beside.clicks === 1)
}

// A finger that landed, went and lifted between two frames is one record with its last place.
const quicks = (t: Suite): void => {
  const rt = new Rt()
  const app = appOf(rt)
  const { ui } = app
  const store = new Store<Tally>(rt, rt.addStore(update))
  STORE[0] = store
  const list = ui.column()
  const lower = new Tally()
  const upper = new Tally()
  list.child(ui.row().height(100).onClick(store.handler(upper, click)))
  list.child(ui.row().height(100).onClick(store.handler(lower, click)))
  list.child(ui.row().height(20000))
  const s = view(ui, list, 200)
  frame(app, 1000)
  finger(LANDED, 180, 1010)
  finger(MOVED, 100, 1014)
  finger(MOVED, 20, 1018)
  finger(LIFTED, 20, 1020)
  frame(app, 1020)
  t.eqStr('a flick within a frame clicks nothing', `${upper.clicks} ${lower.clicks}`, '0 0')
  t.ok('and scrolls as far as it went', s.y.peek() === 160)
  rest(app, 1020, 16)
  t.ok('and glides', s.y.peek() > 1000)
  s.y.set(0)
  frame(app, 5000)
  finger(LANDED, 180, 5010)
  finger(MOVED, 120, 5014)
  frame(app, 5020)
  t.ok('a finger that landed and went within a frame scrolls', s.y.peek() === 60)
  finger(MOVED, 110, 5030)
  frame(app, 5030)
  finger(LIFTED, 110, 5200)
  frame(app, 5200)
  t.eqStr('and clicks nothing', `${upper.clicks} ${lower.clicks}`, '0 0')
  s.y.set(0)
  frame(app, 6000)
  finger(LANDED, 20, 6010)
  finger(LIFTED, 20, 6012)
  finger(LANDED, 180, 6014)
  finger(LIFTED, 180, 6016)
  frame(app, 6020)
  t.eqStr('two taps within a frame click where each was', `${upper.clicks} ${lower.clicks}`, '1 1')
  // A page sends no event of the mouse for a finger.
  send(LANDED, 7, 180, 0, 6100)
  send(LIFTED, 7, 180, 0, 6104)
  frame(app, 6110)
  t.eqStr('and so does one on a page', `${upper.clicks} ${lower.clicks}`, '1 2')
}

// The speed of the finger as it lifts, from events that carry their times.
const lifts = (t: Suite): void => {
  const rt = new Rt()
  const app = appOf(rt)
  const { ui } = app
  const s = view(ui, ui.column().height(100000), 200)
  frame(app, 1000)
  finger(LANDED, 190, 1000)
  frame(app, 1000)
  for (let i: i32 = 1; i <= 6; i++) {
    finger(MOVED, toI32(190 - 30 * toF64(i)), 1000 + 16 * toF64(i))
    frame(app, 1000 + 16 * toF64(i))
  }
  for (let i: i32 = 7; i <= 20; i++) {
    frame(app, 1000 + 16 * toF64(i))
  }
  finger(LIFTED, 10, 1320)
  frame(app, 1320)
  rest(app, 1320, 16)
  t.ok('a finger held still and then let go leaves no glide', s.y.peek() === 180)
  finger(LANDED, 100, 2000)
  frame(app, 2000)
  finger(MOVED, 40, 2016)
  frame(app, 2016)
  finger(LIFTED, 40, 2016)
  frame(app, 2020)
  rest(app, 2020, 16)
  // 60 pixels in 16 ms is a speed of 3.75, which goes 1920 pixels.
  t.ok('a flick may be one move', isNear(s.y.peek() - 240, 1920))
  s.y.set(0)
  finger(LANDED, 100, 5000)
  frame(app, 5000)
  finger(MOVED, 40, 5016)
  finger(LIFTED, 40, 5016)
  frame(app, 5016)
  rest(app, 5016, 16)
  t.ok('in the frame in which it lifts', isNear(s.y.peek() - 60, 1920))
}

// How far a flick at a pixel a millisecond goes when the window draws every `ms`.
const farAt = (ms: i32): f64 => {
  const rt = new Rt()
  const app = appOf(rt)
  const { ui } = app
  const s = view(ui, ui.column().height(100000), 200)
  frame(app, 1000)
  for (let at: i32 = 0; at <= 128; at++) {
    if (at % 8 === 0) {
      finger(at === 0 ? LANDED : MOVED, 180 - at, 1000 + toF64(at))
      if (at === 128) {
        finger(LIFTED, 180 - at, 1000 + toF64(at))
      }
    }
    if (at % ms === 0) {
      frame(app, 1000 + toF64(at))
    }
  }
  rest(app, 1128, toF64(ms))
  return s.y.peek() - 128
}

const frames = (t: Suite): void => {
  t.ok('a flick goes as far in a frame each 8 ms', isNear(farAt(8), 194))
  t.ok('each 16 ms', isNear(farAt(16), 194))
  t.ok('and each 32 ms', isNear(farAt(32), 194))
}

// What ends a glide, but for a tap.
const ends = (t: Suite): void => {
  const rt = new Rt()
  const app = appOf(rt)
  const { ui } = app
  const s = view(ui, ui.column().height(20000), 200)
  frame(app, 1000)
  const up = flick(app, 1000)
  frame(app, up + 50)
  s.y.set(5000)
  rest(app, up + 50, 10)
  t.ok('a write of the signal', s.y.peek() === 5000)
  const one = flick(app, 3000)
  const at = s.y.peek()
  send(4, 0, 100, 0, one)
  turn(20)
  frame(app, one)
  rest(app, one, 10)
  t.ok('the wheel', s.y.peek() === at + 20)
  app.input.focus.focus(s.view)
  const two = flick(app, 5000)
  const top = s.y.peek()
  gfxPushInput(EVENT_KEY, KEY_DOWN, 0, 0, ACTION_PRESS, 0, 0)
  frame(app, two)
  rest(app, two, 10)
  t.ok('a key', s.y.peek() === top + 40)
  const three = flick(app, 7000)
  const place = s.y.peek()
  send(5, MOUSE_LEFT, 100, 0, three)
  send(6, MOUSE_LEFT, 100, 0, three)
  frame(app, three)
  rest(app, three, 10)
  t.ok('a press of the mouse', s.y.peek() === place)
  const by = flick(app, 7500)
  const old = s.y.peek()
  s.by(0, 0)
  rest(app, by, 10)
  t.ok('Scroll.by, however little', s.y.peek() === old)
  const shown = flick(app, 8000)
  const seen = s.y.peek()
  s.show(0, seen + 10, 10, 10)
  rest(app, shown, 10)
  t.ok('Scroll.show of what is in view', s.y.peek() === seen)
  const gone = flick(app, 8500)
  s.view.height(0)
  frame(app, gone + 10)
  const kept = s.y.peek()
  rest(app, gone + 10, 10)
  s.view.height(200)
  frame(app, gone + 2000)
  t.ok('a view with no height, which keeps its place', kept > 0 && s.y.peek() === kept)
  s.y.set(0)
  const four = flick(app, 9000)
  // The thumb is at the right, 24 long and near the top.
  sendAt(5, MOUSE_LEFT, 195, 12, 1, four + 10)
  sendAt(LANDED, 7, 195, 12, 0, four + 10)
  frame(app, four + 10)
  sendAt(MOVED, 7, 195, 52, 0, four + 30)
  frame(app, four + 30)
  sendAt(LIFTED, 7, 195, 52, 0, four + 100)
  frame(app, four + 100)
  rest(app, four + 100, 10)
  t.ok('a finger on the thumb, which it takes', s.y.peek() > 4000 && s.y.peek() < 5000)
}

export const main = (): i32 => {
  const t = new Suite('ui_scroll_touch')
  drags(t)
  curve(t)
  glides(t)
  adds(t)
  others(t)
  inners(t)
  nested(t)
  holdsOn(t)
  sleeps(t)
  taps(t)
  quicks(t)
  lifts(t)
  frames(t)
  ends(t)
  return t.done()
}
