// A text field by keyboard and by pointer: what is typed, where the cursor goes, what is
// selected, and what Ctrl+Z takes back.
import { Rt, Store } from 'nish/signals'
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  KEY_BACKSPACE,
  KEY_CHAR,
  KEY_DELETE,
  KEY_DOWN,
  KEY_END,
  KEY_ENTER,
  KEY_HOME,
  KEY_LEFT,
  KEY_PAGE_DOWN,
  KEY_PAGE_UP,
  KEY_RIGHT,
  KEY_SPACE,
  KEY_TAB,
  KEY_UP,
  MOD_ALT,
  MOD_CTRL,
  MOD_SHIFT,
  MOD_SUPER,
  MOUSE_RIGHT,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { Ui, makeUi } from 'nish/ui/node'
import { Face } from 'nish/ui/text'
import { TextInput, typeText } from 'nish/ui/text-input'
import { fixture } from '../ui_text_lines/spell'
import { World } from './world'

const typing = (w: World): void => {
  const f = w.field('', 0, 200)
  w.type('a')
  w.is('text goes nowhere without the focus', f, '|')
  w.focus(f)
  w.type('h')
  w.type('é')
  w.type('😀')
  w.is('what is typed goes to the cursor', f, 'hé😀|')
  w.key(KEY_LEFT, 0)
  w.is('Left goes over a whole character', f, 'hé|😀')
  w.key(KEY_LEFT, 0)
  w.key(KEY_LEFT, 0)
  w.key(KEY_LEFT, 0)
  w.is('and stops at the start', f, '|hé😀')
  w.key(KEY_RIGHT, 0)
  w.key(KEY_RIGHT, 0)
  w.is('Right goes over a whole character', f, 'hé|😀')
  w.key(KEY_DELETE, 0)
  w.is('Delete erases the character after', f, 'hé|')
  w.key(KEY_DELETE, 0)
  w.is('and nothing at the end', f, 'hé|')
  w.key(KEY_BACKSPACE, 0)
  w.is('Backspace erases the one before', f, 'h|')
  w.key(KEY_BACKSPACE, 0)
  w.key(KEY_BACKSPACE, 0)
  w.is('and nothing at the start', f, '|')
  w.t.ok('typeText types', typeText(w.ui, 'two words'))
  w.is('as the keyboard does', f, 'two words|')
}

const words = (w: World): void => {
  const f = w.field('one two, tëst(x)  end', 0, 200)
  w.focus(f)
  w.key(KEY_HOME, 0)
  w.is('Home goes to the start', f, '|one two, tëst(x)  end')
  w.key(KEY_RIGHT, MOD_CTRL)
  w.is('Ctrl+Right goes over a word', f, 'one| two, tëst(x)  end')
  w.key(KEY_RIGHT, MOD_ALT)
  w.is('and so does Alt+Right', f, 'one two|, tëst(x)  end')
  w.key(KEY_RIGHT, MOD_CTRL)
  w.is('and over marks', f, 'one two,| tëst(x)  end')
  w.key(KEY_RIGHT, MOD_CTRL)
  w.is('and over a word with other letters', f, 'one two, tëst|(x)  end')
  w.key(KEY_END, 0)
  w.key(KEY_LEFT, MOD_CTRL)
  w.is('Ctrl+Left goes to the start of a word', f, 'one two, tëst(x)  |end')
  w.key(KEY_LEFT, MOD_CTRL)
  w.is('and over blanks and a mark', f, 'one two, tëst(x|)  end')
  w.key(KEY_BACKSPACE, MOD_CTRL)
  w.is('Ctrl+Backspace erases a word', f, 'one two, tëst(|)  end')
  w.key(KEY_DELETE, MOD_CTRL)
  w.is('and Ctrl+Delete the one after', f, 'one two, tëst(|  end')
  w.key(KEY_LEFT, MOD_SUPER)
  w.is('Super+Left goes to the start of the line', f, '|one two, tëst(  end')
  w.key(KEY_DELETE, MOD_ALT)
  w.is('Alt+Delete erases a word', f, '| two, tëst(  end')
  w.key(KEY_END, 0)
  w.key(KEY_BACKSPACE, MOD_ALT)
  w.is('and so does Alt+Backspace', f, ' two, tëst(  |')
  w.key(KEY_LEFT, MOD_ALT)
  w.is('and Alt+Left goes over one', f, ' two, tëst|(  ')
}

