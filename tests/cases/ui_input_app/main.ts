// nish/ui/app: the events of a window reach the nodes, once each, in the frame that reads them.
import { gfxTakeRedraw } from 'nish/gfx/clock'
import { GFX_EVENT_WHEEL, GFX_WHEEL_FIXED, gfxPushInput, gfxReadInput } from 'nish/gfx/input'
import { Rt, signal, Signal, Store } from 'nish/signals'
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_FOCUS,
  EVENT_KEY,
  EVENT_MOUSE,
  EVENT_RESIZE,
  KEY_ENTER,
  KEY_TAB,
  MOUSE_LEFT,
  MOUSE_RIGHT,
  TermEvent,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { UiApp } from 'nish/ui/app'
import { RING_GAP, RING_WIDTH } from 'nish/ui/focus'
import { makeUi, Ui, UiNode } from 'nish/ui/node'

class Tally {
  ui: Ui
  gap: Signal<i32>
  clicks: f64 = 0
  ups: f64 = 0
  wheelX: f64 = 0
  wheelY: f64 = 0
  turns: f64 = 0
  told: string[] = []
  drawn: UiNode[] = []

  constructor(ui: Ui, gap: Signal<i32>) {
    this.ui = ui
    this.gap = gap
  }
}

const STORE = new Array<Store<Tally> | null>(1)
const TALLY = new Array<Tally | null>(1)

const update = (_rt: Rt, n: i32): boolean => STORE[0]?.update(n) ?? false

// A click moves the node it is on, so the ring has to follow it.
const click = (t: Tally): void => {
  t.clicks += 1
  t.gap.set(40)
}

const up = (t: Tally): void => {
  t.ups += 1
}

const wheel = (t: Tally): void => {
  t.wheelX += t.ui.event.wheelX
  t.wheelY += t.ui.event.wheelY
  t.turns += 1
}

const tell = (e: TermEvent): void => {
  const t = TALLY[0]
  if (t !== null && e.type === EVENT_MOUSE) {
    t.told.push(`${e.action === ACTION_PRESS ? 'down' : 'up'} ${t.clicks}`)
  }
}

const mouse = (action: i32, x: i32, y: i32): void => {
  gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, action, x, y)
}

const key = (k: i32): void => {
  gfxPushInput(EVENT_KEY, k, 0, 0, ACTION_PRESS, 0, 0)
}

const rings = (app: UiApp, n: UiNode): boolean => {
  const ring = app.input.focus.ring
  const out = toF64(RING_GAP + RING_WIDTH)
  return ring !== null && ring.x() === n.x() - out && ring.y() === n.y() - out && ring.w() === n.w() + out * 2
}

const drawn = (ui: Ui): void => {
  const t = TALLY[0]
  if (t === null) {
    return
  }
  for (const n of ui.dirty.laidOut) {
    t.drawn.push(n)
  }
  for (const n of ui.dirty.painted) {
    t.drawn.push(n)
  }
}

const hurt = (app: UiApp): i32 => {
  const { paint } = app
  let area: i32 = 0
  for (let i: i32 = 0; i < paint.damageCount; i++) {
    area += (paint.damageRight(i) - paint.damageLeft(i)) * (paint.damageBottom(i) - paint.damageTop(i))
  }
  return area
}

// The ring that follows a node takes a second pass, which what draws the tree must not see.
const followed = (t: Suite, app: UiApp, tally: Tally, node: UiNode): void => {
  app.input.focus.focus(node)
  app.draw()
  tally.gap.set(60)
  app.draw()
  t.ok('the ring follows the focused node', rings(app, node))
  const area = hurt(app)
  t.ok('and only what moved is drawn again', area > 0 && area < 40000)
  app.painter = drawn
  tally.gap.set(70)
  app.draw()
  const { ring } = app.input.focus
  let hasNode = false
  let hasRing = false
  for (const n of tally.drawn) {
    hasNode = hasNode || n === node
    hasRing = hasRing || (ring !== null && n === ring)
  }
  t.ok('a painter is told of the node and of the ring', hasNode && hasRing)
}

