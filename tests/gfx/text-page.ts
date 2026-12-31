// The program tests/gfx/text-page.mjs types into (WP92 S13): three fields of
// nish/ui/text-input one under the other, each 200 by 60, for the page's half
// of the text box. It draws nothing. The page reads each field's text, cursor
// and anchor through the exports, and can write a text as a program would.
import { App, runApp } from "nish/gfx"
import { GFX_RUN_WAIT_EVENTS, requestRedraw } from "nish/gfx/clock"
import { Rt, Text } from "nish/signals"
import { UiApp } from "nish/ui/app"
import { makeUi, Ui } from "nish/ui/node"
import { TextInput, textInput } from "nish/ui/text-input"

const WIDE: i32 = 200
const HIGH: i32 = 60
const FIELDS: i32 = 3

const APPS = new Array<UiApp | null>(1)
const TEXTS = new Array<Text | null>(FIELDS)
const INPUTS = new Array<TextInput | null>(FIELDS)

const makeField = (rt: Rt, ui: Ui, i: i32): TextInput => {
  const text = new Text(rt, "")
  const field = textInput(ui, text)
  field.node.width(WIDE).height(HIGH)
  TEXTS[i] = text
  INPUTS[i] = field
  return field
}

const makeFields = (): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  const page = ui.column()
  page.child(makeField(rt, ui, 0).multiline().node)
  page.child(makeField(rt, ui, 1).node)
  page.child(makeField(rt, ui, 2).password().node)
  APPS[0] = new UiApp(ui)
}

/**
 * Draws the frame: the export nish/page/gfx calls by name.
 *
 * @param _alpha how far the frame lies past the last step, which the fields ignore
 */
export const draw = (_alpha: f64): void => {
  const app = APPS[0]
  if (app !== null) {
    app.draw()
  }
}

/**
 * A field's text.
 *
 * @param i the field, 0 to 2 from the top
 * @returns its bytes
 */
export const valueOf = (i: i32): string => {
  const text: Text | null = i >= 0 && i < FIELDS ? TEXTS[i] : null
  return text === null ? "" : text.ref.peek().toStr()
}

/**
 * Where a field's cursor is.
 *
 * @param i the field
 * @returns the cursor's byte
 */
export const cursorOf = (i: i32): i32 => {
  const field: TextInput | null = i >= 0 && i < FIELDS ? INPUTS[i] : null
  return field === null ? 0 : field.cursor.peek()
}

/**
 * Where a field's selection starts.
 *
 * @param i the field
 * @returns the anchor's byte
 */
export const anchorOf = (i: i32): i32 => {
  const field: TextInput | null = i >= 0 && i < FIELDS ? INPUTS[i] : null
  return field === null ? 0 : field.anchor.peek()
}

/**
 * Writes a field's text as a program does.
 *
 * @param i the field
 * @param value its new text
 */
export const writeTo = (i: i32, value: string): void => {
  const text: Text | null = i >= 0 && i < FIELDS ? TEXTS[i] : null
  if (text !== null) {
    text.set(value)
    requestRedraw()
  }
}

/**
 * Gives a field the focus as a program does, with no press on it.
 *
 * @param i which of the fields, from 0
 */
export const focusOn = (i: i32): void => {
  const app = APPS[0]
  const field: TextInput | null = i >= 0 && i < FIELDS ? INPUTS[i] : null
  if (app !== null && field !== null) {
    app.input.focus.focus(field.node)
    requestRedraw()
  }
}

/**
 * Starts the fields: what nish/page/gfx calls.
 *
 * @returns what `runApp` answers
 */
export const start = (): i32 => {
  makeFields()
  const app = new App(draw)
  app.title = "nish-text"
  app.width = WIDE
  app.height = HIGH * FIELDS
  app.mode = GFX_RUN_WAIT_EVENTS
  return runApp(app)
}