const selecting = (w: World): void => {
  const f = w.field('hello world', 0, 200)
  w.focus(f)
  w.key(KEY_HOME, 0)
  w.key(KEY_RIGHT, MOD_SHIFT)
  w.key(KEY_RIGHT, MOD_SHIFT)
  w.is('Shift selects', f, '^he|llo world')
  w.key(KEY_RIGHT, 0)
  w.is('Right goes to the end of a selection', f, 'he|llo world')
  w.key(KEY_RIGHT, MOD_SHIFT | MOD_CTRL)
  w.key(KEY_LEFT, 0)
  w.is('and Left to its start', f, 'he|llo world')
  w.key(KEY_END, MOD_SHIFT)
  w.is('Shift+End selects the rest', f, 'he^llo world|')
  w.type('y')
  w.is('typing replaces the selection', f, 'hey|')
  w.ctrl('a')
  w.is('Ctrl+A selects all', f, '^hey|')
  w.key(KEY_BACKSPACE, 0)
  w.is('Backspace erases the selection only', f, '|')
  w.ctrl('z')
  w.is('undo brings it back selected', f, '^hey|')
  f.select(2, 1)
  w.draw()
  w.is('the program can select', f, 'h|e^y')
  f.select(-5, 90)
  w.draw()
  w.is('and not outside the text', f, '^hey|')
}

const undoing = (w: World): void => {
  const f = w.field('', 0, 200)
  w.focus(f)
  for (const c of ['o', 'n', 'e', ' ', 't', 'w', 'o']) {
    w.type(c)
  }
  w.ctrl('z')
  w.is('undo takes a word back', f, 'one |')
  w.ctrl('z')
  w.is('and then the one before', f, '|')
  w.ctrl('z')
  w.is('and nothing more', f, '|')
  w.ctrl('y')
  w.is('Ctrl+Y does it again', f, 'one |')
  w.chord('z', MOD_CTRL | MOD_SHIFT)
  w.is('and so does Ctrl+Shift+Z', f, 'one two|')
  w.key(KEY_BACKSPACE, 0)
  w.key(KEY_BACKSPACE, 0)
  w.ctrl('z')
  w.is('what was erased comes back at once', f, 'one two|')
  w.key(KEY_LEFT, 0)
  w.type('x')
  w.key(KEY_RIGHT, 0)
  w.type('y')
  w.is('typing in two places', f, 'one twxoy|')
  w.ctrl('z')
  w.is('is undone in two steps', f, 'one twxo|')
  w.ctrl('z')
  w.is('where it was typed', f, 'one tw|o')
  w.type('z')
  w.ctrl('y')
  w.is('an edit after undo ends what could be done again', f, 'one twz|o')
  w.t.ok('undo says whether it did', f.undo() && f.redo() && !f.redo())
  f.value.set('other')
  w.draw()
  w.is('a write of the program is shown, with the cursor inside', f, 'other|')
  w.ctrl('z')
  w.is('and is not undone', f, 'other|')
}

