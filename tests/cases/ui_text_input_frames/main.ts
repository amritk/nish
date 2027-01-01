// nish/ui/text-input in a tree: what a key, a move and a scroll redo of a frame, a field in a
// scroll view and in a row of a list, and what a finger on it does.
import { GFX_TEXT, GFX_TEXT_TOUCHED } from 'nish/gfx/text'
import { Rt, Signal, signal, Store, Text } from 'nish/signals'
import {
  ACTION_MOVE,
  ACTION_PRESS,
  ACTION_RELEASE,
  KEY_CHAR,
  KEY_DOWN,
  KEY_END,
  KEY_ENTER,
  KEY_HOME,
  KEY_LEFT,
  MOD_CTRL,
  MOD_SHIFT,
} from 'nish/term'
import { Suite } from 'nish/testing'
import { isNode } from 'nish/ui/events'
import { makeUi, UiNode } from 'nish/ui/node'
import { scrollView } from 'nish/ui/scroll'
import { TextInput, textInput } from 'nish/ui/text-input'
import { Row, virtualList } from 'nish/ui/virtual-list'
import { Named } from '../ui_bind_setters/named'
import { World } from '../ui_text_input_edit/world'

const ITEMS: i32 = 40

// A row of the list and the field that is in it.
class Line {
  readonly row: Row
  readonly field: TextInput

  constructor(row: Row, field: TextInput) {
    this.row = row
    this.field = field
  }
}

class Built {
  readonly lines: Line[] = []
}

const BUILT = new Array<Built | null>(1)
const TEXTS = new Array<Text | null>(40)

const textAt = (i: i32): Text | null => (i >= 0 && i < ITEMS ? TEXTS[i] : null)

// Gives each row that has another item now the text of that one. A program does it in an
// effect that reads the index of its row.
const turnRows = (): void => {
  const built = BUILT[0]
  if (built === null) {
    return
  }
  for (const line of built.lines) {
    const text = textAt(line.row.index.peek())
    if (text !== null && text.ref.node !== line.field.value.ref.node) {
      line.field.show(text)
    }
  }
}

const buildRow = (row: Row): UiNode => {
  const { ui } = row
  const box = ui.row()
  // A row is built before it has an item.
  const field = textInput(ui, new Text(ui.rt, ''))
  const line = new Line(row, field)
  const built = BUILT[0]
  if (built !== null) {
    built.lines.push(line)
  }
  return box.child(field.node.width(100))
}

// How many rows edit the text of an item, and what the last of them shows.
const spellItem = (i: i32): string => {
  let shown = 'none'
  let rows: i32 = 0
  const built = BUILT[0]
  if (built !== null) {
    for (const line of built.lines) {
      if (line.row.index.peek() === i) {
        shown = line.field.shown.text.toStr()
        rows += 1
      }
    }
  }
  return `${rows}: ${shown}`
}

const spell = (text: Text | null): string => text?.ref.peek().toStr() ?? 'none'

// The frames that a key, a move and a scroll ask for.
const redone = (t: Suite): void => {
  const w = new World(t, makeUi(new Rt()))
  const f = w.field('one two three', 0, 60)
  const other = w.field('other', 40, 60)
  w.focus(f)
  const named = new Named(w.ui)
  named.as('page', w.root)
  named.as('field', f.node)
  named.as('view', f.view)
  named.as('body', f.body)
  named.as('label', f.label)
  named.as('caret', f.caret)
  named.as('tint', f.first)
  named.as('middle', f.middle)
  named.as('last', f.last)
  named.as('other', other.node)
  t.eqStr('a frame after nothing', named.frame(), 'layout, paint')
  w.input.key(KEY_LEFT, 0, 0, ACTION_PRESS)
  t.eqStr('a move of the cursor', named.frame(), 'layout field view, paint caret')
  w.input.key(KEY_LEFT, 0, MOD_SHIFT, ACTION_PRESS)
  t.eqStr('a selection', named.frame(), 'layout field view tint, paint caret')
  w.input.key(KEY_HOME, 0, 0, ACTION_PRESS)
  t.eqStr('a move that scrolls', named.frame(), 'layout field view, paint tint caret body middle last label')
  w.input.key(KEY_HOME, 0, 0, ACTION_PRESS)
  t.eqStr('a move to where it is', named.frame(), 'layout, paint')
  w.input.key(KEY_CHAR, 122, MOD_CTRL, ACTION_PRESS)
  t.eqStr('an undo of nothing', named.frame(), 'layout, paint')
  f.insert('x')
  t.eqStr('a letter marks', named.marked(), 'field:layout view:layout body:layout label:layout')
  t.eqStr('a letter', named.frame(), 'layout field view body label, paint caret')
  f.value.set('new')
  t.eqStr('a write of the program', named.frame(), 'layout field view body label, paint')
}

