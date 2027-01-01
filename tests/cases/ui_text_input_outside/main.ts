// What reaches a text field from outside the program: what an input method composes, what is
// pasted, and what the text box of a page says. Each may be anything.
import { Rt, Scope, Signal, Store, Text, signal } from 'nish/signals'
import {
  ACTION_PRESS,
  KEY_BACKSPACE,
  KEY_CHAR,
  KEY_ENTER,
  KEY_ESCAPE,
  KEY_HOME,
  KEY_LEFT,
  KEY_SPACE,
  KEY_TAB,
  MOD_CTRL,
  MOD_SHIFT,
} from 'nish/term'
import { Suite } from 'nish/testing'
import {
  GFX_CLIPBOARD_BYTES,
  GFX_TEXT,
  GFX_TEXT_ANCHOR,
  GFX_TEXT_ASKER,
  GFX_TEXT_ASKS,
  GFX_TEXT_COPIED,
  GFX_TEXT_COPIES,
  GFX_TEXT_CURSOR,
  GFX_TEXT_FILL,
  GFX_TEXT_LENGTH,
  GFX_TEXT_LINE,
  GFX_TEXT_MASKED,
  GFX_TEXT_ON,
  GFX_WROTE_COMPOSED,
  GFX_WROTE_EDITED,
  GFX_WROTE_PASTED,
  GFX_WROTE_SELECTED,
  GFX_WROTE_TYPED,
  GfxWritten,
  gfxListenText,
  gfxPushComposed,
  gfxPushText,
  gfxSetClipboard,
} from 'nish/gfx/text'
import { Ui, makeUi } from 'nish/ui/node'
import { TextInput, textInput, typeText } from 'nish/ui/text-input'
import { World, bytesOf } from '../ui_text_input_edit/world'

const ZERO: i32 = 0
const ONE: i32 = 1
/** 5001 bytes, less the 4800 selected and with the one typed over them. */
const LEFT: i32 = 202

const shown = (f: TextInput): string => f.shown.text.toStr()

const composing = (w: World): void => {
  const f = w.field('ab', 0, 200)
  w.focus(f)
  w.key(KEY_LEFT, 0)
  w.compose('にほ', 3)
  w.is('what is composed is not in the text yet', f, 'a|b')
  w.t.eqStr('it shows at the cursor', shown(f), 'aにほb')
  w.t.eqI32('with the cursor where the input method has it', f.shownCursor(), 4)
  w.key(KEY_ENTER, 0)
  w.key(KEY_ESCAPE, 0)
  w.key(KEY_LEFT, 0)
  w.key(KEY_BACKSPACE, 0)
  w.key(KEY_TAB, 0)
  w.t.eqStr('its keys are for the input method', shown(f), 'aにほb')
  w.t.ok('and leave the focus', f.node.states().focused.get())
  w.paste('x')
  w.is('a paste waits for no one', f, 'a|b')
  w.type('日本')
  w.is('what it is done with is text', f, 'a日本|b')
  w.t.eqStr('and nothing is composed', shown(f), 'a日本b')
  w.ctrl('z')
  w.is('one undo takes it back', f, 'a|b')
  w.compose('に', 3)
  w.compose('', 0)
  w.is('a composition can be given up', f, 'a|b')
  w.ctrl('y')
  w.is('which leaves redo as it was', f, 'a日本|b')
}

// A selection, or a change from the program, ends a composition, whose text stays.
const composedAndChanged = (w: World): void => {
  const f = w.field('ab', 0, 200)
  w.focus(f)
  w.compose('に', 3)
  f.select(0, 1)
  w.draw()
  w.is('a selection by the program keeps what was composed', f, '^a|bに')
  f.select(5, 5)
  w.compose('ほ', 3)
  w.t.ok('undo while something is composed', f.undo())
  w.is('takes back what was composed, and no more', f, 'abに|')
  w.t.ok('and redo', f.redo())
  w.is('brings it back', f, 'abにほ|')
}