const lines = (t: Suite): void => {
  const font = fixture()
  if (font === null) {
    t.fail('the font', 'was not read')
    return
  }
  const face = new Face(font)
  const ui = makeUi(new Rt())
  ui.font(face)
  const w = new World(t, ui)
  const f = w.field('one\ntwo longer\n\nend', 0, 200).multiline()
  const ended = w.field('a\n', 200, 200).multiline()
  w.draw()
  w.draw()
  t.ok('an empty last line has room in the field', ended.node.h() >= 2 * ended.lineHigh())
  t.eqF64('so there is nothing to scroll', ended.end, 0)
  w.focus(f)
  f.select(9, 9)
  w.draw()
  w.is('a place in the second line', f, 'one\ntwo l|onger\n\nend')
  w.key(KEY_UP, 0)
  w.is('Up goes to the end of a shorter line', f, 'one|\ntwo longer\n\nend')
  w.key(KEY_DOWN, 0)
  w.is('and Down back to the same column', f, 'one\ntwo l|onger\n\nend')
  w.key(KEY_DOWN, 0)
  w.key(KEY_DOWN, 0)
  w.is('an empty line is a line', f, 'one\ntwo longer\n\nend|')
  w.key(KEY_HOME, 0)
  w.is('Home goes to the start of the line', f, 'one\ntwo longer\n\n|end')
  w.key(KEY_ENTER, 0)
  w.is('Enter breaks the line', f, 'one\ntwo longer\n\n\n|end')
  w.key(KEY_HOME, MOD_CTRL)
  w.is('Ctrl+Home goes to the start of the text', f, '|one\ntwo longer\n\n\nend')
  w.key(KEY_DOWN, MOD_SHIFT)
  w.is('Shift+Down selects a line', f, '^one\n|two longer\n\n\nend')
  const g = w.field('abcdefgh\nab\nabcdefgh', 100, 200).multiline()
  w.focus(g)
  g.select(8, 8)
  w.key(KEY_DOWN, 0)
  w.key(KEY_DOWN, 0)
  w.is('Down twice keeps the column', g, 'abcdefgh\nab\nabcdefgh|')
  w.key(KEY_UP, 0)
  g.select(11, 11)
  w.key(KEY_DOWN, 0)
  w.is('and one after a move is from where that went', g, 'abcdefgh\nab\nab|cdefgh')
  columns(w, g)
}

// What brings the cursor back to where Up or Down left it makes its column the new one.
const columns = (w: World, g: TextInput): void => {
  const clip = (): void => {
    g.select(8, 8)
    w.key(KEY_DOWN, 0)
  }
  clip()
  w.key(KEY_LEFT, 0)
  w.key(KEY_RIGHT, 0)
  w.key(KEY_DOWN, 0)
  w.is('Left and Right', g, 'abcdefgh\nab\nab|cdefgh')
  clip()
  w.type('x')
  w.key(KEY_BACKSPACE, 0)
  w.key(KEY_DOWN, 0)
  w.is('an edit', g, 'abcdefgh\nab\nab|cdefgh')
  clip()
  w.select(9, 9)
  w.select(11, 11)
  w.key(KEY_DOWN, 0)
  w.is('a move of the host', g, 'abcdefgh\nab\nab|cdefgh')
  g.value.set('abcdefgh\nabx\nabcdefgh')
  g.select(11, 11)
  w.key(KEY_DELETE, 0)
  clip()
  g.undo()
  w.key(KEY_DOWN, 0)
  w.is('an undo', g, 'abcdefgh\nabx\nab|cdefgh')
  g.value.set('abcdefgh\na\nabcdefgh')
  g.select(10, 10)
  w.type('b')
  g.undo()
  g.select(9, 9)
  w.key(KEY_DOWN, 0)
  g.redo()
  w.key(KEY_DOWN, 0)
  w.is('and a redo', g, 'abcdefgh\nab\nab|cdefgh')
  const { rt } = w.ui
  const h = w.field('', 300, 400).multiline()
  w.focus(h)
  rt.begin()
  h.insert('one\ntwo')
  w.input.key(KEY_UP, 0, 0, ACTION_PRESS)
  rt.end()
  w.draw()
  w.is('Up from what the same frame put there is from its line', h, 'one|\ntwo')
}

