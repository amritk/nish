// nish/ui/app: which changes ask the frame loop for a frame, and what one frame does.
import { gfxTakeRedraw } from 'nish/gfx/clock'
import { Rt, signal, Signal } from 'nish/signals'
import { Suite } from 'nish/testing'
import { UiApp } from 'nish/ui/app'
import { makeUi, Ui } from 'nish/ui/node'

const SUITE = new Array<Suite | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

// The painter is a function, so what it reads is in roots.
const APPS = new Array<UiApp | null>(1)
const GAPS = new Array<Signal<i32> | null>(1)
// Frames painted, and the nodes the last one laid out and painted.
const SEEN = new Int32Array(3)

const look = (ui: Ui): void => {
  const n = SEEN[0]
  if (n >= 0 && n < 1000) {
    SEEN[0] = n + 1
  }
  SEEN[1] = toI32(ui.dirty.laidOut.length)
  SEEN[2] = toI32(ui.dirty.painted.length)
}

const change = (_ui: Ui): void => {
  const gap = GAPS[0]
  if (gap !== null) {
    gap.set(99)
  }
}

const again = (_ui: Ui): void => {
  const app = APPS[0]
  if (app !== null) {
    expect('a painter cannot draw the frame it is in', !app.draw())
  }
}

const asks = (rt: Rt): void => {
  const ui = makeUi(rt)
  const gap = signal(rt, toI32(8))
  const row = ui.row().bindGap(gap.ref)
  expect('a tree on no loop asks for nothing', !gfxTakeRedraw())
  const app = new UiApp(ui)
  expect('what was marked before the app was made gets its frame', gfxTakeRedraw())
  expect('a frame is drawn with no painter', app.draw())
  expect('and asks for no other', !gfxTakeRedraw())

  gap.set(8)
  expect('writing the same value asks for nothing', !gfxTakeRedraw())
  gap.set(12)
  expect('a change asks for a frame', gfxTakeRedraw())
  gap.set(16)
  row.opacity(0.5)
  expect('a second change before it does not ask again', !gfxTakeRedraw())
  app.draw()
  gap.set(20)
  expect('one after it does', gfxTakeRedraw())
  app.draw()

  const late = new UiApp(ui)
  expect('an app made for a tree with nothing marked asks for nothing', !gfxTakeRedraw())
  expect('and draws it', late.draw())
}

const paints = (rt: Rt): void => {
  const ui = makeUi(rt)
  const app = new UiApp(ui)
  const box = ui.row().width(10).height(10)
  ui.column().child(box).child(ui.row().width(5).height(5))
  app.painter = look
  app.draw()
  expect('the painter is called once a frame', SEEN[0] === 1)
  expect('after the first layout, of every node', SEEN[1] === 3 && SEEN[2] === 0)
  box.opacity(0.5)
  app.draw()
  expect('then with the one node that changed', SEEN[0] === 2 && SEEN[1] === 0 && SEEN[2] === 1)
  app.draw()
  expect('and with none when none did', SEEN[0] === 3 && SEEN[1] === 0 && SEEN[2] === 0)
}

const whileDrawing = (rt: Rt): void => {
  const ui = makeUi(rt)
  const app = new UiApp(ui)
  const gap = signal(rt, toI32(1))
  const row = ui.row().bindGap(gap.ref)
  app.draw()
  gfxTakeRedraw()
  GAPS[0] = gap
  app.painter = change
  app.draw()
  expect('a change made while a frame is drawn gets a frame', gfxTakeRedraw() && row.gapPx === 99)
  app.draw()
  expect('which settles', !gfxTakeRedraw() && !ui.dirty.waiting)

  APPS[0] = app
  app.painter = again
  expect('the frame around it is drawn', app.draw())
  app.painter = look
  expect('and so is the next', app.draw())
}

export const main = (): i32 => {
  const t = new Suite('ui_app_frame')
  SUITE[0] = t
  asks(new Rt())
  paints(new Rt())
  whileDrawing(new Rt())
  return t.done()
}