// A field in a scroll view, which shows the cursor and not only the field.
const scrolled = (t: Suite): void => {
  const w = new World(t, makeUi(new Rt()))
  const { ui } = w
  const page = ui.column()
  page.child(ui.row().width(10).height(80).shrink(0))
  const f = textInput(ui, new Text(ui.rt, 'one'))
  page.child(f.node.width(100).shrink(0))
  page.child(ui.row().width(10).height(300).shrink(0))
  const s = scrollView(ui, page)
  s.view.width(200).height(60)
  w.root.child(s.view)
  w.draw()
  t.ok('it starts at the top', s.y.peek() === 0)
  w.focus(f)
  const at = s.y.peek()
  t.ok('the focus brings the field into the view', at > 0 && at < 80)
  s.y.set(200)
  w.draw()
  t.ok('it can be scrolled away', s.y.peek() === 200)
  w.key(KEY_LEFT, 0)
  t.ok('a key brings it back', s.y.peek() > 0 && s.y.peek() <= 90)
  s.y.set(0)
  w.draw()
  w.type('x')
  t.ok('and so does what is typed', s.y.peek() > 0 && s.y.peek() <= 90)
  const was = s.y.peek()
  w.key(KEY_HOME, 0)
  w.key(KEY_END, 0)
  t.ok('the field has Home and End, not the view', s.y.peek() === was && f.cursor.peek() === 4)
  w.key(KEY_DOWN, 0)
  t.ok('an arrow that it has no use for goes to the view', s.y.peek() > was)
  s.y.set(200)
  w.draw()
  f.value.set('written')
  w.draw()
  t.ok('a write of the program shows the cursor too', s.y.peek() <= 90)
  w.input.focus.blur()
  s.y.set(200)
  w.draw()
  f.value.set('again')
  w.draw()
  t.ok('but scrolls nothing without the focus', s.y.peek() === 200)
}

// A row of a list that gets another item while its field has the focus.
const listed = (t: Suite): void => {
  const rt = new Rt()
  const w = new World(t, makeUi(rt))
  const { ui } = w
  const built = new Built()
  BUILT[0] = built
  for (let i: i32 = 0; i < ITEMS; i++) {
    TEXTS[i] = new Text(rt, `item ${i}`)
  }
  const count: Signal<i32> = signal(rt, ITEMS)
  const list = virtualList(ui, count, 20, buildRow)
  list.view.width(200).height(100)
  w.root.child(list.view)
  w.draw()
  turnRows()
  w.draw()
  if (built.lines.length < 2) {
    t.fail('the second row has a field', 'none')
    return
  }
  const { field } = built.lines[1]
  w.focus(field)
  w.type('!')
  t.eqStr('the field writes the text of its item', spell(TEXTS[1]), 'item 1!')
  w.compose('ab', 2)
  t.eqStr('which has nothing of a composition', spell(TEXTS[1]), 'item 1!')
  list.scroll.y.set(400)
  w.draw()
  turnRows()
  w.draw()
  t.eqStr('the composition goes into the item it was for', spell(TEXTS[1]), 'item 1!ab')
  const now = spell(field.value)
  t.ok('which has no letter of the first', now.startsWith('item ') && !now.includes('!'))
  t.ok('the cursor is at its end', field.cursor.peek() === toI32(now.length))
  t.ok('the list has the focus', isNode(ui.routing.focused, list.view))
  w.type('?')
  t.eqStr('what is typed goes nowhere', spell(field.value), now)
  t.ok('and the item from before cannot be undone in it', !field.undo())
  list.scroll.y.set(0)
  w.draw()
  turnRows()
  w.draw()
  t.eqStr('one row shows the item, as it was left', spellItem(1), '1: item 1!ab')
}