// The click ends the composition, and is a place in the text that the end of it leaves.
const clickedAway = (w: World): void => {
  const f = w.field('hello world', 0, 300)
  w.focus(f)
  w.key(KEY_HOME, 0)
  w.compose('abc', 3)
  const each = toI32((f.label.fontPx * 6) / 8)
  w.click(toI32(f.label.x()) + each * 9 + 1, toI32(f.label.y()) + 4)
  w.is('a click while something is composed goes where it points', f, 'abchello |world')
}

const composedOver = (w: World): void => {
  const f = w.field('one two', 0, 200)
  w.focus(f)
  f.select(4, 7)
  w.draw()
  w.compose('に', 3)
  w.is('a composition erases the selection', f, 'one |')
  w.type('日')
  w.is('and goes in its place', f, 'one 日|')
  w.ctrl('z')
  w.is('one undo takes both back', f, 'one ^two|')
  w.ctrl('y')
  w.is('and one redo makes both', f, 'one 日|')
  const g = w.field('abc', 30, 200)
  w.focus(g)
  g.insert(' one')
  g.select(0, 2)
  w.draw()
  w.compose('に', 3)
  w.compose('', 0)
  w.is('one that comes to nothing has still erased the selection', g, '|c one')
  g.select(5, 5)
  g.insert('ZZ')
  g.undo()
  w.is('and undo takes back what came later on its own', g, 'c one|')
}

class Keys {
  readonly ui: Ui
  readonly heard: Signal<i32>

  constructor(ui: Ui, heard: Signal<i32>) {
    this.ui = ui
    this.heard = heard
  }
}

const KEYS = new Array<Store<Keys> | null>(1)

const updateKeys = (_rt: Rt, n: i32): boolean => {
  const store = KEYS[0]
  return store !== null && store.update(n)
}

const hearKey = (k: Keys): void => {
  k.heard.set(k.heard.peek() + 1)
  k.ui.event.pass()
}

const keepKey = (k: Keys): void => {
  k.heard.set(k.heard.peek() + 1)
}

// A program that sends a message on Enter must not send one that is half made.
const heardByProgram = (w: World): void => {
  const { ui } = w
  const f = w.field('', 0, 200)
  const heard = signal(ui.rt, ZERO)
  const keys = new Store<Keys>(ui.rt, ui.rt.addStore(updateKeys))
  KEYS[0] = keys
  f.node.onKey(keys.handler(new Keys(ui, heard), hearKey))
  w.focus(f)
  w.compose('に', 3)
  w.key(KEY_ENTER, 0)
  w.key(KEY_ESCAPE, 0)
  w.t.eqI32('a key of the input method does not reach the program', heard.peek(), 0)
  w.type('日')
  w.key(KEY_ENTER, 0)
  w.t.eqI32('and the first one after it does', heard.peek(), 1)
  w.composing(true)
  w.key(KEY_ENTER, 0)
  w.t.eqI32('nor does one while the box of a page composes', heard.peek(), 1)
  w.composing(false)
  w.key(KEY_ENTER, 0)
  w.t.eqI32('until it is done', heard.peek(), 2)
  w.compose('に', 3)
  f.undo()
  w.key(KEY_ENTER, 0)
  w.t.eqI32('or until the program ends it', heard.peek(), 3)
  w.compose('に', 3)
  typeText(ui, '日')
  w.key(KEY_ENTER, 0)
  w.t.eqI32('or types over it', heard.peek(), 4)
  w.composing(true)
  f.undo()
  w.key(KEY_ENTER, 0)
  w.t.eqI32('in the box of a page too', heard.peek(), 5)
}

// A native window says each key and then what it typed. A page says only what was typed.
const heardInWindow = (w: World): void => {
  const { ui } = w
  const keys = new Store<Keys>(ui.rt, ui.rt.addStore(updateKeys))
  KEYS[0] = keys
  const passed = signal(ui.rt, ZERO)
  const f = w.field('', 0, 200)
  f.node.onKey(keys.handler(new Keys(ui, passed), hearKey))
  w.focus(f)
  w.type('a')
  w.t.eqI32('on a page a program hears no key for a character', passed.peek(), 0)
  w.input.key(KEY_CHAR, 98, 0, ACTION_PRESS)
  w.type('b')
  w.t.eqI32('in a window it does', passed.peek(), 1)
  w.input.key(KEY_SPACE, 0, 0, ACTION_PRESS)
  w.type(' ')
  w.t.eqI32('and for a space', passed.peek(), 2)
  w.is('and each is typed once', f, 'ab |')
  const kept = signal(ui.rt, ZERO)
  const g = w.field('', 100, 200)
  g.node.onKey(keys.handler(new Keys(ui, kept), keepKey))
  w.focus(g)
  w.input.key(KEY_CHAR, 99, 0, ACTION_PRESS)
  w.type('c')
  w.t.eqI32('a program can keep the key', kept.peek(), 1)
  w.is('and the character is typed all the same', g, 'c|')
}

