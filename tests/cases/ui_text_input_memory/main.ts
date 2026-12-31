// A million keystrokes in one field: the text, what can be undone and what each key works with
// take the memory that they need once, and no more after that.
import { GFX_WROTE_COMPOSED, GFX_WROTE_PASTED, GFX_WROTE_TYPED, gfxPushText } from 'nish/gfx/text'
import { GFX_INPUT } from 'nish/gfx/input'
import { Rt } from 'nish/signals'
import {
  ACTION_PRESS,
  KEY_BACKSPACE,
  KEY_CHAR,
  KEY_ENTER,
  KEY_LEFT,
  KEY_RIGHT,
  KEY_UP,
  MOD_CTRL,
  MOD_SHIFT,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { makeUi } from 'nish/ui/node'
import { Face } from 'nish/ui/text'
import { TextInput } from 'nish/ui/text-input'
import { World, bytesOf } from '../ui_text_input_edit/world'
import { fixture } from '../ui_text_lines/spell'

const NONE: i32 = 0
const ONE: i32 = 1
const LETTER_Z: i32 = 122
const LETTER_A: i32 = 97

/** What the host writes, made once: only the field's own memory is measured. */
class Typist {
  readonly world: World
  readonly field: TextInput
  readonly letters: u8[] = bytesOf('the quick brown fox ')
  readonly letter: u8[] = bytesOf('x')
  readonly pasted: u8[] = bytesOf('one line\nand another')
  keys: i32 = 0
  refused: i32 = 0

  constructor(world: World, field: TextInput) {
    this.world = world
    this.field = field
  }

  key(key: i32, letter: i32, modifiers: i32): void {
    this.world.input.key(key, letter, modifiers, ACTION_PRESS)
    this.world.draw()
    this.keys += 1
  }

  write(wrote: i32, bytes: readonly u8[], length: i32): void {
    if (!gfxPushText(wrote, NONE, NONE, bytes, length)) {
      this.refused += 1
    }
    // The app reads the ring of events each frame, which keeps an arena of its own (GFX-34).
    GFX_INPUT[0] = GFX_INPUT[1]
    this.world.ui.routing.written?.fire() ?? false
    this.world.draw()
    this.keys += 1
  }

  /** The letter of the sentence that comes at `i`. */
  type(i: i32): void {
    const { letter, letters } = this
    const at = i % 20
    if (at >= 0 && at < toI32(letters.length) && letter.length > 0) {
      letter[0] = letters[at]
    }
    this.write(GFX_WROTE_TYPED, letter, ONE)
  }

  /** One hundred keys, after which the text is no longer than before. */
  round(): void {
    for (let i: i32 = 0; i < 40; i++) {
      this.type(i)
    }
    for (let i: i32 = 0; i < 10; i++) {
      this.key(KEY_LEFT, 0, MOD_SHIFT)
    }
    this.key(KEY_BACKSPACE, 0, 0)
    this.key(KEY_CHAR, LETTER_Z, MOD_CTRL)
    this.key(KEY_CHAR, LETTER_Z, MOD_CTRL + MOD_SHIFT)
    for (let i: i32 = 0; i < 5; i++) {
      this.key(KEY_LEFT, 0, MOD_CTRL)
      this.key(KEY_RIGHT, 0, 0)
    }
    this.key(KEY_ENTER, 0, 0)
    this.key(KEY_UP, 0, 0)
    this.write(GFX_WROTE_COMPOSED, this.letters, ONE)
    this.write(GFX_WROTE_TYPED, this.letters, ONE)
    this.write(GFX_WROTE_PASTED, this.pasted, toI32(this.pasted.length))
    for (let i: i32 = 0; i < 30; i++) {
      this.key(KEY_BACKSPACE, 0, 0)
    }
    this.key(KEY_CHAR, LETTER_A, MOD_CTRL)
    this.key(KEY_BACKSPACE, 0, 0)
  }

  rounds(n: i32): void {
    for (let i: i32 = 0; i < n; i++) {
      this.round()
    }
  }
}

/** The bytes that `rounds` more rounds keep. */
const kept = (typist: Typist, rounds: i32): f64 => {
  const before = toF64(Arena.mark())
  typist.rounds(rounds)
  return toF64(Arena.mark()) - before
}

export const main = (): i32 => {
  const t = new Suite('ui_text_input_memory')

  const plain = new World(t, makeUi(new Rt()))
  const field = plain.field('', 0, 200).multiline()
  plain.focus(field)
  const typist = new Typist(plain, field)
  // The ring of steps has its whole room once the oldest step was dropped for a new one.
  typist.rounds(1000)
  const { keys } = typist
  t.eqF64('a million keystrokes keep no memory', kept(typist, 10000), 0)
  t.ok('and they were a million', typist.keys - keys >= 1000000 && typist.refused === 0)
  plain.is('the text is what the last of them left', field, '|')
  t.ok('and can be taken back', field.undo())

  // One change of 80,000 bytes, in a field that may keep 1,000 of them.
  const spare = new World(t, makeUi(new Rt()))
  const part = '0123456789012345678901234567890123456789'
  const small = spare.field('', 0, 200).undoBytes(1000)
  spare.focus(small)
  for (let i: i32 = 0; i < 2000; i++) {
    small.insert(part)
  }
  spare.draw()
  small.select(0, 80000)
  const before = toF64(Arena.mark())
  small.insert('x')
  t.ok('a change that undo has no room for is not copied', toF64(Arena.mark()) - before < 80000)
  spare.is('though it is made', small, 'x|')

  const laid = new World(t, makeUi(new Rt()))
  const font = fixture()
  if (font === null) {
    t.fail('the made font', 'no font')
    return t.done()
  }
  laid.ui.font(new Face(font))
  const wrapped = laid.field('', 0, 200).multiline()
  laid.focus(wrapped)
  const writer = new Typist(laid, wrapped)
  writer.rounds(1000)
  t.eqF64('nor with a font and wrapped lines', kept(writer, 200), 0)
  t.ok('which are of a text that was taken', writer.refused === 0 && wrapped.undo())
  return t.done()
}
