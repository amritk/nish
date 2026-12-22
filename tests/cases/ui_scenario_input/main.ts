// A text input: the app owns the Text, the input owns the cursor, the selection and the
// scroll. A keystroke edits the bytes in place, and a write by the app moves the cursor
// back inside the text. Every position is a byte, and none is inside a character.
import { Rt, Signal, signal, Store, Text, TextBuf } from 'nish/signals'
import { Suite } from 'nish/testing'
import { makeUi, Ui, UiNode } from 'nish/ui/node'
import { Named } from '../ui_bind_setters/named'

const SUITE = new Array<Suite | null>(1)

const expect = (name: string, ok: boolean): void => {
  const t = SUITE[0]
  if (t !== null) {
    t.ok(name, ok)
  }
}

// A failure shows what it got.
const same = (name: string, got: string, want: string): void => {
  expect(got === want ? name : `${name}: got '${got}', want '${want}'`, got === want)
}

const GLYPH: i32 = 8
const MOST: i32 = 1000000

const clamp = (v: i32, low: i32, high: i32): i32 => (v < low ? low : v > high ? high : v)

// The start of the character the byte `at` is in.
const edge = (t: TextBuf, at: i32): i32 => {
  let i = clamp(at, 0, t.length)
  while (i > 0 && i < t.length && (toI32(t.byte(i)) & 192) === 128) {
    i = i - 1
  }
  return i
}

class TextInput {
  readonly value: Text
  readonly cursor: Signal<i32>
  // The other end of the selection, equal to the cursor when there is none.
  readonly anchor: Signal<i32>
  readonly scroll: Signal<i32>
  readonly label: UiNode
  readonly box: UiNode

  constructor(ui: Ui, value: Text, width: i32) {
    this.value = value
    this.cursor = signal(ui.rt, toI32(0))
    this.anchor = signal(ui.rt, toI32(0))
    this.scroll = signal(ui.rt, toI32(0))
    this.label = ui.text('').bindText(value.ref)
    this.box = ui.row().width(width).height(24).child(this.label)
  }

  type(s: string): void {
    const a = this.anchor.peek()
    const c = this.cursor.peek()
    const from = a < c ? a : c
    const n = toI32(s.length)
    const rt = this.value.ref.rt
    rt.begin()
    if (this.value.splice(from, a < c ? c : a, s) && from >= 0 && from < MOST && n < MOST) {
      this.moveTo(from + n, from + n)
    }
    rt.end()
  }

  // Takes the selection back, or the whole character before the cursor.
  backspace(): void {
    const c = this.cursor.peek()
    if (c > 0 && c === this.anchor.peek()) {
      this.anchor.set(edge(this.value.ref.peek(), c - 1))
    }
    this.type('')
  }

  moveTo(anchor: i32, cursor: i32): void {
    const t = this.value.ref.peek()
    const rt = this.value.ref.rt
    rt.begin()
    this.anchor.set(edge(t, anchor))
    this.cursor.set(edge(t, cursor))
    rt.end()
  }
}

// Runs when the text or the cursor moves: the cursor stays in the text, and the text
// scrolls until the cursor is in the box, and no further than its own end.
const follow = (t: TextInput): void => {
  const n = t.value.get().length
  t.moveTo(t.anchor.get(), t.cursor.get())
  const fits: i32 = t.box.widthPx / GLYPH
  const c = t.cursor.peek()
  const s = t.scroll.peek()
  if (c >= 0 && c < MOST && fits >= 0 && fits < MOST && n < MOST) {
    const seen = c < s ? c : s < c - fits ? c - fits : s
    t.scroll.set(n <= fits ? 0 : clamp(seen, 0, n - fits))
  }
}

const INPUTS = new Array<Store<TextInput> | null>(1)

const updateInputs = (_rt: Rt, n: i32): boolean => {
  const s = INPUTS[0]
  return s !== null && s.update(n)
}

const typeAndDelete = (t: TextInput, ui: Ui, keys: i32): void => {
  for (let i: i32 = 0; i < keys; i++) {
    t.type('é')
    ui.dirty.frame()
    t.backspace()
    ui.dirty.frame()
  }
}

export const main = (): i32 => {
  const suite = new Suite('ui_scenario_input')
  SUITE[0] = suite
  const rt = new Rt()
  const ui = makeUi(rt)
  const inputs = new Store<TextInput>(rt, rt.addStore(updateInputs))
  INPUTS[0] = inputs
  const name = new Text(rt, '')
  const t = new TextInput(ui, name, 80)
  inputs.effect(t, follow)
  const tree = new Named(ui)
  tree.as('text', t.label)
  tree.as('page', ui.column()).child(tree.as('box', t.box))
  tree.frame()

  t.backspace()
  t.type('')
  name.set('')
  same('nothing typed into an empty text marks nothing', tree.marked(), '')
  t.type('ada')
  same('a key marks the text and its box, not the page', tree.marked(), 'text:layout box:layout')
  expect('and edits the text of the app', name.get().toStr() === 'ada' && t.label.shown() === 'ada')
  tree.frame()
  name.set('ada')
  same('the app writing what is there marks nothing', tree.marked(), '')
  t.moveTo(0, 2)
  same('nor does moving the cursor', tree.marked(), '')

  t.type('A')
  expect('typing replaces the selection', t.label.shown() === 'Aa' && t.cursor.peek() === 1)
  t.backspace()
  t.moveTo(1, 1)
  t.type(' lovelace')
  expect('a text that fits does not scroll', t.label.shown() === 'a lovelace' && t.scroll.peek() === 0)
  t.type('!')
  expect('one more letter scrolls it to the cursor', t.scroll.peek() === 1)

  name.set('naïve 日本🙂')
  t.moveTo(17, 17)
  expect('the end of a text that is not ASCII', t.cursor.peek() === 17)
  t.backspace()
  expect('backspace takes a character of four bytes', name.get().toStr() === 'naïve 日本' && t.cursor.peek() === 13)
  t.backspace()
  expect('of three', name.get().toStr() === 'naïve 日')
  t.moveTo(4, 4)
  t.backspace()
  expect('and of two', name.get().toStr() === 'nave 日' && t.cursor.peek() === 2)
  t.moveTo(7, 7)
  expect('a position inside a character goes to its start', t.cursor.peek() === 5)

  name.set('a text of 20 letters')
  t.moveTo(20, 20)
  expect('a longer text scrolls to its cursor', t.scroll.peek() === 10)
  t.moveTo(12, 12)
  name.set('fourteen bytes')
  expect('a shorter one scrolls back to its end', t.scroll.peek() === 4 && t.cursor.peek() === 12)
  name.set('日')
  expect('and takes the cursor with it', t.cursor.peek() === 3 && t.scroll.peek() === 0)
  name.set('')
  expect('down to nothing', t.cursor.peek() === 0 && t.label.shown() === '')
  tree.frame()

  typeAndDelete(t, ui, 100)
  const used = Arena.used()
  typeAndDelete(t, ui, 10000)
  expect('typing does not move the arena', Arena.used() === used)
  return suite.done()
}