const swipe = (w: World, from: f64, to: f64, now: f64): void => {
  w.input.touch(1, 20, from, ACTION_PRESS, now)
  w.draw()
  for (let i: i32 = 1; i <= 5; i++) {
    w.input.touch(1, 20, from + ((to - from) * toF64(i)) / 5, ACTION_MOVE, now + toF64(i) * 100)
    w.draw()
  }
  w.input.touch(1, 20, to, ACTION_RELEASE, now + 900)
  w.draw()
}

// A tap puts the cursor, and a finger that moves scrolls.
const tapped = (t: Suite): void => {
  const w = new World(t, makeUi(new Rt()))
  const { ui } = w
  const page = ui.column()
  const f = textInput(ui, new Text(ui.rt, 'one two'))
  page.child(f.node.width(150).shrink(0))
  page.child(ui.row().width(10).height(300).shrink(0))
  const s = scrollView(ui, page)
  s.view.width(200).height(60)
  w.root.child(s.view)
  w.draw()
  const x = f.view.x() + 24
  const y = f.view.y() + 5
  w.input.touch(1, x, y, ACTION_PRESS, 0)
  w.draw()
  t.ok('a finger that lands takes no focus', ui.routing.focused === null)
  t.eqI32('and the host is told that it is on a field', GFX_TEXT[GFX_TEXT_TOUCHED], 1)
  w.input.touch(1, x, y, ACTION_RELEASE, 50)
  w.draw()
  t.ok('a tap does', isNode(ui.routing.focused, f.node))
  w.is('and puts the cursor', f, 'on|e two')
  t.eqI32('the finger is off the field', GFX_TEXT[GFX_TEXT_TOUCHED], 0)
  w.key(KEY_HOME, 0)
  swipe(w, 25, 5, 1000)
  t.ok('a finger that moves scrolls the page', s.y.peek() > 0)
  w.is('and neither moves the cursor nor selects', f, '|one two')
  w.input.touch(1, 5, 55, ACTION_PRESS, 3000)
  w.draw()
  t.eqI32('a finger beside the field is on none', GFX_TEXT[GFX_TEXT_TOUCHED], 0)
  w.input.touch(1, 5, 55, ACTION_RELEASE, 3050)
}

// A finger on the text of a field with more rows than it shows.
const pulled = (t: Suite): void => {
  const w = new World(t, makeUi(new Rt()))
  const f = w.field('a long text of one row, wider than its field', 0, 60)
  w.focus(f)
  w.key(KEY_HOME, 0)
  w.input.touch(1, 50, 8, ACTION_PRESS, 0)
  w.input.touch(1, 30, 8, ACTION_MOVE, 100)
  w.input.touch(1, 10, 8, ACTION_MOVE, 200)
  w.draw()
  const at = f.scroll.peek()
  t.ok('a finger across the row scrolls it', at > 0)
  w.input.touch(1, 10, 8, ACTION_RELEASE, 1500)
  w.draw()
  w.is('and leaves the cursor', f, '|a long text of one row, wider than its field')
  t.ok('it stays there', f.scroll.peek() === at)
  w.key(KEY_ENTER, 0)
  t.ok('a key that changes nothing scrolls nothing', f.scroll.peek() === at)
}

export const main = (): i32 => {
  const t = new Suite('ui_text_input_frames')
  redone(t)
  scrolled(t)
  listed(t)
  tapped(t)
  pulled(t)
  return t.done()
}
