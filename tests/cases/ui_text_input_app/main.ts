// nish/ui/app with a text field: what is typed reaches it in the order of the keys, and the host
// is told where it is in the window's own pixels.
import { gfxTakeRedraw } from 'nish/gfx/clock'
import { gfxPushInput } from 'nish/gfx/input'
import {
  GFX_TEXT,
  GFX_TEXT_HEIGHT,
  GFX_TEXT_ON,
  GFX_TEXT_WIDTH,
  GFX_TEXT_X,
  GFX_TEXT_Y,
  GFX_WROTE_TYPED,
  gfxPushText,
} from 'nish/gfx/text'
import { Rt, Text } from 'nish/signals'
import {
  ACTION_PRESS,
  ACTION_RELEASE,
  EVENT_KEY,
  EVENT_MOUSE,
  EVENT_RESIZE,
  KEY_BACKSPACE,
  KEY_CHAR,
  KEY_LEFT,
  MOUSE_LEFT,
  TermEvent,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { UiApp } from 'nish/ui/app'
import { makeUi } from 'nish/ui/node'
import { textInput } from 'nish/ui/text-input'

class Heard {
  told: string[] = []
}

const LOGS = new Array<Heard | null>(1)

const tell = (e: TermEvent): void => {
  const log = LOGS[0]
  if (log !== null) {
    log.told.push(`${e.type}:${e.key}`)
  }
}

const press = (key: i32): void => {
  gfxPushInput(EVENT_KEY, key, 0, 0, ACTION_PRESS, 0, 0)
}

const write = (text: string): void => {
  const bytes: u8[] = []
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    bytes.push(toU8(text.charCodeAt(i)))
  }
  gfxPushText(GFX_WROTE_TYPED, 0, 0, bytes, toI32(bytes.length))
}

const area = (): string =>
  `${GFX_TEXT[GFX_TEXT_X]} ${GFX_TEXT[GFX_TEXT_Y]} ${GFX_TEXT[GFX_TEXT_WIDTH]}x${GFX_TEXT[GFX_TEXT_HEIGHT]}`

export const main = (): i32 => {
  const t = new Suite('ui_text_input_app')
  const rt = new Rt()
  const ui = makeUi(rt)
  const app = new UiApp(ui)
  const log = new Heard()
  LOGS[0] = log
  app.onEvent = tell
  const value = new Text(rt, '')
  const field = textInput(ui, value)
  ui.column().width(400).height(300).child(field.node.absolute().left(20).top(40).width(200))
  app.draw()
  t.eqI32('a page with no field in use asks the host for no text', GFX_TEXT[GFX_TEXT_ON], 0)

  gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_PRESS, 30, 45)
  gfxPushInput(EVENT_MOUSE, MOUSE_LEFT, 0, 0, ACTION_RELEASE, 30, 45)
  app.draw()
  t.ok('a click in the field asks for it in the same frame', GFX_TEXT[GFX_TEXT_ON] !== 0)
  const before = area()

  log.told = []
  gfxTakeRedraw()
  // As fast hands do, all of it between two frames.
  press(KEY_CHAR)
  write('a')
  press(KEY_CHAR)
  write('b')
  press(KEY_LEFT)
  press(KEY_CHAR)
  write('c')
  press(KEY_BACKSPACE)
  press(KEY_CHAR)
  write('d')
  app.draw()
  t.eqStr('text and keys of one frame come in the order they were made', value.get().toStr(), 'adb')
  t.eqI32('with the cursor where the last of them left it', field.cursor.peek(), 2)
  t.eqStr(
    'and onEvent has the keys, and nothing of the text',
    log.told.join(' '),
    [KEY_CHAR, KEY_CHAR, KEY_LEFT, KEY_CHAR, KEY_BACKSPACE, KEY_CHAR].map((key: i32): string => `${EVENT_KEY}:${key}`).join(' '),
  )
  t.ok('one frame is enough for them', !gfxTakeRedraw() && !ui.dirty.waiting)
  t.ok('the host knows where the cursor went', area() !== before)

  // A picture of 200 by 150 that the runner stretches over a window of twice that.
  t.eqStr('its place is in pixels of the window', area(), '51 45 1x16')
  ui.viewport(200, 150, 1)
  gfxPushInput(EVENT_RESIZE, 0, 0, 0, 0, 400, 300)
  app.draw()
  t.eqStr('also of one that the picture is stretched over', area(), '102 90 2x32')

  app.input.focus.blur()
  app.draw()
  t.eqI32('a field that is left asks for no more', GFX_TEXT[GFX_TEXT_ON], 0)
  write('z')
  app.draw()
  t.eqStr('and takes none', value.get().toStr(), 'adb')
  return t.done()
}