const pointing = (w: World): void => {
  // Without a font each byte is 12 pixels wide at 16 pixels: 6 / 8 of its size.
  const f = w.field('hello big world', 100, 300)
  w.draw()
  const x = toI32(f.label.x())
  const y = toI32(f.label.y()) + 4
  const each = toI32((f.label.fontPx * 6) / 8)
  w.click(x + each * 2 + 1, y)
  w.is('a click puts the cursor there', f, 'he|llo big world')
  w.t.ok('and gives the field the focus', f.node.states().focused.get())
  w.mouse(ACTION_PRESS, x + each * 6 + 1, y, MOD_SHIFT)
  w.mouse(ACTION_RELEASE, x + each * 6 + 1, y, 0)
  w.is('Shift and a click select', f, 'he^llo |big world')
  w.mouse(ACTION_PRESS, x + each * 6 + 1, y + 1, 0)
  w.mouse(ACTION_MOVE, x + each * 9 + 1, y, 0)
  w.mouse(ACTION_RELEASE, x + each * 9 + 1, y, 0)
  w.is('a drag selects', f, 'hello ^big| world')
  w.mouse(ACTION_MOVE, x + 1, y, 0)
  w.is('until the button is up', f, 'hello ^big| world')
  w.click(x + each * 11 + 1, y)
  w.click(x + each * 11 + 1, y)
  w.is('a double click selects a word', f, 'hello big ^world|')
  w.click(x + each * 11 + 1, y)
  w.is('and a third the line', f, '^hello big world|')
  w.click(x + 1, y)
  w.mouse(ACTION_PRESS, x + each * 2 + 1, y, 0)
  w.input.leave()
  w.mouse(ACTION_MOVE, x + each * 9 + 1, y, 0)
  w.is('a press that the window left does not go on when the pointer is back', f, 'he|llo big world')
  w.input.pointer(toF64(x + each * 4 + 1), toF64(y), MOUSE_RIGHT, 0, ACTION_PRESS)
  w.mouse(ACTION_MOVE, x + each * 9 + 1, y, 0)
  w.is('nor with another button', f, 'he|llo big world')
  w.mouse(ACTION_PRESS, x + each * 7 + 1, y, 0)
  w.input.leave()
  w.input.pointer(toF64(x + each * 4 + 1), toF64(y), MOUSE_RIGHT, 0, ACTION_PRESS)
  w.mouse(ACTION_MOVE, x + each * 9 + 1, y, 0)
  w.is('though that is the next thing it hears of', f, 'hello b|ig world')
}

const passing = (w: World): void => {
  const f = w.field('a', 0, 200)
  const g = w.field('b', 100, 200)
  w.focus(f)
  w.key(KEY_TAB, 0)
  w.t.ok('Tab goes to the next field', g.node.states().focused.get())
  w.type('c')
  w.is('which is typed in', g, 'bc|')
  w.is('and the other is not', f, 'a|')
}

// What the node a field is in gets of the keys that go up and down.
class Passed {
  keys: i32 = 0
}

const PASSED = new Array<Store<Passed> | null>(1)

const updatePassed = (_rt: Rt, n: i32): boolean => PASSED[0]?.update(n) ?? false

const countPassed = (p: Passed): void => {
  p.keys += 1
}

const upAndDown = (w: World): void => {
  const { rt } = w.ui
  const passed = new Passed()
  const store = new Store<Passed>(rt, rt.addStore(updatePassed))
  PASSED[0] = store
  w.root.onKey(store.handler(passed, countPassed))
  const one = w.field('abc', 0, 200)
  w.focus(one)
  one.select(1, 1)
  w.key(KEY_UP, 0)
  w.key(KEY_DOWN, 0)
  w.key(KEY_PAGE_UP, 0)
  w.key(KEY_PAGE_DOWN, 0)
  w.is('on one line the keys up and down leave the cursor', one, 'a|bc')
  w.t.eqI32('and go on to the node it is in', passed.keys, 4)

  // It takes a font for a text to have lines.
  const font = fixture()
  if (font === null) {
    w.t.fail('the made font', 'no font')
    return
  }
  w.ui.font(new Face(font))
  const f = w.field('one\ntwo\nsix\nten\nend', 100, 200).multiline()
  f.node.height(toI32(3 * f.lineHigh()))
  w.focus(f)
  f.select(1, 1)
  w.draw()
  passed.keys = 0
  w.key(KEY_PAGE_DOWN, 0)
  w.is('Page Down goes by what the field shows', f, 'one\ntwo\ns|ix\nten\nend')
  w.key(KEY_PAGE_DOWN, MOD_SHIFT)
  w.is('with Shift it selects, and stops at the last line', f, 'one\ntwo\ns^ix\nten\ne|nd')
  w.key(KEY_PAGE_UP, 0)
  w.is('Page Up goes as far back', f, 'one\ntwo\ns|ix\nten\nend')
  w.key(KEY_PAGE_UP, 0)
  w.key(KEY_UP, 0)
  w.is('Up in the first line goes to the start', f, '|one\ntwo\nsix\nten\nend')
  w.t.eqI32('which the field keeps for itself', passed.keys, 0)
  w.key(KEY_UP, 0)
  w.t.eqI32('and from there Up goes on', passed.keys, 1)
  f.select(17, 17)
  w.draw()
  w.key(KEY_DOWN, 0)
  w.is('Down in the last line goes to the end', f, 'one\ntwo\nsix\nten\nend|')
  w.key(KEY_DOWN, 0)
  w.t.eqI32('and from there Down goes on', passed.keys, 2)
}

