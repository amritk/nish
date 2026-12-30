// nish/ui/scroll under a finger: the child follows it, glides on when it lets go, and comes
// to rest, after which nothing asks for a frame.
import { gfxTakeRedraw } from 'nish/gfx/clock'
import { GFX_EVENT_TOUCH, GFX_EVENT_WHEEL, GFX_WHEEL_FIXED, gfxPushInput } from 'nish/gfx/input'
import { Rt, Store } from 'nish/signals'
import { ACTION_MOVE, ACTION_PRESS, ACTION_RELEASE, EVENT_KEY, EVENT_MOUSE, KEY_END, KEY_TAB, MOUSE_LEFT } from 'nish/term'
import { Suite } from 'nish/testing'
import { UiApp } from 'nish/ui/app'
import { Input } from 'nish/ui/events'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Scroll, scrollView } from 'nish/ui/scroll'

class Tally {
  clicks: f64 = 0
  moves: f64 = 0
}

const STORE = new Array<Store<Tally> | null>(1)

const update = (_rt: Rt, n: i32): boolean => STORE[0]?.update(n) ?? false

const click = (t: Tally): void => {
  t.clicks += 1
}

const move = (t: Tally): void => {
  t.moves += 1
}

const NAN: f64 = 0 / 0

// The clock of the app, in milliseconds.
const clock = (): f64 => toF64(monotonicNanos()) / 1000000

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
  const took = settle(input, up, 16)
  const far = s.y.peek()
  // 1 pixel a millisecond, and 325 ms until it is slower by 1/e.
  t.ok('it glides on and comes to rest', took > 1000 && took < 1600 && far > 400 && far < 426)
  t.ok('and stays there', !input.tick(up + 5000) && s.y.peek() === far)
  s.y.set(100)
  swipe(input, 150, 50, 10000, 10)
  settle(input, 10100, 4)
  t.ok('however many frames it takes', Math.abs(s.y.peek() - 100 - far) < 1)
  const at = s.y.peek()
  swipe(input, 150, 50, 20000, 10)
  input.tick(20120)
  t.ok('a view glides', input.tick(20130))
  input.touch(1, 50, 50, ACTION_PRESS, 20140)
  const caught = s.y.peek()
  input.touch(1, 50, 50, ACTION_RELEASE, 20150)
  t.ok('until a finger goes down, and stays there', !input.tick(20200) && s.y.peek() === caught && caught > at + 100)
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

const finger = (action: i32, y: i32): void => {
  gfxPushInput(GFX_EVENT_TOUCH, 0, 0, 0, action, 50, y)
}

// A window draws when something asks it to. At rest and at an end nothing does.
const sleeps = (t: Suite): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  const app = new UiApp(ui)
  ui.viewport(200, 200, 1)
  const s = view(ui, ui.column().height(500), 200)
  app.draw()
  gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, 50, 50)
  gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, 50, 50)
  app.draw()
  app.draw()
  gfxTakeRedraw()
  turn(48)
  app.draw()
  t.ok('the wheel scrolls in the frame that reads it', s.y.peek() === 48 && s.body.y() === -48)
  t.ok('and that frame is the last', !gfxTakeRedraw())
  gfxPushInput(EVENT_KEY, KEY_TAB, 0, 0, ACTION_PRESS, 0, 0)
  gfxPushInput(EVENT_KEY, KEY_END, 0, 0, ACTION_PRESS, 0, 0)
  app.draw()
  app.draw()
  t.ok('so does a key', s.y.peek() === 300)
  gfxTakeRedraw()
  turn(48)
  app.draw()
  t.ok('a wheel at the end asks for nothing', !gfxTakeRedraw() && app.paint.damageCount === 0)
  s.y.set(0)
  app.draw()
  finger(ACTION_PRESS, 150)
  app.draw()
  finger(ACTION_MOVE, 90)
  app.draw()
  t.ok('a finger scrolls in the frame that reads it', s.y.peek() === 60 && s.body.y() === -60)
  finger(ACTION_MOVE, 150)
  app.draw()
  const until = clock() + 120
  while (clock() < until) {}
  finger(ACTION_RELEASE, 150)
  app.draw()
  gfxTakeRedraw()
  app.draw()
  t.ok('and leaves nothing to draw when it waited', !gfxTakeRedraw() && s.y.peek() === 0)
  // As a finger would, but slowly enough that the clock of the test runs it out soon.
  s.down.speed = 0.1
  s.last = clock()
  ui.routing.glide = s.glider
  gfxTakeRedraw()
  app.draw()
  t.ok('a glide asks for the next frame', gfxTakeRedraw())
  let frames: i32 = 0
  while (frames < 50000000 && s.down.speed !== 0) {
    app.draw()
    frames++
  }
  gfxTakeRedraw()
  app.draw()
  t.ok('and stops asking once it is at rest', !gfxTakeRedraw() && s.y.peek() > 0 && s.y.peek() < 33)
}

export const main = (): i32 => {
  const t = new Suite('ui_scroll_touch')
  drags(t)
  glides(t)
  nested(t)
  holdsOn(t)
  sleeps(t)
  return t.done()
}