// Something that types a name, a Tab and a password sends it all at once, and a slow frame reads it so.
const typedAtOnce = (w: World): void => {
  const f = w.field('', 0, 200)
  const g = w.field('', 100, 200)
  w.focus(f)
  gfxPushText(GFX_WROTE_TYPED, 0, 0, bytesOf('me'), 2)
  w.ui.routing.written?.fire() ?? false
  w.input.key(KEY_TAB, 0, 0, ACTION_PRESS)
  w.type('pw')
  w.is('what is typed before a Tab in one frame is for the first field', f, 'me|')
  w.is('and what is typed after it for the next', g, 'pw|')
}

const composedAway = (w: World): void => {
  const f = w.field('a', 0, 200)
  const g = w.field('', 100, 200)
  w.focus(f)
  w.compose('に', 3)
  w.focus(g)
  w.is('a field that loses the focus keeps what was composed', f, 'aに|')
  w.is('and the next one gets none of it', g, '|')
  w.focus(f)
  w.compose('ほ', 3)
  f.value.set('new')
  w.draw()
  w.t.eqStr('a write of the program leaves the composition', shown(f), 'newほ')
  w.type('ほ')
  w.is('which goes into the text it wrote', f, 'newほ|')
  w.ctrl('z')
  w.is('and undo stops at that write', f, 'new|')
  w.ctrl('z')
  w.is('with nothing before it', f, 'new|')
  w.compose('に', 3)
  w.t.ok('undo from the program', f.undo())
  w.is('takes back what was composed', f, 'new|')
  w.t.eqStr('all of it', shown(f), 'new')
}

// A page has its own box, where the browser composes.
const pageComposing = (w: World): void => {
  const f = w.field('ab', 0, 200)
  w.focus(f)
  w.composing(true)
  w.edit(2, 2, 'に')
  w.edit(2, 5, 'にほ')
  w.key(KEY_ENTER, 0)
  w.key(KEY_ESCAPE, 0)
  w.edit(2, 8, '日本')
  w.composing(false)
  w.is('the text is what the box has', f, 'ab日本|')
  w.box('which is left as it is', 'ab日本|')
  w.edit(8, 8, '!')
  w.ctrl('z')
  w.is('undo takes back what was typed after', f, 'ab日本|')
  w.ctrl('z')
  w.is('and then the whole composition', f, 'ab|')
}

// The host gives a composition up when its box has no room for it, and says no more of it.
const composedTooLong = (w: World): void => {
  const f = w.field('ab', 0, 200)
  w.focus(f)
  w.composing(true)
  const kana: u8[] = []
  for (let i: i32 = 0; i < 800; i++) {
    kana.push(0xe3)
    kana.push(0x81)
    kana.push(0x82)
  }
  w.bytes(GFX_WROTE_EDITED, 2, 2, kana)
  w.t.eqI32('a composition longer than the box is all in the text', f.value.get().length, 2402)
  w.type('Q')
  w.ctrl('z')
  w.t.eqI32('and the keys are the field\'s again', f.value.get().length, 2402)
}

/** What a paste into an empty field leaves in it. */
const pasted = (w: World, f: TextInput, bytes: u8[]): string => {
  f.value.set('')
  w.draw()
  w.bytes(GFX_WROTE_PASTED, 0, 0, bytes)
  return f.value.get().toStr()
}