// What is typed in one go is taken back 256 bytes at a time, so that no undo takes all of it.
const longRun = (w: World): void => {
  const f = w.field('', 0, 400)
  w.focus(f)
  for (let i: i32 = 0; i < 300; i++) {
    w.type('a')
  }
  w.t.ok('a long run of typing can be taken back', f.undo())
  w.t.eqI32('and one undo leaves the first 256 bytes of it', f.value.ref.peek().length, 256)
  w.t.ok('which the next one takes', f.undo())
  w.is('and nothing is left', f, '|')
}

// Each word is a step of 36 bytes: its own 4, and 32 for the change.
const bounding = (w: World): void => {
  const f = w.field('', 0, 400).undoBytes(128)
  w.focus(f)
  w.type('one ')
  w.type('two ')
  w.type('six ')
  w.type('ten ')
  w.t.ok('undo within its bytes has the last changes', f.undo() && f.undo())
  w.is('from the newest back', f, 'one two |')
  w.t.ok('and has forgotten the oldest', !f.undo())
  f.insert('nine')
  f.insert('a text that is on its own longer than all of the bytes that undo may take for this field of one line')
  w.t.ok('a change that is larger than all of it is not kept', !f.undo())
  f.insert('one ')
  f.insert('a text of seventy bytes, which takes more than three quarters of them.')
  w.t.ok('one that fits is kept, however large', f.undo())
  w.t.ok('without what was before it', !f.undo())
  // Each Backspace is a step of 33 bytes, and one undo takes them back together.
  f.insert('abcd')
  w.key(KEY_BACKSPACE, 0)
  w.key(KEY_BACKSPACE, 0)
  w.key(KEY_BACKSPACE, 0)
  w.t.ok('nor is one of several steps cut short', f.undo())
  w.t.ok('which also leaves nothing before it', !f.undo())
  f.insert('a')
  f.undoBytes(0)
  w.t.ok('and with no bytes nothing is', !f.undo())
  f.insert('b')
  w.t.ok('then or later', !f.undo())
  const g = w.field('abcdefghij', 30, 400)
  w.focus(g)
  w.key(KEY_HOME, 0)
  w.type('one ')
  w.type('two ')
  w.type('six ')
  w.type('ten ')
  w.t.ok('four words are taken back', g.undo() && g.undo() && g.undo() && g.undo())
  g.undoBytes(128)
  w.t.ok('a step whose text needs a forgotten one is not made again', !g.redo())
  w.is('and nothing goes to a wrong place', g, '|abcdefghij')
}

// What a program writes is there at once for what the same handler does next.
const writing = (w: World): void => {
  const f = w.field('hello', 0, 400)
  const { rt } = w.ui
  w.focus(f)
  rt.begin()
  f.value.set('')
  w.t.ok('text goes into what the program has just emptied', f.insert('new'))
  rt.end()
  w.draw()
  w.is('and is all there is', f, 'new|')
  f.select(2, 2)
  w.draw()
  rt.begin()
  f.value.set('né')
  w.t.ok('a cursor that is now inside a character moves out of it', f.insert('x'))
  rt.end()
  w.draw()
  w.is('to its start', f, 'nx|é')
  f.value.set('one')
  f.insert(' two')
  w.draw()
  f.value.dispose()
  w.t.ok('the text that is gone has nothing to undo', !f.undo())
  const g = w.field('hello', 100, 400)
  w.focus(g)
  g.insert(' you')
  rt.begin()
  g.cursor.set(90)
  g.anchor.set(90)
  w.t.ok('a cursor that was set past the end', g.insert('!'))
  g.cursor.set(-7)
  w.input.key(KEY_LEFT, 0, MOD_SHIFT, ACTION_PRESS)
  rt.end()
  w.draw()
  w.is('is at the end for what comes next', g, '|hello you!^')
  w.t.ok('and leaves what can be undone', g.undo() && g.undo())
  w.draw()
  w.is('which is all of it', g, 'hello|')
  g.value.set('né')
  w.draw()
  g.insert('')
  rt.begin()
  g.select(0, 0)
  g.cursor.set(2)
  g.anchor.set(2)
  w.t.ok('and one inside a character', g.insert('x'))
  rt.end()
  w.draw()
  w.is('is before it', g, 'nx|é')
  rt.begin()
  g.insert('yz')
  w.input.key(KEY_LEFT, 0, MOD_SHIFT, ACTION_PRESS)
  w.input.key(KEY_CHAR, 99, MOD_CTRL, ACTION_PRESS)
  w.input.key(KEY_END, 0, 0, ACTION_PRESS)
  rt.end()
  w.draw()
  w.t.eqStr('what was just typed can be copied', w.copied(), 'z')
  w.is('and End goes to where it ends now', g, 'nxyzé|')
  g.select(0, 0)
  rt.begin()
  g.insert('longer')
  w.input.key(KEY_END, 0, 0, ACTION_PRESS)
  rt.end()
  w.draw()
  w.is('also when nothing looked at the text before', g, 'longernxyzé|')
}

