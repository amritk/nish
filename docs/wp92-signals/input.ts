// `textInput(value: Text)`: the app owns the text, the input owns the cursor,
// the selection and the scroll. A keystroke edits the buffer in place, and a
// write by the app moves the cursor back inside the text.
// `input.ts <keys>` types and deletes that many.

import { expect } from './lib/expect'
import { Rt } from './lib/graph'
import { Signal, signal, Store, Text } from './lib/signals'
import { makeUi, Ui, UiNode } from './lib/ui'

const GLYPH: i32 = 8

const clamp = (v: i32, low: i32, high: i32): i32 => (v < low ? low : v > high ? high : v)

/** The library's half. */
class TextInput {
  readonly value: Text
  readonly cursor: Signal<i32>
  // The other end of the selection, equal to the cursor when there is none.
  readonly anchor: Signal<i32>
  readonly scroll: Signal<i32>
  readonly box: UiNode

  constructor(ui: Ui, value: Text, width: i32) {
    this.value = value
    this.cursor = signal(ui.rt, 0)
    this.anchor = signal(ui.rt, 0)
    this.scroll = signal(ui.rt, 0)
    this.box = ui.row().width(width).height(24).child(ui.text('').bindText(value.ref))
  }

  /** Types `s` over the selection. */
  type(s: string): void {
    const a = this.anchor.peek()
    const c = this.cursor.peek()
    const from = a < c ? a : c
    const n = s.length
    const rt = this.value.ref.rt
    rt.begin()
    if (this.value.splice(from, a < c ? c : a, s) && from >= 0 && from < 1000000000 && n < 1000000000) {
      this.moveTo(from + n, from + n)
    }
    rt.end()
  }

  backspace(): void {
    const c = this.cursor.peek()
    if (c > 0 && c === this.anchor.peek()) {
      this.anchor.set(c - 1)
    }
    this.type('')
  }

  moveTo(anchor: i32, cursor: i32): void {
    const n = this.value.ref.peek().length
    const rt = this.value.ref.rt
    rt.begin()
    this.anchor.set(clamp(anchor, 0, n))
    this.cursor.set(clamp(cursor, 0, n))
    rt.end()
  }
}

// Runs when the text or the cursor moves: the cursor stays inside the text,
// and the text scrolls until the cursor is inside the box, and no further than
// its own end.
const follow = (t: TextInput): void => {
  const n = t.value.get().length
  t.moveTo(t.anchor.get(), t.cursor.get())
  const fits = t.box.widthPx / GLYPH
  const c = t.cursor.peek()
  const s = t.scroll.peek()
  if (c >= 0 && c < 1000000 && fits >= 0 && fits < 1000000 && n < 1000000) {
    const seen = c < s ? c : s < c - fits ? c - fits : s
    t.scroll.set(n <= fits ? 0 : clamp(seen, 0, n - fits))
  }
}

const INPUTS = new Array<Store<TextInput> | null>(1)

const updateInputs = (_rt: Rt, n: i32): boolean => {
  const s = INPUTS[0]
  return s === null ? false : s.update(n)
}

const typeAndDelete = (t: TextInput, ui: Ui, keys: i32): void => {
  for (let i = 0; i < keys; i++) {
    t.type('x')
    ui.frame()
    t.backspace()
    ui.frame()
  }
}

export const main = (): void => {
  const rt = new Rt()
  const ui = makeUi(rt)
  const inputs = new Store<TextInput>(rt, rt.addStore(updateInputs))
  INPUTS[0] = inputs
  const name = new Text(rt, 'ada')
  const t = new TextInput(ui, name, 80)
  inputs.effect(t, follow)
  const page = ui.column().child(t.box)
  ui.frame()

  t.moveTo(3, 3)
  t.type(' lovelace')
  expect('typing edits the app’s own text', name.get().toStr() === 'ada lovelace')
  expect('and the box scrolls to the cursor', t.scroll.peek() === 2)
  ui.frame()
  expect('only the box and its text are measured', ui.measured === 2 && page.h === 24)

  t.moveTo(0, 3)
  t.type('A')
  expect('typing replaces the selection', name.get().toStr() === 'A lovelace' && t.cursor.peek() === 1)
  t.backspace()
  expect('backspace takes one byte back', name.get().toStr() === ' lovelace')

  name.set('a text of 20 letters')
  t.moveTo(20, 20)
  expect('a longer text scrolls to its cursor', t.scroll.peek() === 10)
  t.moveTo(12, 12)
  name.set('fourteen bytes')
  expect('the app shortens it, and the box scrolls back to its end', t.scroll.peek() === 4 && t.cursor.peek() === 12)
  name.set('ok')
  expect('shorter than the cursor, the cursor follows', t.cursor.peek() === 2 && t.box.children.length === 1)
  expect('and nothing stays scrolled out of sight', t.scroll.peek() === 0)

  typeAndDelete(t, ui, 100)
  const used = Arena.used()
  const args = process.argv
  typeAndDelete(t, ui, args.length > 1 ? parseInt(args[1]) : 10000)
  expect('typing does not move the arena', Arena.used() === used)
}