// Whether an app with no onEvent reads its input when all it has is one handler.
const reads = (isClick: boolean): boolean => {
  const rt = new Rt()
  const store = new Store<Tally>(rt, rt.addStore(update))
  STORE[0] = store
  const ui = makeUi(rt)
  const app = new UiApp(ui)
  ui.viewport(200, 200, 1)
  const tally = new Tally(ui, signal(rt, toI32(0)))
  const node = ui.row().width(200).height(200)
  if (isClick) {
    node.onClick(store.handler(tally, click))
  } else {
    node.onPointerUp(store.handler(tally, up))
  }
  app.draw()
  mouse(ACTION_PRESS, 50, 10)
  mouse(ACTION_RELEASE, 50, 10)
  app.draw()
  return tally.clicks + tally.ups === 1
}

// A viewport smaller than its window: the picture is stretched, each side by its own amount.
const stretched = (t: Suite): void => {
  const rt = new Rt()
  const store = new Store<Tally>(rt, rt.addStore(update))
  STORE[0] = store
  const ui = makeUi(rt)
  const app = new UiApp(ui)
  ui.viewport(200, 100, 2)
  const tally = new Tally(ui, signal(rt, toI32(0)))
  const far = ui.row().absolute().left(180).top(80).width(20).height(20)
  far.onPointerUp(store.handler(tally, up)).onWheel(store.handler(tally, wheel))
  ui.row().width(200).height(100).child(far)
  app.draw()
  // 400 by 200 device pixels over 1600 by 400: 4 to one across, 2 to one down.
  gfxPushInput(EVENT_RESIZE, 0, 0, 0, 0, 1600, 400)
  mouse(ACTION_PRESS, 1440, 320)
  mouse(ACTION_RELEASE, 1440, 320)
  app.draw()
  t.ok('the first pixel of a node on a stretched picture is its own', tally.ups === 1)
  t.eqStr('and a handler reads the pixels of the layout', `${ui.event.x},${ui.event.y}`, '180,80')
  mouse(ACTION_PRESS, 1439, 320)
  mouse(ACTION_RELEASE, 1439, 320)
  mouse(ACTION_PRESS, 360, 160)
  mouse(ACTION_RELEASE, 360, 160)
  app.draw()
  t.ok('the pixel before it is not', tally.ups === 1)
  mouse(ACTION_PRESS, 1599, 399)
  mouse(ACTION_RELEASE, 1599, 399)
  gfxPushInput(GFX_EVENT_WHEEL, 0, 0, 0, 0, 80 * GFX_WHEEL_FIXED, 80 * GFX_WHEEL_FIXED)
  app.draw()
  t.ok('the last pixel of the window is the last of the picture', tally.ups === 2)
  t.eqStr('the wheel turns as far as the picture moves', `${tally.wheelX},${tally.wheelY}`, '10,20')
  app.painter = drawn
  mouse(ACTION_PRESS, 370, 170)
  mouse(ACTION_RELEASE, 370, 170)
  app.draw()
  t.ok('a painter draws on the window, where nothing is stretched', tally.ups === 3)
  gfxPushInput(EVENT_RESIZE, 0, 0, 0, 0, 400, 400)
}

