// nish/ui/app: what onEvent is given, and that what it changes is in the same frame.
import { gfxTakeRedraw } from 'nish/gfx/clock'
import { GFX_WINDOW_EVENT_WORDS, gfxPushInput, gfxPushWindowEvent, gfxReadInput } from 'nish/gfx/input'
import { Rt, signal, Signal } from 'nish/signals'
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_FOCUS,
  EVENT_KEY,
  EVENT_MOUSE,
  EVENT_RESIZE,
  KEY_SPACE,
  MOUSE_LEFT,
  MOUSE_NONE,
  TermEvent,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { UiApp } from 'nish/ui/app'
import { makeUi } from 'nish/ui/node'

const APPS = new Array<UiApp | null>(1)
const GAPS = new Array<Signal<i32> | null>(1)
// The window events of SDL's Space key.
const SDL_KEY_DOWN: i32 = 2
const SDL_KEY_UP: i32 = 3
const SDL_SPACE: i32 = 32

// What onEvent was given.
class Log {
  told: string[] = []
}

const LOGS = new Array<Log | null>(1)

const tell = (s: string): void => {
  const log = LOGS[0]
  if (log !== null) {
    log.told.push(s)
  }
}

const press = (e: TermEvent): void => {
  const gap = GAPS[0]
  if (e.type === EVENT_KEY) {
    tell(`key ${e.key}${e.action === ACTION_RELEASE ? ' up' : ''}`)
  } else if (e.type === EVENT_MOUSE) {
    const app = APPS[0]
    const size = app === null ? '' : `${app.width}x${app.height}`
    tell(`mouse ${e.action === ACTION_PRESS ? 'down' : 'up'} ${e.x} ${e.y} of ${size}`)
    if (gap !== null) {
      gap.set(e.x)
    }
  } else if (e.type === EVENT_FOCUS) {
    tell('focus')
  }
}

const nested = (_e: TermEvent): void => {
  const app = APPS[0]
  if (app !== null) {
    tell(app.draw() ? 'drew' : 'refused')
  }
}

const spaceKey = (kind: i32): void => {
  const event: i32[] = []
  for (let i: i32 = 0; i < GFX_WINDOW_EVENT_WORDS; i++) {
    event.push(i === 0 ? kind : i === 1 ? SDL_SPACE : 0)
  }
  gfxPushWindowEvent(event)
}

const fillRing = (): void => {
  while (gfxPushInput(EVENT_MOUSE, MOUSE_NONE, 0, 0, ACTION_MOVE, 5, 5)) {}
}

const drawOften = (app: UiApp): void => {
  for (let i: i32 = 0; i < 1000; i++) {
    app.draw()
  }
}

export const main = (): i32 => {
  const t = new Suite('ui_app_events')
  const rt = new Rt()
  const ui = makeUi(rt)
  const app = new UiApp(ui)
  const gap = signal(rt, toI32(1))
  const row = ui.row().bindGap(gap.ref)
  GAPS[0] = gap
  APPS[0] = app
  const log = new Log()
  LOGS[0] = log
  app.draw()
  gfxTakeRedraw()

  gfxPushInput(EVENT_KEY, KEY_SPACE, 0, 0, ACTION_PRESS, 0, 0)
  app.draw()
  t.eqI32('with no onEvent the events are left for the program', toI32(gfxReadInput().step.events.length), 1)

  app.onEvent = press
  gfxPushInput(EVENT_KEY, KEY_SPACE, 0, 0, ACTION_PRESS, 0, 0)
  gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, 30, 4)
  gfxPushInput(EVENT_RESIZE, 0, 0, 0, 0, 640, 480)
  gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, 40, 4)
  gfxPushInput(EVENT_FOCUS, 1, 0, 0, 0, 0, 0)
  app.draw()
  t.eqStr(
    'each event once, oldest first, with the size they count in',
    log.told.join(', '),
    `key ${KEY_SPACE}, mouse down 30 4 of 640x480, mouse up 40 4 of 640x480, focus`,
  )
  t.ok('what they change is laid out in the same frame', row.gapPx === 40 && toI32(ui.dirty.laidOut.length) === 1)
  t.ok('so they ask for no other', !gfxTakeRedraw() && !ui.dirty.waiting)
  app.draw()
  t.eqI32('and none is given twice', toI32(log.told.length), 4)
  t.ok('the size stays from one frame to the next', app.width === 640 && app.height === 480)
  const before = Arena.mark()
  drawOften(app)
  t.ok('a frame with no events keeps no memory', Arena.mark() === before)
  gap.set(5)
  t.ok('a change after the frame asks again', gfxTakeRedraw())

  // A waiting app gets no more frames by itself, so a release the full ring refused needs one asked for.
  spaceKey(SDL_KEY_DOWN)
  app.draw()
  fillRing()
  spaceKey(SDL_KEY_UP)
  gfxTakeRedraw()
  log.told = []
  app.draw()
  t.ok('a release the full ring refused is not in this frame', log.told.join().indexOf('key') < 0)
  t.ok('it asks for the frame that has it', gfxTakeRedraw())
  log.told = []
  app.draw()
  t.eqStr('which is given it', log.told.join(', '), `key ${KEY_SPACE} up`)
  t.ok('and asks for no other', !gfxTakeRedraw())

  app.onEvent = nested
  log.told = []
  gfxPushInput(EVENT_FOCUS, 1, 0, 0, 0, 0, 0)
  app.draw()
  t.eqStr('an event cannot draw the frame it is in', log.told.join(), 'refused')
  return t.done()
}
