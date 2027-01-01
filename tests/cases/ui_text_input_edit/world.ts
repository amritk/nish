// A window with text fields and the host that types into them, for the `ui_text_input_*`
// programs. It writes the records that the shim and the page part write.
import { GFX_INPUT } from 'nish/gfx/input'
import {
  GFX_TEXT,
  GFX_TEXT_ANCHOR,
  GFX_TEXT_BOX,
  GFX_TEXT_CLIP,
  GFX_TEXT_COPIED,
  GFX_TEXT_CURSOR,
  GFX_TEXT_LENGTH,
  GFX_WROTE_COMPOSED,
  GFX_WROTE_COMPOSING,
  GFX_WROTE_EDITED,
  GFX_WROTE_PASTED,
  GFX_WROTE_SELECTED,
  GFX_WROTE_TYPED,
  gfxPushText,
} from 'nish/gfx/text'
import { Text } from 'nish/signals'
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  KEY_CHAR,
  MOD_CTRL,
  MOUSE_LEFT,
  MOUSE_NONE,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { Input } from 'nish/ui/events'
import { Ui, UiNode } from 'nish/ui/node'
import { TextInput, textInput } from 'nish/ui/text-input'

/** The bytes of a text, as the host has them. */
export const bytesOf = (text: string): u8[] => {
  const bytes: u8[] = []
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    bytes.push(toU8(text.charCodeAt(i)))
  }
  return bytes
}

const cut = (text: string, from: i32, to: i32): string => {
  return String.fromBytes(bytesOf(text), from, to)
}

/** The text with `|` at the cursor and `^` at the other end of the selection. */
export const spellText = (text: string, anchor: i32, cursor: i32): string => {
  const end = toI32(text.length)
  if (anchor < cursor) {
    return `${cut(text, 0, anchor)}^${cut(text, anchor, cursor)}|${cut(text, cursor, end)}`
  }
  if (anchor > cursor) {
    return `${cut(text, 0, cursor)}|${cut(text, cursor, anchor)}^${cut(text, anchor, end)}`
  }
  return `${cut(text, 0, cursor)}|${cut(text, cursor, end)}`
}

export class World {
  readonly t: Suite
  readonly ui: Ui
  readonly input: Input
  readonly root: UiNode

  constructor(t: Suite, ui: Ui) {
    this.t = t
    this.ui = ui
    this.input = new Input(ui)
    this.root = this.ui.column().width(400).height(300)
  }

  /** One frame: what `UiApp.draw` does beside the painting. */
  draw(): void {
    this.ui.dirty.frame()
    this.ui.routing.listens?.fire() ?? false
  }

  /** A field at a place of the window, `width` wide. */
  field(text: string, y: i32, width: i32): TextInput {
    const field = textInput(this.ui, new Text(this.ui.rt, text))
    this.root.child(field.node.absolute().left(0).top(y).width(width))
    return field
  }

  focus(field: TextInput): void {
    this.draw()
    this.input.focus.focus(field.node)
    this.draw()
  }

  /** Checks the text, the cursor and the selection of a field. */
  is(name: string, field: TextInput, want: string): void {
    const text = field.value.get().toStr()
    this.t.eqStr(name, spellText(text, field.anchor.peek(), field.cursor.peek()), want)
  }

  /** Checks what the host's box has, and where the cursor is in it. */
  box(name: string, want: string): void {
    const bytes: u8[] = []
    for (let i: i32 = 0; i < GFX_TEXT[GFX_TEXT_LENGTH]; i++) {
      bytes.push(GFX_TEXT_BOX[i])
    }
    this.t.eqStr(name, spellText(String.fromBytes(bytes, 0, toI32(bytes.length)), GFX_TEXT[GFX_TEXT_ANCHOR], GFX_TEXT[GFX_TEXT_CURSOR]), want)
  }

  /** What was put on the clipboard last. */
  copied(): string {
    const bytes: u8[] = []
    for (let i: i32 = 0; i < GFX_TEXT[GFX_TEXT_COPIED]; i++) {
      bytes.push(GFX_TEXT_CLIP[i])
    }
    return String.fromBytes(bytes, 0, toI32(bytes.length))
  }

  key(key: i32, modifiers: i32): void {
    this.input.key(key, 0, modifiers, ACTION_PRESS)
    this.draw()
  }

  /** Ctrl with a letter. */
  ctrl(letter: string): void {
    this.chord(letter, MOD_CTRL)
  }

  chord(letter: string, modifiers: i32): void {
    this.input.key(KEY_CHAR, toI32(letter.charCodeAt(0)), modifiers, ACTION_PRESS)
    this.draw()
  }

  mouse(action: i32, x: i32, y: i32, modifiers: i32): void {
    this.input.pointer(toF64(x), toF64(y), action === ACTION_MOVE ? MOUSE_NONE : MOUSE_LEFT, modifiers, action)
    this.draw()
  }

  click(x: i32, y: i32): void {
    this.mouse(ACTION_PRESS, x, y, 0)
    this.mouse(ACTION_RELEASE, x, y, 0)
  }

  private write(wrote: i32, from: i32, to: i32, text: string): void {
    const bytes = bytesOf(text)
    this.bytes(wrote, from, to, bytes)
  }

  bytes(wrote: i32, from: i32, to: i32, bytes: u8[]): void {
    gfxPushText(wrote, from, to, bytes, toI32(bytes.length))
    // No loop reads the events here, and a full queue drops what comes next.
    GFX_INPUT[0] = GFX_INPUT[1]
    this.ui.routing.written?.fire() ?? false
    this.draw()
  }

  type(text: string): void {
    this.write(GFX_WROTE_TYPED, 0, 0, text)
  }

  paste(text: string): void {
    this.write(GFX_WROTE_PASTED, 0, 0, text)
  }

  /** What an input method shows in a window, with the cursor after `at` bytes. */
  compose(text: string, at: i32): void {
    this.write(GFX_WROTE_COMPOSED, at, at, text)
  }

  /** The page's box changed between two bytes. */
  edit(from: i32, to: i32, text: string): void {
    this.write(GFX_WROTE_EDITED, from, to, text)
  }

  select(anchor: i32, cursor: i32): void {
    this.write(GFX_WROTE_SELECTED, anchor, cursor, '')
  }

  /** The page's box starts or ends a composition. */
  composing(isOn: boolean): void {
    this.write(GFX_WROTE_COMPOSING, isOn ? 1 : 0, 0, '')
  }
}