class Outside {
  readonly ui: Ui
  heard: i32 = 0

  constructor(ui: Ui) {
    this.ui = ui
  }
}

const OUTSIDE = new Array<Store<Outside> | null>(1)

const updateOutside = (_rt: Rt, n: i32): boolean => {
  const store = OUTSIDE[0]
  return store !== null && store.update(n)
}

const hearOutside = (o: Outside): void => {
  o.heard += 1
}

// A Space with a modifier writes nothing, so it can be a shortcut of what the field is in.
const spaces = (w: World): void => {
  const { ui } = w
  const f = w.field('a', 0, 200)
  const store = new Store<Outside>(ui.rt, ui.rt.addStore(updateOutside))
  OUTSIDE[0] = store
  const outside = new Outside(ui)
  w.root.onKey(store.handler(outside, hearOutside))
  w.focus(f)
  w.key(KEY_SPACE, 0)
  w.key(KEY_SPACE, MOD_SHIFT)
  w.key(KEY_SPACE, MOD_CTRL | MOD_ALT)
  w.t.eqI32('a Space that writes one is of the field', outside.heard, 0)
  w.key(KEY_SPACE, MOD_CTRL)
  w.key(KEY_SPACE, MOD_ALT)
  w.key(KEY_SPACE, MOD_SUPER)
  w.t.eqI32('and one that does not goes to what it is in', outside.heard, 3)
  w.is('which leaves the text', f, 'a|')
}

const password = (w: World): void => {
  const f = w.field('', 0, 400).password()
  w.focus(f)
  w.type('correct ')
  w.type('horse')
  w.ctrl('z')
  w.is('undo does not show where the words of a password are', f, '|')
}

// Taller than a million pixels.
const tall = (t: Suite): void => {
  const font = fixture()
  if (font === null) {
    t.fail('the font', 'was not read')
    return
  }
  const ui = makeUi(new Rt())
  ui.font(new Face(font))
  const w = new World(t, ui)
  const f = w.field('', 0, 400).multiline()
  const bytes = new Array<u8>(70000)
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = 10
  }
  f.value.set(String.fromBytes(bytes, 0, toI32(bytes.length)))
  w.focus(f)
  f.select(0, 70000)
  w.draw()
  w.t.ok('a selection is as high as its text, however high that is', f.middle.h() > 1000000)
}

export const main = (): i32 => {
  const t = new Suite('ui_text_input_edit')
  typing(new World(t, makeUi(new Rt())))
  words(new World(t, makeUi(new Rt())))
  selecting(new World(t, makeUi(new Rt())))
  undoing(new World(t, makeUi(new Rt())))
  bounding(new World(t, makeUi(new Rt())))
  writing(new World(t, makeUi(new Rt())))
  spaces(new World(t, makeUi(new Rt())))
  password(new World(t, makeUi(new Rt())))
  tall(t)
  lines(t)
  pointing(new World(t, makeUi(new Rt())))
  passing(new World(t, makeUi(new Rt())))
  upAndDown(new World(t, makeUi(new Rt())))
  longRun(new World(t, makeUi(new Rt())))
  return t.done()
}
