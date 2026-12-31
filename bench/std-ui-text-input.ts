// The text field (std/ui/text-input.ts) under an instruction count: a field of one
// line and one of many, which take the focus in turn. A round types a letter the way
// the host of a window sends it and makes the frame that answers it. One round in 8
// also pastes two lines, one in 16 selects a few words, cuts them and takes that
// back, one in 32 composes a character, and one in 128 empties the field. It prints
// a sum over the length of the text, the cursor and the boxes the frames laid out.
import { GFX_INPUT } from "nish/gfx/input"
import { GFX_WROTE_COMPOSED, GFX_WROTE_PASTED, GFX_WROTE_TYPED, gfxPushText } from "nish/gfx/text"
import { Rt, Text } from "nish/signals"
import { ACTION_PRESS, KEY_BACKSPACE, KEY_CHAR, KEY_LEFT, MOD_CTRL, MOD_SHIFT } from "nish/term"
import { Input } from "nish/ui/events"
import { makeUi, Ui, UiError } from "nish/ui/node"
import { TextInput, textInput } from "nish/ui/text-input"

const NONE: i32 = 0
const LETTER_X: i32 = 120
const LETTER_Z: i32 = 122

/** `text` in UTF-8, made once: the rounds measure the field, not this. */
const bytesOf = (text: string): u8[] => {
  const bytes = new Array<u8>(text.length)
  for (let i = 0; i < bytes.length && i < text.length; i++) {
    bytes[i] = toU8(text.charCodeAt(i))
  }
  return bytes
}

class Host {
  readonly ui: Ui
  readonly input: Input
  readonly letter: u8[] = bytesOf("e")
  readonly space: u8[] = bytesOf(" ")
  readonly pasted: u8[] = bytesOf("one line\nand another ")
  readonly composed: u8[] = bytesOf("に")
  refused: i32 = 0
  /** The pastes and compositions the field did not take. */
  lost: i32 = 0

  constructor(ui: Ui, input: Input) {
    this.ui = ui
    this.input = input
  }

  write(wrote: i32, bytes: readonly u8[]): void {
    if (!gfxPushText(wrote, NONE, NONE, bytes, toI32(bytes.length))) {
      this.refused += 1
    }
    // An app empties the ring of events each frame. This has no app, so it does that itself.
    GFX_INPUT[0] = GFX_INPUT[1]
    this.ui.routing.written?.fire() ?? false
  }

  /** A frame, and what an app does after it: the field says what it wants of the window. */
  frame(): void {
    this.ui.dirty.frame()
    this.ui.routing.listens?.fire() ?? false
  }

  key(key: i32, letter: i32, modifiers: i32): void {
    this.input.key(key, letter, modifiers, ACTION_PRESS)
  }
}

const round = (host: Host, field: TextInput, k: i32): i32 => {
  host.input.focus.focus(field.node)
  host.frame()
  host.write(GFX_WROTE_TYPED, k % 6 === 5 ? host.space : host.letter)
  if ((k & 7) === 0) {
    const before = field.value.edits
    host.write(GFX_WROTE_PASTED, host.pasted)
    host.lost += field.value.edits === before ? 1 : 0
  }
  if ((k & 15) === 0) {
    for (let i: i32 = 0; i < 3; i++) {
      host.key(KEY_LEFT, 0, MOD_CTRL + MOD_SHIFT)
    }
    host.key(KEY_CHAR, LETTER_X, MOD_CTRL)
    host.key(KEY_CHAR, LETTER_Z, MOD_CTRL)
  }
  if ((k & 31) === 0) {
    host.write(GFX_WROTE_COMPOSED, host.composed)
    host.frame()
    host.lost += field.composing.length > 0 ? 0 : 1
    host.write(GFX_WROTE_TYPED, host.composed)
  }
  if ((k & 127) >= 126) {
    field.select(0, 1000000)
    host.key(KEY_BACKSPACE, 0, 0)
  }
  host.frame()
  const boxes = toI32(host.ui.dirty.laidOut.length)
  return field.value.ref.peek().length + field.cursor.peek() * 8 + boxes
}

export const main = (): i32 => {
  const n: i32 = 4000 // bench:n
  const rt = new Rt()
  const ui = makeUi(rt)
  const host = new Host(ui, new Input(ui))
  ui.viewport(400, 300, 1.0)
  const name = textInput(ui, new Text(rt, ""))
  const notes = textInput(ui, new Text(rt, "")).multiline()
  name.node.width(200)
  notes.node.width(200).height(120)
  const page = ui.column().child(name.node).child(notes.node)
  ui.dirty.frame()
  let sum: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    sum = (sum * 3 + round(host, (k & 1) === 0 ? name : notes, k)) & 16777215
  }
  if (page.error !== UiError.None || host.refused + host.lost > 0) {
    panic("std-ui-text-input: a setter or a text was refused, or a text was lost")
  }
  if (!rt.close()) {
    panic("std-ui-text-input: the runtime did not close")
  }
  console.log(`${sum} ${name.value.ref.peek().length} ${notes.value.ref.peek().length}`)
  return 0
}