const pasting = (w: World): void => {
  const f = w.field('ab', 0, 200)
  w.focus(f)
  const asked = GFX_TEXT[GFX_TEXT_ASKS]
  w.ctrl('v')
  w.t.ok('Ctrl+V asks the host for the clipboard', GFX_TEXT[GFX_TEXT_ASKS] !== asked)
  f.select(0, 1)
  w.draw()
  w.paste('X\r\nY\nZ\rW')
  w.is('a line break in a field of one line is a space', f, 'X Y Z W|b')
  w.ctrl('z')
  w.is('one undo takes back a paste', f, '^a|b')
  const lost = '\u{FFFD}'
  w.t.eqStr('NUL and control characters are left out', pasted(w, f, [97, 0, 98, 7, 27, 127, 99]), 'abc')
  w.t.eqStr('and the ones of two bytes', pasted(w, f, [97, 0xc2, 0x85, 98, 0xc2, 0xa9]), 'ab©')
  w.t.eqStr('a tab stays', pasted(w, f, [97, 9, 98]), 'a\tb')
  w.t.eqStr('half of a surrogate pair is no character', pasted(w, f, [97, 0xed, 0xa0, 0x80, 98]), `a${lost}b`)
  w.t.eqStr('nor is a slash in two bytes', pasted(w, f, [0xc0, 0xaf]), lost)
  w.t.eqStr('or in three', pasted(w, f, [0xe0, 0x80, 0xaf]), lost)
  w.t.eqStr('or in four', pasted(w, f, [0xf0, 0x80, 0x80, 0xaf]), lost)
  w.t.eqStr('or one past the last', pasted(w, f, [0xf4, 0x90, 0x80, 0x80]), lost)
  w.t.eqStr('or one that is cut off', pasted(w, f, [97, 0xf0, 0x9f, 0x98]), `a${lost}`)
  w.t.eqStr('or a byte that starts none', pasted(w, f, [97, 0x80, 0xff]), `a${lost}${lost}`)
  const g = w.field('', 100, 200).multiline()
  w.focus(g)
  w.paste('X\r\nY\nZ\rW')
  w.is('a field of several lines keeps them', g, 'X\nY\nZ\nW|')
}

// A slow frame has the keys of a second in it, and the text comes after all of them.
const pastedAway = (w: World): void => {
  const { t } = w
  const f = w.field('', 0, 200)
  const g = w.field('', 100, 200)
  w.focus(f)
  const asks = GFX_TEXT[GFX_TEXT_ASKS]
  w.input.key(KEY_CHAR, 118, MOD_CTRL, ACTION_PRESS)
  w.key(KEY_TAB, 0)
  t.ok('Tab goes on', g.node.states().focused.get())
  t.eqI32('and what the first field asked for does not come to the next', GFX_TEXT[GFX_TEXT_ASKS], asks)
  w.draw()
  t.eqI32('or later', GFX_TEXT[GFX_TEXT_ASKS], asks)
  w.input.key(KEY_TAB, 0, MOD_SHIFT, ACTION_PRESS)
  w.ctrl('v')
  t.ok('a paste after a Tab is asked for', GFX_TEXT[GFX_TEXT_ASKS] !== asks)
  t.eqI32('by the field that has the focus', GFX_TEXT[GFX_TEXT_ASKER], GFX_TEXT[GFX_TEXT_ON])
  t.ok('which is the first', f.node.states().focused.get())
  const shown = GFX_TEXT[GFX_TEXT_ASKS]
  w.input.key(KEY_CHAR, 118, MOD_CTRL, ACTION_PRESS)
  f.show(new Text(w.ui.rt, 'next'))
  w.draw()
  t.eqI32('what was asked for one text does not come to the next', GFX_TEXT[GFX_TEXT_ASKS], shown)
  t.ok('though the field has the focus', f.node.states().focused.get())
  const again = GFX_TEXT[GFX_TEXT_ASKS]
  w.input.key(KEY_CHAR, 118, MOD_CTRL, ACTION_PRESS)
  w.input.focus.blur()
  w.draw()
  w.focus(f)
  t.eqI32('a field that lost the focus asks for nothing when it has it again', GFX_TEXT[GFX_TEXT_ASKS], again)
}

const filled = (count: i32): u8[] => {
  const bytes: u8[] = []
  for (let i: i32 = 0; i < count; i++) {
    bytes.push(120)
  }
  return bytes
}