export const main = (): i32 => {
  const t = new Suite('ui_input_app')
  const rt = new Rt()
  const store = new Store<Tally>(rt, rt.addStore(update))
  STORE[0] = store
  const ui = makeUi(rt)
  const app = new UiApp(ui)
  ui.viewport(200, 200, 2)
  const gap = signal(rt, toI32(10))
  const tally = new Tally(ui, gap)
  TALLY[0] = tally
  const first = ui.row().width(20).height(20)
  const node = ui.row().width(20).height(20)
  ui.row().bindGap(gap.ref).child(first).child(node)
  app.draw()

  app.onEvent = tell
  mouse(ACTION_PRESS, 50, 10)
  app.draw()
  t.ok('an onEvent alone brings nothing to the nodes', tally.told.length === 1 && ui.event.x === 0)
  app.onEvent = null
  tally.told = []
  key(KEY_TAB)
  app.draw()
  t.ok('a tree with no input leaves the events for the program', gfxReadInput().step.events.length === 1)
  node.pointerEvents(false).pointerEvents(true)
  key(KEY_TAB)
  app.draw()
  t.ok('and so does one that only lets the pointer through', gfxReadInput().step.events.length === 1)

  node.onClick(store.handler(tally, click)).onWheel(store.handler(tally, wheel))
  gfxPushInput(EVENT_RESIZE, 0, 0, 0, 0, 400, 400)
  // The node is at 30, so at 60 on a screen of two pixels a unit.
  mouse(ACTION_PRESS, 70, 10)
  mouse(ACTION_RELEASE, 70, 10)
  gfxPushInput(GFX_EVENT_WHEEL, 0, 0, 0, 0, 0, 48 * GFX_WHEEL_FIXED)
  gfxTakeRedraw()
  app.draw()
  t.ok('a node with a handler has the click with no onEvent, once', tally.clicks === 1)
  t.ok('the wheel turns over it, in the units of the tree', tally.wheelY === 24)
  t.ok('what the click changed is laid out in the same frame', node.x() === 60)
  t.ok('the ring is where that frame put the node', rings(app, node))
  t.ok('and nothing waits for another frame', !ui.dirty.waiting && !gfxTakeRedraw())
  t.ok('nothing is left to read', gfxReadInput().step.events.length === 0)

  key(KEY_ENTER)
  app.draw()
  t.ok('a key reaches the node with the focus', tally.clicks === 2)
  t.ok('and turns no wheel', tally.turns === 1)

  app.onEvent = tell
  mouse(ACTION_PRESS, 130, 10)
  mouse(ACTION_RELEASE, 130, 10)
  app.draw()
  t.ok('a click with an onEvent as well fires once', tally.clicks === 3)
  t.eqStr('onEvent has each event before the nodes do', tally.told.join(), 'down 2,up 2')

  // A window that loses the focus lets go of what is held first, all in one batch.
  mouse(ACTION_PRESS, 130, 10)
  app.draw()
  gfxPushInput(EVENT_KEY, KEY_ENTER, 0, 0, ACTION_RELEASE, 0, 0)
  mouse(ACTION_RELEASE, 130, 10)
  gfxPushInput(EVENT_FOCUS, 0, 0, 0, 0, 0, 0)
  app.draw()
  t.ok('a window that loses the focus with a button down clicks nothing', tally.clicks === 3)
  t.ok('and holds nothing', !node.states().pressed.peek() && !node.states().hovered.peek())
  node.onPointerUp(store.handler(tally, up))
  gfxPushInput(EVENT_MOUSE, MOUSE_RIGHT, 0, 0, ACTION_PRESS, 130, 10)
  app.draw()
  gfxPushInput(EVENT_MOUSE, MOUSE_RIGHT, 0, 0, ACTION_RELEASE, 130, 10)
  gfxPushInput(EVENT_FOCUS, 0, 0, 0, 0, 0, 0)
  app.draw()
  t.ok('nor does another button come up', tally.ups === 0)
  mouse(ACTION_PRESS, 130, 10)
  mouse(ACTION_RELEASE, 130, 10)
  gfxPushInput(EVENT_FOCUS, 1, 0, 0, 0, 0, 0)
  app.draw()
  t.ok('one that gains it takes no click away', tally.clicks === 4 && tally.ups === 1)
  mouse(ACTION_PRESS, 130, 10)
  mouse(ACTION_RELEASE, 130, 10)
  key(KEY_TAB)
  gfxPushInput(EVENT_FOCUS, 0, 0, 0, 0, 0, 0)
  app.draw()
  t.ok('nor does one that loses it after another event', tally.clicks === 5)
  mouse(ACTION_PRESS, 130, 10)
  app.draw()
  gfxPushInput(EVENT_RESIZE, 0, 0, 0, 0, 400, 400)
  app.draw()
  mouse(ACTION_RELEASE, 130, 10)
  app.draw()
  t.ok('a window that changes its size keeps the press', tally.clicks === 6)
  gfxPushInput(GFX_EVENT_WHEEL, 0, 0, 0, 0, 48 * GFX_WHEEL_FIXED, 0)
  app.draw()
  t.ok('a wheel that only turns sideways is one too', tally.turns === 2 && tally.wheelX === 24)
  followed(t, app, tally, node)
  t.ok('a click handler alone makes an app read its input', reads(true))
  t.ok('and so does any other handler', reads(false))
  stretched(t)
  return t.done()
}