const capped = (w: World): void => {
  const f = w.field('', 0, 200)
  w.focus(f)
  const { t } = w
  const most = filled(GFX_CLIPBOARD_BYTES)
  t.ok('a paste of 64 KiB is taken', gfxPushText(GFX_WROTE_PASTED, 0, 0, most, GFX_CLIPBOARD_BYTES))
  w.ui.routing.written?.fire() ?? false
  w.draw()
  t.eqI32('whole', f.value.get().length, GFX_CLIPBOARD_BYTES)
  most.push(120)
  t.ok('and one of a byte more is not', !gfxPushText(GFX_WROTE_PASTED, 0, 0, most, toI32(most.length)))
  w.ctrl('a')
  const copies = GFX_TEXT[GFX_TEXT_COPIES]
  w.ctrl('c')
  t.ok('64 KiB can be copied', GFX_TEXT[GFX_TEXT_COPIES] !== copies)
  w.type('')
  w.paste('')
  w.paste('\u{7}')
  t.eqI32('nothing typed or pasted leaves the selection', f.value.get().length, GFX_CLIPBOARD_BYTES)
  w.key(KEY_HOME, 0)
  w.type('y')
  w.ctrl('a')
  const before = GFX_TEXT[GFX_TEXT_COPIES]
  w.ctrl('x')
  t.eqI32('a byte more cannot', GFX_TEXT[GFX_TEXT_COPIES], before)
  t.eqI32('and is not cut then', f.value.get().length, GFX_CLIPBOARD_BYTES + ONE)
}

const copying = (w: World): void => {
  const f = w.field('one two', 0, 200)
  w.focus(f)
  const copies = GFX_TEXT[GFX_TEXT_COPIES]
  w.ctrl('c')
  w.t.eqI32('without a selection there is nothing to copy', GFX_TEXT[GFX_TEXT_COPIES], copies)
  w.key(KEY_LEFT, MOD_SHIFT | MOD_CTRL)
  w.ctrl('c')
  w.t.eqStr('Ctrl+C copies the selection', w.copied(), 'two')
  w.is('which stays', f, 'one |two^')
  w.t.ok('the program can put nothing in its place', f.insert(''))
  w.is('which erases it', f, 'one |')
  w.ctrl('z')
  w.ctrl('x')
  w.t.eqStr('Ctrl+X copies it', w.copied(), 'two')
  w.is('and erases it', f, 'one |')
}

// What a program puts on the clipboard itself, without a field.
const programCopies = (w: World): void => {
  const { t } = w
  t.ok('a program can copy a text', gfxSetClipboard('né'))
  t.eqStr('which is on the clipboard', w.copied(), 'né')
  const bytes = filled(GFX_CLIPBOARD_BYTES)
  t.ok('and one of 64 KiB', gfxSetClipboard(String.fromBytes(bytes, 0, GFX_CLIPBOARD_BYTES)))
  t.eqI32('whole', GFX_TEXT[GFX_TEXT_COPIED], GFX_CLIPBOARD_BYTES)
  bytes.push(120)
  const copies = GFX_TEXT[GFX_TEXT_COPIES]
  t.ok('but not one of a byte more', !gfxSetClipboard(String.fromBytes(bytes, 0, toI32(bytes.length))))
  t.eqI32('which the host is not told of', GFX_TEXT[GFX_TEXT_COPIES], copies)
}

const secret = (w: World): void => {
  const f = w.field('pä ss', 0, 200).password()
  w.focus(f)
  w.t.eqI32('the host is told that it is a password', GFX_TEXT[GFX_TEXT_MASKED], 1)
  w.t.eqStr('it shows a star for each character', shown(f), '*****')
  w.box('and the box of the host has no more', '*****|')
  const copies = GFX_TEXT[GFX_TEXT_COPIES]
  w.ctrl('a')
  w.ctrl('c')
  w.ctrl('x')
  w.t.eqI32('nothing of it is copied', GFX_TEXT[GFX_TEXT_COPIES], copies)
  w.is('or cut', f, '^pä ss|')
  w.key(KEY_LEFT, 0)
  w.select(2, 2)
  w.is('the cursor of the box is after two characters', f, 'pä| ss')
  w.edit(1, 2, 'a')
  w.is('and an edit is of the character', f, 'pa| ss')
  w.box('which the box has as it was typed until it is told', '**|***')
  gfxPushText(GFX_WROTE_EDITED, 2, 2, [0xc3, 0xb6], 2)
  w.ui.routing.written?.fire() ?? false
  gfxPushText(GFX_WROTE_EDITED, 4, 4, [98], 1)
  w.ui.routing.written?.fire() ?? false
  gfxPushText(GFX_WROTE_SELECTED, 7, 7, [], 0)
  w.ui.routing.written?.fire() ?? false
  w.draw()
  w.is('two edits and a move before the next frame are where they were made', f, 'paöb s|s')
  w.key(KEY_LEFT, MOD_CTRL)
  w.is('a move by a word goes over all of it', f, '|paöb ss')
  w.compose('に', 3)
  w.t.eqStr('what is composed is masked too', shown(f), '********')
}

// The window closes in the middle of a composition, and another one opens.
const reopened = (w: World): void => {
  const { t } = w
  const f = w.field('ab', 0, 200)
  w.focus(f)
  w.compose('に', 3)
  gfxListenText(false, false, false)
  w.draw()
  w.is('what was composed when the window closed is in the text', f, 'abに|')
  t.ok('and is composed no more', !f.isComposing && f.composing.length === 0)
  w.draw()
  t.ok('the next window is told of the field', GFX_TEXT[GFX_TEXT_ON] !== 0)
  w.box('and what it has', 'abに|')
  w.key(KEY_LEFT, 0)
  w.is('whose keys work', f, 'ab|に')
}

const boxed = (w: World): void => {
  const { t } = w
  const scope = new Scope(w.ui.rt)
  scope.enter()
  const f = w.field('hello', 0, 200)
  scope.leave()
  w.focus(f)
  t.ok('the host is told of a field', GFX_TEXT[GFX_TEXT_ON] !== 0)
  t.eqI32('of one line', GFX_TEXT[GFX_TEXT_LINE], 1)
  w.box('and what it has', 'hello|')
  w.edit(1, 5, 'ey')
  w.is('an edit of the box is one of the text', f, 'hey|')
  w.select(3, 1)
  w.is('and so is a selection', f, 'h|ey^')
  w.edit(2, 9, 'x')
  w.edit(3, 2, 'x')
  w.edit(-1, 2, 'x')
  w.select(0, 9)
  w.is('one that is not in the box is not', f, 'h|ey^')
  w.edit(1, 3, 'a\nb')
  w.is('a line break is a space there too', f, 'ha b|')
  w.box('and the box gets what the text has', 'ha b|')
  const late = bytesOf('late')
  gfxPushText(GFX_WROTE_EDITED, 0, 0, late, 4)
  f.value.set('other')
  w.draw()
  w.ui.routing.written?.fire() ?? false
  w.draw()
  w.is('an edit of what the box had before is dropped', f, 'othe|r')
  scope.dispose()
  w.draw()
  t.eqI32('the host is told when there is none', GFX_TEXT[GFX_TEXT_ON], 0)
}

// A program can dispose of what a field shows before the field is told that it lost the focus.
const textDisposed = (w: World): void => {
  const scope = new Scope(w.ui.rt)
  scope.enter()
  const text = new Text(w.ui.rt, 'gone')
  scope.leave()
  const f = textInput(w.ui, text)
  w.root.child(f.node.absolute().left(0).top(0).width(200))
  w.focus(f)
  scope.dispose()
  w.input.focus.blur()
  w.draw()
  w.t.ok('a field whose text is gone can lose the focus', !f.node.states().focused.get())
}

const windowed = (w: World): void => {
  const { t } = w
  const f = w.field('', 0, 200)
  const long: string[] = []
  for (let i: i32 = 0; i < 1000; i++) {
    long.push('é123')
  }
  f.value.set(long.join(''))
  w.focus(f)
  w.key(KEY_HOME, MOD_CTRL)
  t.ok('the box has a part of a long text', GFX_TEXT[GFX_TEXT_LENGTH] <= 1792)
  t.eqI32('from its start', f.desk.from, 0)
  f.select(2500, 2500)
  w.draw()
  const from = f.desk.from
  t.ok('which moves with the cursor', from > 0 && from < 2500)
  t.ok('and starts at a character', from % 5 !== 1)
  w.edit(2500 - from, 2500 - from, 'X')
  t.eqI32('an edit goes where the box is', f.cursor.get(), 2501)
  t.eqI32('in the text', toI32(f.value.get().byte(2500)), 88)
  f.select(100, 4900)
  w.draw()
  w.type('Y')
  t.eqI32('a selection longer than the box goes whole', f.value.get().length, LEFT)
  const g = w.field('', 100, 200)
  g.value.set(String.fromBytes(filled(5000), 0, 5000))
  w.focus(g)
  g.select(1000, 2750)
  w.draw()
  const fills = GFX_TEXT[GFX_TEXT_FILL]
  w.draw()
  w.draw()
  t.eqI32('a selection almost as long as the box does not fill it again and again', GFX_TEXT[GFX_TEXT_FILL], fills)
  g.select(100, 4900)
  w.draw()
  t.eqI32('the box has the end of a longer one', GFX_TEXT[GFX_TEXT_ANCHOR], 0)
  gfxPushText(GFX_WROTE_EDITED, 0, GFX_TEXT[GFX_TEXT_CURSOR], bytesOf('Y'), 1)
  w.ui.routing.written?.fire() ?? false
  w.edit(1, 1, 'Z')
  t.eqI32('an edit of it and one after it in the same frame', g.value.get().length, LEFT)
  t.eqI32('are both', toI32(g.value.get().byte(101)), 90)
  g.value.set(String.fromBytes(filled(5000), 0, 5000))
  g.select(100, 4900)
  w.draw()
  const { rt } = w.ui
  rt.begin()
  g.cursor.set(90000)
  gfxPushText(GFX_WROTE_EDITED, 0, GFX_TEXT[GFX_TEXT_CURSOR], bytesOf('Y'), 1)
  w.ui.routing.written?.fire() ?? false
  rt.end()
  w.draw()
  t.eqI32('and so is one after the program set the cursor past the end', g.value.get().length, 101)
}

// SDL counts in characters, and a record in bytes.
const counted = (t: Suite): void => {
  const said = new GfxWritten()
  const text = bytesOf('aé😀b')
  const read = (start: i32, count: i32): string => {
    gfxPushComposed(text, toI32(text.length), start, count)
    said.take()
    return `${said.wrote === GFX_WROTE_COMPOSED} ${said.from} ${said.to} ${said.length}`
  }
  t.eqStr('the cursor after two characters', read(2, 1), 'true 3 7 8')
  t.eqStr('without one it is at the end', read(-1, -1), 'true 8 8 8')
  t.eqStr('and never past it', read(90, 2000000000), 'true 8 8 8')
}

export const main = (): i32 => {
  const t = new Suite('ui_text_input_outside')
  composing(new World(t, makeUi(new Rt())))
  composedAndChanged(new World(t, makeUi(new Rt())))
  clickedAway(new World(t, makeUi(new Rt())))
  composedOver(new World(t, makeUi(new Rt())))
  typedAtOnce(new World(t, makeUi(new Rt())))
  composedAway(new World(t, makeUi(new Rt())))
  heardByProgram(new World(t, makeUi(new Rt())))
  heardInWindow(new World(t, makeUi(new Rt())))
  composedTooLong(new World(t, makeUi(new Rt())))
  pageComposing(new World(t, makeUi(new Rt())))
  pasting(new World(t, makeUi(new Rt())))
  pastedAway(new World(t, makeUi(new Rt())))
  capped(new World(t, makeUi(new Rt())))
  copying(new World(t, makeUi(new Rt())))
  programCopies(new World(t, makeUi(new Rt())))
  secret(new World(t, makeUi(new Rt())))
  reopened(new World(t, makeUi(new Rt())))
  boxed(new World(t, makeUi(new Rt())))
  textDisposed(new World(t, makeUi(new Rt())))
  windowed(new World(t, makeUi(new Rt())))
  counted(t)
  return t.done()
}
