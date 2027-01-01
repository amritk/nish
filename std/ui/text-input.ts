/**
 * `nish/ui/text-input` — a field a person types text into, on one line or on several. It
 * edits a `Text` of yours in place, so what you read is what the field shows.
 *
 *     import { Rt, Text } from "nish/signals"
 *     import { Input } from "nish/ui/events"
 *     import { makeUi } from "nish/ui/node"
 *     import { textInput, typeText } from "nish/ui/text-input"
 *
 *     export const main = (): i32 => {
 *       const rt = new Rt()
 *       const ui = makeUi(rt)
 *       ui.viewport(200, 100, 1)
 *       const name = new Text(rt, "Ada")
 *       const field = textInput(ui, name)
 *       ui.column().child(field.node)
 *       ui.dirty.frame()
 *       const input = new Input(ui)
 *       input.focus.focus(field.node)
 *       typeText(ui, " Lovelace")
 *       console.log(name.get().toStr()) // Ada Lovelace
 *       field.undo()
 *       console.log(name.get().toStr()) // Ada
 *       return 0
 *     }
 *
 * **Every position is a byte.** `cursor` and `anchor` count the bytes of the text, as
 * `Text.splice` does. The selection is what lies between the two. One that you set inside a
 * character, or past the end, goes back to where the character starts.
 *
 * **The keys** are the arrows, Home, End, Page Up, Page Down, Backspace, Delete and Enter.
 * Shift selects. Ctrl or Alt goes by words, and Super to the end of the line. Ctrl or Super
 * with A, C, X, V, Z and Y selects all, copies, cuts, pastes, undoes and does again.
 *
 * A key the field has no use for goes on to the node it is in: Tab, Escape, and on one line
 * Enter, Up, Down and the Page keys. With several lines, Up in the first row goes to the start
 * of the text and Down in the last to its end, and only from there do they go on. An `onKey`
 * on `TextInput.node` gets these keys first. In a window it also gets the key of each
 * character that is typed, and in a browser it does not. The character itself comes as text
 * on both, so an `onKey` that keeps the key does not keep the character out.
 *
 * **Text that comes from outside is cleaned**, whether it is typed, pasted or composed. A
 * control character other than a tab or a line feed is dropped, a carriage return is a line
 * feed, and bytes that are no character become U+FFFD. On one line, a line feed becomes a
 * space. A paste of more than 64 KiB is refused, and so is a copy.
 *
 * **Your own writes win.** When the program changes the text, the field shows it, brings the
 * cursor back inside and forgets what it could undo.
 *
 * A move goes by code point. It can stop inside a flag, or an emoji made of several.
 */

import {
  GFX_CLIPBOARD_BYTES,
  GFX_TEXT,
  GFX_TEXT_ANCHOR,
  GFX_TEXT_ASKER,
  GFX_TEXT_ASKS,
  GFX_TEXT_BOX,
  GFX_TEXT_BOX_BYTES,
  GFX_TEXT_CLIP,
  GFX_TEXT_CURSOR,
  GFX_TEXT_FILL,
  GFX_TEXT_HEIGHT,
  GFX_TEXT_LENGTH,
  GFX_TEXT_MOVES,
  GFX_TEXT_ON,
  GFX_TEXT_TOUCHED,
  GFX_TEXT_TURNS,
  GFX_TEXT_WIDTH,
  GFX_TEXT_X,
  GFX_TEXT_Y,
  GFX_WROTE_COMPOSED,
  GFX_WROTE_COMPOSING,
  GFX_WROTE_EDITED,
  GFX_WROTE_PASTED,
  GFX_WROTE_SELECTED,
  GFX_WROTE_TYPED,
  GfxWritten,
  gfxCopyText,
  gfxListenText,
  gfxNextCount,
} from "../gfx/text"
import { Rt, Signal, Store, Text, TextBuf, signal } from "../signals"
import {
  ACTION_PRESS,
  KEY_BACKSPACE,
  KEY_CHAR,
  KEY_CTRL_C,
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
  KEY_UP,
  MOD_ALT,
  MOD_CTRL,
  MOD_SHIFT,
  MOD_SUPER,
  MOUSE_LEFT,
} from "../term"
import { holds, isNode } from "./events"
import { Ui, UiNode } from "./node"
import { lineHeightOf, sum } from "./text"

const NONE: i32 = 0
const ONE: i32 = 1
const TAB: i32 = 9
const LINE_FEED: i32 = 10
const RETURN: i32 = 13
const SPACE: i32 = 32
const STAR: i32 = 42
const DELETE: i32 = 127

// What a drawing without a font takes for each byte, in eighths of its height.
const FONT_WIDE: f64 = 6
const FONT_HIGH: f64 = 8

// Wider than any line, so that one line never wraps.
const WIDE: f64 = 1000000000

// The largest number of pixels that is made an integer. What is farther counts as this far.
const FARTHEST: f64 = 1000000000

// How much of a page Page Up and Page Down go.
const PAGE: f64 = 0.9

// How strong the selection shows behind the text.
const TINT: f64 = 0.3

// How long after a press, and how near to it, the next one counts as a double click.
const TWICE_MS: f64 = 500
const TWICE_PX: f64 = 4

// How many bytes one undo takes back of what was typed or erased in one go.
const RUN_BYTES: i32 = 256

// What a step that can be undone costs besides its bytes.
const STEP_COST: i32 = 32

// The numbers a step has.
const STEP_WORDS: i32 = 6

const UNDO_BYTES: i32 = 65536

// More steps than any budget has room for.
const MOST_STEPS: i32 = 100000000

// How much of the text the host's box gets, which leaves room to type in it, and how near
// its end the cursor comes before the box moves on.
const BOX_FILL: i32 = 1792
const BOX_EDGE: i32 = 64

/** What an edit is, which says whether the undo of the one before takes it back too. */
enum Edit {
  Other,
  Typing,
  Erasing,
  Composing,
}

/** What a run of characters is, for a move by a word. */
enum Kind {
  Blank,
  Break,
  Word,
  Mark,
}

// ---- bytes and characters ----

const least = (a: i32, b: i32): i32 => (a < b ? a : b)

const most = (a: i32, b: i32): i32 => (a > b ? a : b)

// `a - b`, and 0 when that is below 0.
const less = (a: i32, b: i32): i32 => (b >= 0 && a > b ? a - b : 0)

// A number of whole pixels, and 0 for one that is no number.
const px = (v: f64): i32 => {
  if (v >= FARTHEST) {
    return toI32(FARTHEST)
  }
  if (v <= -FARTHEST) {
    return toI32(-FARTHEST)
  }
  return v > -FARTHEST ? toI32(Math.floor(v)) : 0
}

const isRest = (b: i32): boolean => b >= 128 && b < 192

const byteAt = (t: TextBuf, i: i32): i32 => toI32(t.byte(i))

// Where the character that starts at `i` ends. A byte that starts none takes along the ones
// that cannot start one either, so every end is a place where the text can be cut.
const endOf = (t: TextBuf, i: i32): i32 => {
  let at = sum(i, 1)
  while (at < t.length && isRest(byteAt(t, at))) {
    at = sum(at, 1)
  }
  return least(at, t.length)
}

const startOf = (t: TextBuf, i: i32): i32 => {
  let at = less(i, 1)
  while (at > 0 && isRest(byteAt(t, at))) {
    at = less(at, 1)
  }
  return at
}

// The nearest place at or before `i` where the text can be cut.
const cutOf = (t: TextBuf, i: i32): i32 => {
  let at = least(most(i, 0), t.length)
  while (at > 0 && at < t.length && isRest(byteAt(t, at))) {
    at = less(at, 1)
  }
  return at
}

const countOf = (t: TextBuf): i32 => {
  let count: i32 = 0
  let i: i32 = 0
  while (i < t.length) {
    i = endOf(t, i)
    count = sum(count, 1)
  }
  return count
}

// How many bytes a character that starts with this byte has. One that starts none is on its own.
const sizeOf = (first: i32): i32 => {
  if (first < 0xc0) {
    return 1
  }
  if (first < 0xe0) {
    return 2
  }
  return first < 0xf0 ? 3 : 4
}

// Whether the bytes from `i` up to `end`, which `endOf` gave, are one character of UTF-8.
const isWhole = (t: TextBuf, i: i32, end: i32): boolean => {
  const first = byteAt(t, i)
  const second = byteAt(t, sum(i, 1))
  switch (less(end, i)) {
    case 1:
      return first < 128
    case 2:
      return first >= 0xc2 && first < 0xe0
    case 3:
      return (
        first >= 0xe0 &&
        first < 0xf0 &&
        (first !== 0xe0 || second >= 0xa0) &&
        (first !== 0xed || second < 0xa0)
      )
    case 4:
      return (
        first >= 0xf0 &&
        first < 0xf5 &&
        (first !== 0xf0 || second >= 0x90) &&
        (first !== 0xf4 || second < 0x90)
      )
    default:
      return false
  }
}

const isControl = (c: i32): boolean => (c < SPACE && c !== TAB && c !== LINE_FEED) || c === DELETE

/**
 * Copies a text from outside, without what a text field must not get.
 *
 * @internal
 */
export const cleanText = (from: TextBuf, to: TextBuf, isLine: boolean): void => {
  to.clear()
  let i: i32 = 0
  while (i < from.length) {
    const first = byteAt(from, i)
    // A byte too many after a character is lost, and not the character.
    const end = least(endOf(from, i), sum(i, sizeOf(first)))
    if (!isWhole(from, i, end)) {
      putLost(to)
    } else if (first === LINE_FEED || first === RETURN) {
      // A carriage return and the line feed after it are one line break.
      if (first === LINE_FEED || byteAt(from, end) !== LINE_FEED) {
        to.put(toU8(isLine ? SPACE : LINE_FEED))
      }
    } else if (!isControl(first) && !(first === 0xc2 && byteAt(from, sum(i, 1)) < 0xa0)) {
      for (let k = i; k < end; k++) {
        to.put(from.byte(k))
      }
    }
    i = end
  }
}

// U+FFFD, for bytes that are no character.
const putLost = (to: TextBuf): void => {
  to.put(0xef)
  to.put(0xbf)
  to.put(0xbd)
}

const kindOf = (b: i32): Kind => {
  if (b === LINE_FEED) {
    return Kind.Break
  }
  if (b <= SPACE) {
    return Kind.Blank
  }
  const isLetter = (b >= 97 && b <= 122) || (b >= 65 && b <= 90) || (b >= 48 && b <= 57)
  return isLetter || b === 95 || b >= 128 ? Kind.Word : Kind.Mark
}

const kindAt = (t: TextBuf, i: i32): Kind => kindOf(byteAt(t, i))

// Skips what is of one kind.
const runAfter = (t: TextBuf, i: i32, kind: Kind): i32 => {
  let at = i
  while (at < t.length && kindAt(t, at) === kind) {
    at = sum(at, 1)
  }
  return at
}

const runBefore = (t: TextBuf, i: i32, kind: Kind): i32 => {
  let at = i
  while (at > 0 && kindAt(t, less(at, 1)) === kind) {
    at = less(at, 1)
  }
  return at
}

const wordAfter = (t: TextBuf, i: i32): i32 => {
  if (kindAt(t, i) === Kind.Break) {
    return least(sum(i, 1), t.length)
  }
  const at = runAfter(t, i, Kind.Blank)
  const kind = kindAt(t, at)
  return kind === Kind.Break ? at : runAfter(t, at, kind)
}

const wordBefore = (t: TextBuf, i: i32): i32 => {
  if (i > 0 && kindAt(t, less(i, 1)) === Kind.Break) {
    return less(i, 1)
  }
  const at = runBefore(t, i, Kind.Blank)
  const kind = kindAt(t, less(at, 1))
  return kind === Kind.Break ? at : runBefore(t, at, kind)
}

/** A text that is written over by the next one, which says whether that is another. */
class Draft {
  readonly text: TextBuf = new TextBuf()
  at: i32 = 0
  isChanged: boolean = false

  open(): void {
    this.at = 0
    this.isChanged = false
  }

  put(b: u8): void {
    const { at, text } = this
    if (at >= text.length) {
      text.put(b)
      this.isChanged = true
    } else if (text.byte(at) !== b) {
      text.poke(at, b)
      this.isChanged = true
    }
    this.at = sum(at, 1)
  }

  close(): void {
    if (this.text.length > this.at) {
      this.text.length = this.at
      this.isChanged = true
    }
  }
}

// ---- undo ----

/**
 * What was changed, in one buffer of bytes and one of numbers, so that a step makes no
 * object. A step is where it is, how many bytes went and came, the cursor and the anchor
 * from before, and whether it is undone together with the one before it.
 */
class Log {
  readonly bytes: TextBuf = new TextBuf()
  readonly words: i32[] = []
  budget: i32 = UNDO_BYTES
  /** How many steps there are, and how many of them are not undone. */
  count: i32 = 0
  done: i32 = 0
  /** Where the bytes of the first undone step are. */
  at: i32 = 0
  cost: i32 = 0

  clear(): void {
    this.count = 0
    this.done = 0
    this.at = 0
    this.cost = 0
    this.bytes.length = 0
  }

  // Where the number `i` of a step is.
  private place(step: i32, i: i32): i32 {
    return sum(step >= 0 && step < MOST_STEPS ? step * STEP_WORDS : NONE, i)
  }

  word(step: i32, i: i32): i32 {
    const { words } = this
    const k = this.place(step, i)
    return k >= 0 && k < toI32(words.length) ? words[k] : 0
  }

  private write(step: i32, i: i32, v: i32): void {
    const { words } = this
    const k = this.place(step, i)
    if (k >= 0 && k < toI32(words.length)) {
      words[k] = v
    } else {
      words.push(v)
    }
  }

  /** How many bytes a step has. */
  size(step: i32): i32 {
    return sum(this.word(step, 1), this.word(step, 2))
  }

  isJoined(step: i32): boolean {
    return step >= 0 && step < this.count && this.word(step, 5) !== 0
  }

  /** Whether text at `from` goes on where the last step put its own. */
  goesOn(from: i32): boolean {
    const last = less(this.done, 1)
    return this.done > 0 && this.done === this.count && sum(this.word(last, 0), this.word(last, 2)) === from
  }

  /** Takes a change into the last step, or makes a step of it, before it is made. */
  note(from: i32, to: i32, text: TextBuf, now: TextBuf, cursor: i32, anchor: i32, isJoined: boolean): void {
    this.forget()
    const { bytes, done } = this
    const removed = less(to, from)
    const size = sum(removed, text.length)
    if (sum(size, STEP_COST) > this.budget) {
      this.clear()
      return
    }
    const last = less(done, 1)
    const isLonger = isJoined && removed === 0 && this.goesOn(from)
    if (isLonger) {
      this.write(last, 2, sum(this.word(last, 2), text.length))
    } else {
      this.write(done, 0, from)
      this.write(done, 1, removed)
      this.write(done, 2, text.length)
      this.write(done, 3, cursor)
      this.write(done, 4, anchor)
      this.write(done, 5, isJoined && done > 0 ? 1 : 0)
      this.count = sum(done, 1)
      this.done = this.count
      this.cost = sum(this.cost, STEP_COST)
    }
    for (let i = from; i < to; i++) {
      bytes.put(now.byte(i))
    }
    bytes.text(text)
    this.at = bytes.length
    this.cost = sum(this.cost, size)
    this.trim()
  }

  // A change after an undo ends what could be done again.
  private forget(): void {
    while (this.count > this.done) {
      this.count = less(this.count, 1)
      this.cost = less(this.cost, sum(this.size(this.count), STEP_COST))
    }
    this.bytes.length = least(this.at, this.bytes.length)
  }

  // What the steps cost that one undo takes back together: the last one, and those it is joined to.
  private lastCost(): i32 {
    let cost: i32 = 0
    let step = less(this.count, 1)
    while (step >= 0) {
      cost = sum(cost, sum(this.size(step), STEP_COST))
      step = this.isJoined(step) ? less(step, 1) : -1
    }
    return cost
  }

  // Drops the oldest steps, a quarter of the budget at a time: it moves all the others.
  trim(): void {
    if (this.cost <= this.budget) {
      return
    }
    const last = this.lastCost()
    const low = less(this.budget, this.budget >> 2)
    // The last undo step stays when it fits, however much of the budget it takes.
    const goal = last > low && last <= this.budget ? last : low
    let steps: i32 = 0
    let size: i32 = 0
    while (steps < this.count && (this.cost > goal || this.isJoined(steps))) {
      const own = this.size(steps)
      size = sum(size, own)
      this.cost = less(this.cost, sum(own, STEP_COST))
      steps = sum(steps, 1)
    }
    // A step that was undone fits only the text that the steps before it left, so none can be
    // made again once one of those is forgotten.
    if (steps >= this.count || steps > this.done) {
      this.clear()
      return
    }
    const { bytes } = this
    const kept = less(this.count, steps)
    for (let step: i32 = 0; step < kept; step++) {
      for (let i: i32 = 0; i < STEP_WORDS; i++) {
        this.write(step, i, this.word(sum(step, steps), i))
      }
    }
    for (let i = size; i < bytes.length; i++) {
      bytes.poke(less(i, size), bytes.byte(i))
    }
    bytes.length = less(bytes.length, size)
    this.count = kept
    this.done = less(this.done, steps)
    this.at = less(this.at, size)
  }
}

// ---- the field ----

// One stretch of the tint behind a selection, which has a first row, a last one and those between.
const markOf = (ui: Ui): UiNode => ui.row().absolute().left(0).top(0).opacity(0).pointerEvents(false)

/** A field that text is typed into. */
export class TextInput {
  /**
   * The field, to put in a tree. Give it its size, and an `onKey` for a key it should not
   * have, such as Enter to send what was typed. It hears of typed characters in a window
   * only, so test which key it is and `pass` the others. The pointer handlers are its own.
   */
  readonly node: UiNode
  /** The text in it. Give it a `font`, a `fontSize` or a `color` of its own. */
  readonly label: UiNode
  /** The byte the cursor is before. */
  readonly cursor: Signal<i32>
  /** Where the selection starts. It is where the cursor is when nothing is selected. */
  readonly anchor: Signal<i32>
  /** How many pixels the text is moved: to the left on one line, and up on several. */
  readonly scroll: Signal<f64>
  /** @internal */
  readonly ui: Ui
  /** @internal */
  readonly desk: Desk
  /** @internal */
  value: Text
  /** Counts what no signal says has changed. @internal */
  readonly again: Signal<i32>
  /** @internal */
  readonly view: UiNode
  /** @internal */
  readonly body: UiNode
  /** @internal */
  readonly caret: UiNode
  /** The tint on the first line of the selection. @internal */
  readonly first: UiNode
  /** The tint on the whole lines of the selection. @internal */
  readonly middle: UiNode
  /** The tint on the last line of the selection. @internal */
  readonly last: UiNode
  /** What the field shows, which is not the text itself for a password. @internal */
  readonly shown: Draft = new Draft()
  /** @internal */
  readonly log: Log = new Log()
  /** What an input method has not decided on yet. @internal */
  readonly composing: TextBuf = new TextBuf()
  /** Where the arrows up and down want to go, for as long as the cursor is at `goalAt`. @internal */
  goal: f64 = 0
  /** How many pixels into its row what `find` found is. @internal */
  atX: f64 = 0
  /** What the last placement went by. @internal */
  room: f64 = 0
  /** @internal */
  high: f64 = 0
  /** How far it can scroll. @internal */
  end: f64 = 0
  /** How many bytes stand for one character of a password. @internal */
  dot: i32 = 1
  /** `Text.edits` after the last change of its own. @internal */
  seen: u32
  /** `Text.edits` and `again` of the text that `draw` drew last. @internal */
  drawn: u32 = 0
  /** -1 before the first, as `again` never is. @internal */
  turned: i32 = -1
  /** @internal */
  how: Edit = Edit.Other
  /** How many bytes the last undo step has. @internal */
  run: i32 = 0
  /** Where the cursor is in what is composed. @internal */
  composedAt: i32 = 0
  /** Where what is composed is in what the field shows. @internal */
  composeFrom: i32 = 0
  /** @internal */
  composeTo: i32 = 0
  /** @internal */
  composeCursor: i32 = 0
  /** @internal */
  goalAt: i32 = -1
  /** Where `find` found what it looked for. @internal */
  atByte: i32 = 0
  /** @internal */
  atRow: i32 = 0
  /** @internal */
  rowFrom: i32 = 0
  /** @internal */
  rowTo: i32 = 0
  /** @internal */
  rows: i32 = 1
  /** The font size of the last placement. @internal */
  sized: i32 = 0
  /** @internal */
  isMulti: boolean = false
  /** @internal */
  isMasked: boolean = false
  /** Whether each byte is where it is in the text. @internal */
  isSame: boolean = true
  /** Whether what is typed next belongs to what a composition took away. @internal */
  isSwap: boolean = false
  /** Whether the host composes in its own box. @internal */
  isComposing: boolean = false
  /** @internal */
  isFocused: boolean = false
  /** @internal */
  hadFont: boolean = false
  /** Whether the cursor has to be placed, brought into the field, and into what the field is in. @internal */
  isDue: boolean = true
  /** @internal */
  isRevealing: boolean = false
  /** @internal */
  isShowing: boolean = false

  /** @internal */
  constructor(ui: Ui, desk: Desk, value: Text) {
    const { rt } = ui
    const { length } = value.ref.peek()
    this.ui = ui
    this.desk = desk
    this.value = value
    this.seen = value.edits
    this.cursor = signal(rt, length)
    this.anchor = signal(rt, length)
    const start: f64 = 0
    this.scroll = signal(rt, start)
    this.again = signal(rt, NONE)
    this.label = ui.text("").shrink(0).pointerEvents(false)
    this.caret = ui.row().absolute().left(0).top(0).opacity(0).pointerEvents(false)
    this.body = ui.row().absolute().left(0).top(0).shrink(0)
    this.first = markOf(ui)
    this.middle = markOf(ui)
    this.last = markOf(ui)
    this.body.child(this.first).child(this.middle).child(this.last)
    this.body.child(this.label).child(this.caret)
    this.view = ui.row().clip(true).minWidth(0).shrink(0).child(this.body)
    this.node = ui.column().minWidth(0).justifyCenter().border(1).tabIndex(0).child(this.view)
  }

  /**
   * Makes it a field of several lines. A line that is too long goes on below, Enter starts a
   * new one, and the field is as high as its text until you give it a `height`.
   *
   * @returns the field.
   */
  multiline(): TextInput {
    if (!this.isMulti) {
      this.isMulti = true
      this.view.flexCol().grow(1).shrink(1)
      this.body.flexCol().relative()
      this.label.shrink(1)
      this.node.justifyStart()
      this.turn()
    }
    return this
  }

  /**
   * Makes it a field for a password: it shows a dot for each character, or a star without a
   * font, and nothing in it can be copied or cut. The text itself is in memory as it is, and
   * so is what can be undone. A move by a word goes over all of it.
   *
   * @returns the field.
   */
  password(): TextInput {
    if (!this.isMasked) {
      this.isMasked = true
      this.turn()
    }
    return this
  }

  /**
   * Sets how much memory undo may take. The oldest changes are forgotten when there are more.
   *
   * @param bytes - the bytes of the text that went and came, and 32 for each change. A field
   *   starts with 65536. With 0, nothing can be undone.
   * @returns the field.
   */
  undoBytes(bytes: i32): TextInput {
    this.log.budget = most(bytes, 0)
    this.log.trim()
    return this
  }

  /**
   * Lets the field edit another text, such as that of the item a row of a list now shows. The
   * cursor goes to its end, and what could be undone is forgotten. What an input method was
   * composing goes into the text from before.
   *
   * @param value - the text, of the same graph.
   */
  show(value: Text): void {
    if (value === this.value) {
      return
    }
    this.commit()
    const { length } = value.ref.peek()
    this.value = value
    this.log.clear()
    this.how = Edit.Other
    this.seen = value.edits
    this.put(length, length)
    this.scroll.set(0)
    this.turn()
  }

  /**
   * Takes back the last change that a person or `insert` made.
   *
   * @returns `false` when there is none.
   */
  undo(): boolean {
    this.commit()
    this.goalAt = -1
    const { log, value } = this
    const { rt } = this.ui
    if (log.done < 1 || !this.canWrite()) {
      return false
    }
    rt.begin()
    let isOpen = true
    while (isOpen && log.done > 0) {
      const step = less(log.done, 1)
      const from = log.word(step, 0)
      const bytes = less(log.at, log.size(step))
      const removed = sum(bytes, log.word(step, 1))
      isOpen =
        value.spliceBytes(from, sum(from, log.word(step, 2)), log.bytes, bytes, removed) && log.isJoined(step)
      log.done = step
      log.at = bytes
      this.put(log.word(step, 4), log.word(step, 3))
    }
    this.own()
    rt.end()
    return true
  }

  /**
   * Makes the change again that the last `undo` took back.
   *
   * @returns `false` when there is none.
   */
  redo(): boolean {
    this.commit()
    this.goalAt = -1
    const { log, value } = this
    const { rt } = this.ui
    if (log.done >= log.count || !this.canWrite()) {
      return false
    }
    rt.begin()
    let isOpen = true
    while (isOpen && log.done < log.count) {
      const step = log.done
      const from = log.word(step, 0)
      const inserted = sum(log.at, log.word(step, 1))
      const next = sum(log.at, log.size(step))
      const isMade = value.spliceBytes(from, sum(from, log.word(step, 1)), log.bytes, inserted, next)
      log.done = sum(step, 1)
      log.at = next
      const to = sum(from, log.word(step, 2))
      this.put(to, to)
      isOpen = isMade && log.isJoined(log.done)
    }
    this.own()
    rt.end()
    return true
  }

  /**
   * Selects a part of the text.
   *
   * @param anchor - the byte the selection starts at.
   * @param cursor - the byte the cursor goes to, which is the other end of it.
   */
  select(anchor: i32, cursor: i32): void {
    this.commit()
    const text = this.value.ref.peek()
    this.put(cutOf(text, anchor), cutOf(text, cursor))
    this.goalAt = -1
    this.how = Edit.Other
  }

  /**
   * Puts text where the cursor is, in place of the selection, as a paste does.
   *
   * @param text - what goes there. It is cleaned, as what is typed.
   * @returns `false`, and nothing changes, when there is nothing to put there and nothing
   *   selected.
   */
  insert(text: string): boolean {
    this.commit()
    const { clean, raw } = this.desk
    raw.clear()
    raw.str(text)
    cleanText(raw, clean, !this.isMulti)
    return this.change(this.low(), this.top(), clean, Edit.Other)
  }

  // Runs again what depends on how the field is set up.
  private turn(): void {
    this.redraw()
    this.desk.lose(this)
  }

  private redraw(): void {
    this.again.set(gfxNextCount(this.again.peek()))
  }

  // A write of the program's own leaves nothing that an undo would fit, and may leave the
  // cursor past the end, as may a program that sets the cursor. What moves the cursor or edits
  // calls this first, because the effect that watches them waits for the end of a batch.
  /** @internal */
  sync(): void {
    const { value } = this
    if (value.edits !== this.seen) {
      this.log.clear()
      this.own()
    }
    const text = value.ref.peek()
    this.put(cutOf(text, this.anchor.peek()), cutOf(text, this.cursor.peek()))
  }

  private own(): void {
    this.seen = this.value.edits
    this.how = Edit.Other
    this.isSwap = false
  }

  private canWrite(): boolean {
    return this.value.ref.live() && this.ui.rt.canChange()
  }

  /** @internal */
  put(anchor: i32, cursor: i32): void {
    const { rt } = this.ui
    rt.begin()
    this.anchor.set(anchor)
    this.cursor.set(cursor)
    rt.end()
  }

  /** @internal */
  low(): i32 {
    return least(this.anchor.peek(), this.cursor.peek())
  }

  /** @internal */
  top(): i32 {
    return most(this.anchor.peek(), this.cursor.peek())
  }

  /** Types what came from outside in place of the selection. @internal */
  type(raw: TextBuf, how: Edit): boolean {
    const { clean } = this.desk
    this.sync()
    this.isSwap = this.isSwap && how === Edit.Typing
    cleanText(raw, clean, !this.isMulti)
    // A paste of nothing is no request to erase the selection.
    return clean.length > 0 && this.change(this.low(), this.top(), clean, how)
  }

  /** Replaces a part of the text, which can be undone. @internal */
  change(from: i32, to: i32, text: TextBuf, how: Edit): boolean {
    const { log, value } = this
    const { rt } = this.ui
    const now = value.ref.peek()
    if (from < 0 || to < from || to > now.length || (from === to && text.length === 0)) {
      return false
    }
    if (!this.canWrite()) {
      return false
    }
    this.sync()
    const isJoined = this.isSwap || this.joins(from, to, text, how)
    const size = sum(less(to, from), text.length)
    this.run = isJoined ? sum(this.run, size) : size
    log.note(from, to, text, now, this.cursor.peek(), this.anchor.peek(), isJoined)
    rt.begin()
    const isMade = value.spliceBytes(from, to, text, 0, text.length)
    if (isMade) {
      const at = sum(from, text.length)
      this.put(at, at)
    } else {
      log.clear()
    }
    this.seen = value.edits
    this.how = how
    this.isSwap = false
    this.goalAt = -1
    rt.end()
    return isMade
  }

  // Whether an edit is undone together with the one before it.
  private joins(from: i32, to: i32, text: TextBuf, how: Edit): boolean {
    const { log } = this
    if (how !== this.how || how === Edit.Other || log.done < 1 || log.done !== log.count) {
      return false
    }
    if (how === Edit.Composing) {
      return true
    }
    if (this.run >= RUN_BYTES) {
      return false
    }
    const at = this.cursor.peek()
    if (how === Edit.Erasing) {
      return from === at || to === at
    }
    const before = kindAt(this.value.ref.peek(), less(from, 1))
    const next = kindAt(text, 0)
    // A word is taken back on its own, together with the blanks after it. In a password that
    // would show where its words are.
    const isNew =
      !this.isMasked &&
      (before === Kind.Break || next === Kind.Break || (before === Kind.Blank && next !== Kind.Blank))
    return from === to && log.goesOn(from) && !isNew
  }

  /** Erases the selection, or else what is between the cursor and `to`. @internal */
  erase(to: i32): void {
    const { clean } = this.desk
    clean.clear()
    this.sync()
    this.isSwap = false
    const from = this.low()
    const end = this.top()
    if (from !== end) {
      this.change(from, end, clean, Edit.Other)
      return
    }
    this.change(least(from, to), most(from, to), clean, Edit.Erasing)
  }

  /** @internal */
  moveTo(at: i32, isPicking: boolean): void {
    this.sync()
    this.how = Edit.Other
    this.isSwap = false
    this.goalAt = -1
    this.put(isPicking ? this.anchor.peek() : at, at)
  }

  // ---- what an input method composes ----

  /** Shows what is being composed, with the cursor at a byte of it. @internal */
  compose(raw: TextBuf, to: i32): void {
    const { composing } = this
    this.sync()
    cleanText(raw, composing, true)
    if (composing.length > 0 && this.low() !== this.top()) {
      this.erase(0)
      this.isSwap = this.log.done > 0
    }
    this.composedAt = cutOf(composing, to)
    this.redraw()
  }

  /** Makes what is being composed part of the text, as when the field loses the focus. @internal */
  commit(): void {
    const { composing } = this
    this.sync()
    this.endComposing()
    if (composing.length > 0) {
      const { clean } = this.desk
      clean.clear()
      clean.text(composing)
      this.stop()
      this.change(this.low(), this.top(), clean, Edit.Other)
      // The host still composes it, and would write it a second time.
      this.desk.isLost = true
    }
    this.isSwap = false
  }

  /** Forgets that the host composes in its own box. @internal */
  endComposing(): void {
    this.isComposing = false
    if (this.how === Edit.Composing) {
      this.how = Edit.Other
    }
    this.holdKeys()
  }

  /** Keeps every key from the program while an input method composes. @internal */
  holdKeys(): void {
    const { input } = this.node
    if (input !== null) {
      input.isComposing = this.isComposing || this.composing.length > 0
    }
  }

  /** @internal */
  stop(): void {
    if (this.composing.length > 0) {
      this.composing.clear()
      this.composedAt = 0
      this.redraw()
    }
    this.holdKeys()
  }

  // ---- what it shows ----

  /** Whether more has changed since it was drawn than where the cursor is. @internal */
  isStale(): boolean {
    return this.drawn !== this.value.edits || this.turned !== this.again.peek() || this.composing.length > 0
  }

  // The effect that draws waits for the end of a batch. What looks for a place in what the
  // field shows calls this first, or it would search the text from before.
  /** @internal */
  refresh(): void {
    if (this.isStale() && this.draw()) {
      this.label.showBytes(this.shown.text)
    }
  }

  /** Writes what the field shows, and says whether that is another text. @internal */
  draw(): boolean {
    const { composing, shown } = this
    const text = this.value.ref.peek()
    const cursor = this.cursor.peek()
    this.drawn = this.value.edits
    this.turned = this.again.peek()
    this.hadFont = this.label.face !== null
    this.dot = this.hadFont ? 3 : 1
    this.isSame = !this.isMasked
    shown.open()
    let i: i32 = 0
    while (i < text.length) {
      if (i === cursor) {
        this.drawComposing()
      }
      const end = endOf(text, i)
      this.drawUnit(text, i, end)
      i = end
    }
    if (cursor >= text.length) {
      this.drawComposing()
    }
    shown.close()
    if (composing.length === 0) {
      this.composeFrom = 0
      this.composeTo = 0
    }
    return shown.isChanged
  }

  private drawComposing(): void {
    const { composing, shown } = this
    this.composeFrom = shown.at
    this.composeCursor = shown.at
    let i: i32 = 0
    while (i < composing.length) {
      const end = endOf(composing, i)
      this.drawUnit(composing, i, end)
      i = end
      if (i === this.composedAt) {
        this.composeCursor = shown.at
      }
    }
    this.composeTo = shown.at
  }

  private drawUnit(text: TextBuf, i: i32, end: i32): void {
    const { shown } = this
    if (this.isMasked) {
      if (this.dot === 3) {
        // U+2022, a bullet.
        shown.put(0xe2)
        shown.put(0x80)
        shown.put(0xa2)
      } else {
        shown.put(toU8(STAR))
      }
    } else if (!isWhole(text, i, end)) {
      this.isSame = this.isSame && less(end, i) === 3
      shown.put(0xef)
      shown.put(0xbf)
      shown.put(0xbd)
    } else if (!this.isMulti && byteAt(text, i) === LINE_FEED) {
      shown.put(toU8(SPACE))
    } else {
      for (let k = i; k < end; k++) {
        shown.put(text.byte(k))
      }
    }
  }

  private unitSize(text: TextBuf, i: i32, end: i32): i32 {
    if (this.isMasked) {
      return this.dot
    }
    return isWhole(text, i, end) ? less(end, i) : 3
  }

  /** How many bytes of what the field shows are being composed. @internal */
  composedSize(): i32 {
    return less(this.composeTo, this.composeFrom)
  }

  /** Where a byte of the text is in what the field shows. @internal */
  toShown(v: i32): i32 {
    const text = this.value.ref.peek()
    let at = least(most(v, 0), text.length)
    if (!this.isSame) {
      const last = at
      at = 0
      let i: i32 = 0
      while (i < last) {
        const end = endOf(text, i)
        at = sum(at, this.unitSize(text, i, end))
        i = end
      }
    }
    return v > this.cursor.peek() ? sum(at, this.composedSize()) : at
  }

  /** Where in the text a byte is that the field shows. @internal */
  toValue(s: i32): i32 {
    const text = this.value.ref.peek()
    let to = most(s, 0)
    const size = this.composedSize()
    if (size > 0 && to > this.composeFrom) {
      to = to >= this.composeTo ? less(to, size) : this.composeFrom
    }
    if (this.isSame) {
      return cutOf(text, to)
    }
    let i: i32 = 0
    let at: i32 = 0
    while (i < text.length) {
      const end = endOf(text, i)
      at = sum(at, this.unitSize(text, i, end))
      if (at > to) {
        return i
      }
      i = end
    }
    return text.length
  }

  /** Where the cursor is in what the field shows. @internal */
  shownCursor(): i32 {
    return this.composedSize() > 0 ? this.composeCursor : this.toShown(this.cursor.peek())
  }

  // ---- where it is ----

  /** Finds a byte of what the field shows, or with -1 the one nearest to a point. @internal */
  find(byte: i32, row: i32, x: f64): void {
    const { body, label, view } = this
    const { fontPx } = label
    const count = this.shown.text.length
    const room = this.isMulti ? Math.max(0, view.w() - body.inset(2)) : WIDE
    const lines = label.lines(room)
    if (lines === null) {
      const wide = (FONT_WIDE * toF64(fontPx)) / FONT_HIGH
      const near = wide > 0 ? px(x / wide + 0.5) : NONE
      const at = least(most(byte >= 0 ? byte : near, 0), count)
      // The drawing without a font gives each byte a place, and the text only some of them.
      this.atByte = at
      this.atX = toF64(at) * wide
      this.atRow = 0
      this.rowFrom = 0
      this.rowTo = count
      this.rows = 1
      return
    }
    lines.seek(room, byte, row, x)
    this.atByte = lines.atByte
    this.atX = lines.atX
    this.atRow = lines.atRow
    this.rowFrom = lines.rowFrom
    this.rowTo = lines.rowTo
    this.rows = lines.rows
  }

  /** How high a line is. @internal */
  lineHigh(): f64 {
    const { face, fontPx } = this.label
    return face === null ? toF64(fontPx) : lineHeightOf(face.font, toF64(fontPx))
  }

  /** The byte of the text that is nearest to the pointer. @internal */
  under(x: f64, y: f64): i32 {
    this.refresh()
    const high = this.lineHigh()
    const row = high > 0 ? px((y - this.label.y()) / high) : NONE
    this.find(-1, this.isMulti ? row : 0, x - this.label.x())
    return this.toValue(this.atByte)
  }

  /** Puts the cursor and the selection where they are, and says whether something moved. @internal */
  place(): boolean {
    const { body, caret, first, middle, last, label, view } = this
    const { shiftX, shiftY } = caret
    const { shiftX: wasX, shiftY: wasY } = body
    const thick: i32 = label.fontPx < 32 ? 1 : 2
    this.room = view.w()
    this.high = view.h()
    this.sized = label.fontPx
    body.paddingRight(thick)
    const isComposed = this.composedSize() > 0
    const low = isComposed ? this.composeFrom : this.toShown(this.low())
    const top = isComposed ? this.composeTo : this.toShown(this.top())
    this.find(low, 0, 0)
    const line = this.lineHigh()
    const { atX: fromX, atRow: fromRow } = this
    // Each search goes through the whole text, and mostly nothing is selected.
    if (top !== low) {
      this.find(top, 0, 0)
    }
    const { atX: toX, atRow: toRow } = this
    const at = this.shownCursor()
    // The cursor is at one end of what is selected, but not always of what is being composed.
    if (at !== top) {
      this.find(at, 0, 0)
    }
    const { atX: cursorX, atRow: cursorRow } = this
    const across = this.room - toF64(thick)
    const isOn = this.isFocused && low !== top
    const isLong = isOn && toRow > fromRow
    const y = toF64(fromRow) * line
    tint(first, isOn, fromX, y, (isLong ? across : toX) - fromX, line)
    tint(middle, isLong, 0, y + line, across, toF64(less(toRow, sum(fromRow, 1))) * line)
    tint(last, isLong, 0, toF64(toRow) * line, toX, line)
    if (!this.isMulti) {
      this.find(this.shown.text.length, 0, 0)
    }
    const size = this.isMulti ? toF64(this.rows) * line : this.atX + toF64(thick)
    const tall = px(Math.ceil(line))
    view.minHeight(tall)
    if (this.isMulti) {
      body.minHeight(px(Math.ceil(size)))
    }
    const down = toF64(cursorRow) * line
    caret
      .width(thick)
      .height(tall)
      .opacity(this.isFocused ? 1 : 0)
      .shift(cursorX, down)
    this.end = Math.max(0, size - (this.isMulti ? this.high : this.room))
    if (this.isMulti ? this.high > 0 : this.room > 0) {
      const now = this.near(this.scroll.peek())
      this.scroll.set(this.isRevealing ? this.reach(now, this.isMulti ? down : cursorX, line, thick) : now)
      this.isRevealing = false
    }
    this.slide()
    return caret.shiftX !== shiftX || caret.shiftY !== shiftY || body.shiftX !== wasX || body.shiftY !== wasY
  }

  /** The place nearest to `v` that it can scroll to. @internal */
  near(v: f64): f64 {
    return v > 0 ? Math.min(v, this.end) : 0
  }

  // How far to scroll for the cursor to be in the field, and no further than that.
  private reach(now: f64, at: f64, line: f64, thick: i32): f64 {
    const size = this.isMulti ? line : toF64(thick)
    const room = this.isMulti ? this.high : this.room
    if (at < now) {
      return this.near(at)
    }
    return at + size > now + room ? this.near(at + size - room) : now
  }

  /** @internal */
  slide(): void {
    const to = -this.near(this.scroll.peek())
    if (this.isMulti) {
      this.body.shift(0, to)
    } else {
      this.body.shift(to, 0)
    }
  }

  /** Scrolls the field itself, and says whether it could. @internal */
  go(by: f64): boolean {
    const now = this.near(this.scroll.peek())
    const to = this.near(now + by)
    if (!(this.canGo(by) && to !== now)) {
      return false
    }
    this.scroll.set(to)
    return true
  }

  /** @internal */
  canGo(by: f64): boolean {
    const now = this.near(this.scroll.peek())
    return by > 0 ? now < this.end : by < 0 && now > 0
  }

  /** Asks for the cursor to be placed after the next layout. @internal */
  due(): void {
    this.isDue = true
    this.ui.dirty.content(this.view)
  }

  // ---- keys ----

  /** Does what a key says, or answers `false` for one it has no use for. @internal */
  strike(key: i32, code: i32, modifiers: i32): boolean {
    this.sync()
    const isCtrl = (modifiers & MOD_CTRL) !== 0
    const isAlt = (modifiers & MOD_ALT) !== 0
    const isSuper = (modifiers & MOD_SUPER) !== 0
    const isShift = (modifiers & MOD_SHIFT) !== 0
    const text = this.value.ref.peek()
    const at = cutOf(text, this.cursor.peek())
    switch (key) {
      case KEY_CTRL_C:
        this.copy()
        return true
      case KEY_CHAR:
        if ((isCtrl || isSuper) && !isAlt) {
          return this.command(code >= 65 && code <= 90 ? code + 32 : code, isShift)
        }
        // What the key writes comes as text, which is not always one character for one key.
        return !isAlt || isCtrl
      case KEY_SPACE:
        return isAlt ? isCtrl : !isCtrl && !isSuper
      case KEY_LEFT:
      case KEY_RIGHT:
        this.sideways(text, at, key === KEY_RIGHT, isCtrl || isAlt, isSuper, isShift)
        return true
      case KEY_HOME:
        this.moveTo(isCtrl ? 0 : this.lineEnd(at, false), isShift)
        return true
      case KEY_END:
        this.moveTo(isCtrl ? text.length : this.lineEnd(at, true), isShift)
        return true
      case KEY_UP:
        return this.isMulti && this.vertical(at, true, 1, isShift)
      case KEY_DOWN:
        return this.isMulti && this.vertical(at, false, 1, isShift)
      case KEY_PAGE_UP:
        return this.isMulti && this.vertical(at, true, this.page(), isShift)
      case KEY_PAGE_DOWN:
        return this.isMulti && this.vertical(at, false, this.page(), isShift)
      case KEY_BACKSPACE:
        this.erase(this.nextTo(text, at, false, isCtrl || isAlt))
        return true
      case KEY_DELETE:
        this.erase(this.nextTo(text, at, true, isCtrl || isAlt))
        return true
      case KEY_ENTER:
        if (!this.isMulti || isCtrl || isAlt || isSuper) {
          return false
        }
        this.breakLine()
        return true
      default:
        return false
    }
  }

  private breakLine(): void {
    const { clean } = this.desk
    clean.clear()
    clean.put(toU8(LINE_FEED))
    this.change(this.low(), this.top(), clean, Edit.Other)
  }

  private command(code: i32, isShift: boolean): boolean {
    switch (code) {
      // a
      case 97:
        this.select(0, this.value.ref.peek().length)
        return true
      // c
      case 99:
        this.copy()
        return true
      // v
      case 118:
        this.desk.asker = this
        return true
      // x
      case 120:
        if (this.copy()) {
          this.erase(0)
        }
        return true
      // y
      case 121:
        this.redo()
        return true
      // z
      case 122:
        if (isShift) {
          this.redo()
        } else {
          this.undo()
        }
        return true
      default:
        return false
    }
  }

  // Copies what the field shows of the selection, which is always whole characters.
  private copy(): boolean {
    this.refresh()
    const from = this.toShown(this.low())
    const count = less(this.toShown(this.top()), from)
    if (this.isMasked || count < 1 || count > GFX_CLIPBOARD_BYTES) {
      return false
    }
    const { text } = this.shown
    for (let i: i32 = 0; i < count; i++) {
      if (i < toI32(GFX_TEXT_CLIP.length)) {
        GFX_TEXT_CLIP[i] = text.byte(sum(from, i))
      }
    }
    gfxCopyText(count)
    return true
  }

  // Where a step goes from `at`, by a character or by a word.
  private nextTo(text: TextBuf, at: i32, isRight: boolean, isWord: boolean): i32 {
    if (isWord) {
      if (this.isMasked) {
        return isRight ? text.length : 0
      }
      return isRight ? wordAfter(text, at) : wordBefore(text, at)
    }
    return isRight ? endOf(text, at) : startOf(text, at)
  }

  private sideways(
    text: TextBuf,
    at: i32,
    isRight: boolean,
    isWord: boolean,
    isLine: boolean,
    isShift: boolean
  ): void {
    if (isLine) {
      this.moveTo(this.lineEnd(at, isRight), isShift)
    } else if (!isShift && !isWord && this.low() !== this.top()) {
      this.moveTo(isRight ? this.top() : this.low(), false)
    } else {
      this.moveTo(this.nextTo(text, at, isRight, isWord), isShift)
    }
  }

  // The start or the end of the line on the screen that `at` is on.
  private lineEnd(at: i32, isRight: boolean): i32 {
    this.refresh()
    this.find(this.toShown(at), 0, 0)
    return this.toValue(isRight ? this.rowTo : this.rowFrom)
  }

  private page(): i32 {
    const line = this.lineHigh()
    return line > 0 ? most(1, px((this.high * PAGE) / line)) : ONE
  }

  // Up from the first line goes to the start of the text, and down from the last to its end.
  private vertical(at: i32, isUp: boolean, by: i32, isShift: boolean): boolean {
    this.refresh()
    this.find(this.toShown(at), 0, 0)
    const goal = this.goalAt === at ? this.goal : this.atX
    const { atRow: row, rows } = this
    let to: i32 = 0
    if (isUp ? row > 0 : row < less(rows, 1)) {
      const next = isUp ? less(row, by) : least(sum(row, by), less(rows, 1))
      this.find(-1, next, goal)
      to = this.toValue(this.atByte)
    } else {
      to = isUp ? 0 : this.value.ref.peek().length
      if (to === at && (isShift || this.low() === this.top())) {
        return false
      }
    }
    this.moveTo(to, isShift)
    this.goal = goal
    this.goalAt = to
    return true
  }

  /** Selects the word around a byte. @internal */
  pickWord(at: i32): void {
    const text = this.value.ref.peek()
    if (this.isMasked) {
      this.put(0, text.length)
      return
    }
    const here = kindAt(text, at)
    // At the end of a line it is the word before.
    const isEnd = at >= text.length || here === Kind.Break
    const kind = isEnd ? kindAt(text, less(at, 1)) : here
    if (at < 1 && isEnd) {
      return
    }
    if (kind !== Kind.Break) {
      this.put(runBefore(text, at, kind), runAfter(text, at, kind))
    }
  }

  /** Selects the line around a byte, up to the line feed after it. @internal */
  pickLine(at: i32): void {
    const text = this.value.ref.peek()
    let from = at
    while (from > 0 && kindAt(text, less(from, 1)) !== Kind.Break) {
      from = less(from, 1)
    }
    let to = at
    while (to < text.length && kindAt(text, to) !== Kind.Break) {
      to = sum(to, 1)
    }
    this.put(from, to)
  }
}

const tint = (mark: UiNode, isOn: boolean, x: f64, y: f64, w: f64, h: f64): void => {
  if (!isOn || !(w > 0) || !(h > 0)) {
    mark.opacity(0)
    return
  }
  mark
    .width(px(Math.ceil(w)))
    .height(px(Math.ceil(h)))
    .shift(x, y)
    .opacity(TINT)
}

// ---- what a field does when something changes ----

const dress = (t: TextInput): void => {
  const theme = t.ui.theme().get()
  const { border, onSurface, primary, surface } = theme
  const across = theme.spacing(3)
  const down = theme.spacing(2)
  t.node
    .background(surface)
    .color(border)
    .rounded(theme.radiusMd)
    .paddingLeft(across)
    .paddingRight(across)
    .paddingTop(down)
    .paddingBottom(down)
  t.label.color(onSurface).fontSize(theme.fontSizeMd)
  t.caret.background(onSurface)
  t.first.background(primary)
  t.middle.background(primary)
  t.last.background(primary)
}

const follow = (t: TextInput): void => {
  t.again.get()
  t.value.get()
  t.cursor.get()
  t.anchor.get()
  t.sync()
  t.refresh()
  t.isRevealing = t.isFocused
  t.isShowing = t.isFocused
  t.due()
}

const slide = (t: TextInput): void => {
  const at = t.scroll.get()
  t.slide()
  if (at !== t.near(at)) {
    // There may be more to scroll by the time the next frame has laid out what changed.
    t.due()
  }
}

const attend = (t: TextInput): void => {
  const isOn = t.node.states().focused.get()
  if (isOn === t.isFocused) {
    return
  }
  t.isFocused = isOn
  const { desk } = t
  if (isOn) {
    desk.field = t
    desk.isLost = true
  } else {
    t.commit()
    t.how = Edit.Other
    desk.leave(t)
  }
  t.isRevealing = isOn
  t.due()
}

const measure = (t: TextInput): void => {
  const { label, view } = t
  if (t.isMasked && t.hadFont !== (label.face !== null) && t.draw()) {
    label.showBytes(t.shown.text)
    t.isDue = true
  }
  const isSized = view.w() === t.room && view.h() === t.high && label.fontPx === t.sized
  if (t.isDue || !isSized) {
    t.isDue = false
    if (t.place()) {
      // The layout that follows says where the cursor is.
      return
    }
  }
  if (t.isShowing) {
    t.isShowing = false
    if (t.isFocused) {
      t.ui.reveal(t.caret)
    }
  }
}

const strike = (t: TextInput): void => {
  const { event } = t.ui
  if (!t.strike(event.key, event.code, event.modifiers)) {
    event.pass()
  }
}

// ---- what a pointer does ----

/** The pointer over a field: what it holds, and what the last clicks were. */
class Hand {
  readonly field: TextInput
  /** When and where the last click was. */
  at: f64 = 0
  x: f64 = 0
  y: f64 = 0
  /** How many clicks came one soon after the other, up to 3. */
  clicks: i32 = 0
  /** Whether it selects as it moves. */
  isPicking: boolean = false

  constructor(field: TextInput) {
    this.field = field
  }
}

const press = (hand: Hand): void => {
  const t = hand.field
  const { event, routing } = t.ui
  if (event.button !== MOUSE_LEFT) {
    return
  }
  const { x, y } = event
  t.commit()
  const passed = routing.now - hand.at
  const isNear = Math.abs(x - hand.x) <= TWICE_PX && Math.abs(y - hand.y) <= TWICE_PX
  const { clicks } = hand
  hand.clicks = clicks > 0 && clicks < 3 && passed >= 0 && passed <= TWICE_MS && isNear ? clicks + 1 : ONE
  hand.at = routing.now
  hand.x = x
  hand.y = y
  const at = t.under(x, y)
  hand.isPicking = hand.clicks === 1
  t.moveTo(at, (event.modifiers & MOD_SHIFT) !== 0)
  if (hand.clicks === 2) {
    t.pickWord(at)
  } else if (hand.clicks === 3) {
    t.pickLine(at)
  }
}

const pick = (hand: Hand): void => {
  const t = hand.field
  const { event, routing } = t.ui
  // The release never comes when the window loses the focus in between.
  hand.isPicking = hand.isPicking && holds(t.node, routing.held)
  if (hand.isPicking) {
    t.moveTo(t.under(event.x, event.y), true)
  }
}

const lift = (hand: Hand): void => {
  hand.isPicking = false
}

const turn = (hand: Hand): void => {
  const t = hand.field
  const { event } = t.ui
  if (t.isMulti) {
    if (t.go(event.wheelY)) {
      event.wheelY = 0
    }
  } else if (t.go(event.wheelX)) {
    event.wheelX = 0
  }
  if (event.wheelX !== 0 || event.wheelY !== 0) {
    event.pass()
  }
}

const pull = (hand: Hand): void => {
  const t = hand.field
  const { event } = t.ui
  // The text follows the finger, so it goes the other way than the view.
  const dx = -event.dragX
  const dy = -event.dragY
  if (event.action === ACTION_PRESS) {
    const isAcross = Math.abs(dx) > Math.abs(dy)
    if (isAcross === t.isMulti || !t.canGo(t.isMulti ? dy : dx)) {
      event.pass()
      return
    }
  }
  t.go(t.isMulti ? dy : dx)
}

// ---- what the host writes ----

/** What connects the field that has the focus to the host. There is one for each `Ui`. */
class Desk {
  readonly ui: Ui
  before: Desk | null
  field: TextInput | null = null
  readonly said: GfxWritten = new GfxWritten()
  /** What came from outside, and what it is once cleaned. */
  readonly raw: TextBuf = new TextBuf()
  readonly clean: TextBuf = new TextBuf()
  /** The part of what the field shows that the host's box has. */
  from: i32 = 0
  /** Whether the host has to start again, as after a composition it must forget. */
  isLost: boolean = true
  /** Whether the selection is longer than the box. */
  isCut: boolean = false
  /** The field that asked for a paste in this frame. */
  asker: TextInput | null = null

  constructor(ui: Ui, before: Desk | null) {
    this.ui = ui
    this.before = before
  }

  /** The field that has the focus. One that was disposed has it no longer. */
  now(): TextInput | null {
    const { field } = this
    if (field === null || !field.cursor.ref.live()) {
      return null
    }
    return isNode(this.ui.routing.focused, field.node) ? field : null
  }

  /** Starts again with the host when it writes in this field. */
  lose(field: TextInput): void {
    const { asker } = this
    if (asker !== null && asker === field) {
      this.asker = null
    }
    const now = this.now()
    if (now !== null && now === field) {
      this.isLost = true
    }
  }

  leave(field: TextInput): void {
    const had = this.field
    if (had !== null && had === field) {
      this.field = null
    }
  }

  /** Whether the box has what the field shows there. */
  private fits(text: TextBuf): boolean {
    const count = GFX_TEXT[GFX_TEXT_LENGTH]
    if (sum(this.from, count) > text.length) {
      return false
    }
    for (let i: i32 = 0; i < count; i++) {
      if (byteIn(GFX_TEXT_BOX, i) !== text.byte(sum(this.from, i))) {
        return false
      }
    }
    return true
  }

  // Whether `at` is in the box, with some text on either side unless there is no more.
  private holds(text: TextBuf, at: i32, edge: i32): boolean {
    const end = sum(this.from, GFX_TEXT[GFX_TEXT_LENGTH])
    const isAfter = this.from === 0 || at >= sum(this.from, edge)
    return isAfter && (end >= text.length ? at <= end : sum(at, edge) <= end)
  }

  /** Tells the host what the field is, what it shows and where its cursor is. */
  listen(): void {
    const { held } = this.ui.routing
    GFX_TEXT[GFX_TEXT_TOUCHED] = (held?.input?.text ?? null) === null ? NONE : ONE
    const field = this.now()
    if (field === null) {
      this.asker = null
      if (GFX_TEXT[GFX_TEXT_ON] !== 0) {
        gfxListenText(false, false, false)
        this.isLost = true
      }
      return
    }
    // The window can close and another one open. The host then forgot the field without a blur.
    const isOff = GFX_TEXT[GFX_TEXT_ON] === 0
    if (isOff && field.composing.length > 0) {
      // As a blur does. The frame that shows the text comes here again.
      field.commit()
      return
    }
    const isNew = isOff || this.isLost
    if (isNew) {
      this.isLost = false
      gfxListenText(true, !field.isMulti, field.isMasked)
      // The host gives up what it was composing in its box, and does not say so.
      field.endComposing()
    }
    this.ask(field)
    const { text } = field.shown
    const cursor = field.shownCursor()
    const anchor = field.composedSize() > 0 ? cursor : field.toShown(field.anchor.peek())
    const isLong = most(less(cursor, anchor), less(anchor, cursor)) > less(BOX_FILL, 2 * BOX_EDGE)
    const edge = field.isComposing ? NONE : BOX_EDGE
    const isHeld = this.holds(text, cursor, edge) && (isLong || this.holds(text, anchor, 0))
    if (isNew || !isHeld || !this.fits(text)) {
      this.fill(text, isLong ? cursor : least(anchor, cursor), isLong ? cursor : most(anchor, cursor))
    }
    this.aim(anchor, cursor)
    this.area(field.caret)
  }

  // Asks for the clipboard once the field is open. A key after the paste may have taken the
  // focus elsewhere, and what was asked for one field is not for the next.
  private ask(field: TextInput): void {
    const { asker } = this
    if (asker !== null && asker === field) {
      GFX_TEXT[GFX_TEXT_ASKER] = GFX_TEXT[GFX_TEXT_ON]
      GFX_TEXT[GFX_TEXT_ASKS] = gfxNextCount(GFX_TEXT[GFX_TEXT_ASKS])
    }
    this.asker = null
  }

  // Gives the box the text around the selection.
  private fill(text: TextBuf, low: i32, top: i32): void {
    const half = less(BOX_FILL, less(top, low)) >> 1
    let end = least(sum(top, half), text.length)
    let from = less(end, BOX_FILL)
    if (from > less(low, half)) {
      from = less(low, half)
      end = least(sum(from, BOX_FILL), text.length)
    }
    from = cutOf(text, from)
    end = cutOf(text, end)
    this.from = from
    const count = less(end, from)
    for (let i: i32 = 0; i < count; i++) {
      putByte(GFX_TEXT_BOX, i, text.byte(sum(from, i)))
    }
    GFX_TEXT[GFX_TEXT_LENGTH] = count
    GFX_TEXT[GFX_TEXT_FILL] = gfxNextCount(GFX_TEXT[GFX_TEXT_FILL])
    GFX_TEXT[GFX_TEXT_ANCHOR] = -1
  }

  // The host is told of a move only when it has the cursor somewhere else: setting it where
  // it is ends what a phone suggests.
  private aim(anchor: i32, cursor: i32): void {
    const count = GFX_TEXT[GFX_TEXT_LENGTH]
    const toAnchor = least(less(anchor, this.from), count)
    const toCursor = least(less(cursor, this.from), count)
    this.isCut = sum(this.from, toAnchor) !== anchor
    if (GFX_TEXT[GFX_TEXT_ANCHOR] !== toAnchor || GFX_TEXT[GFX_TEXT_CURSOR] !== toCursor) {
      GFX_TEXT[GFX_TEXT_ANCHOR] = toAnchor
      GFX_TEXT[GFX_TEXT_CURSOR] = toCursor
      GFX_TEXT[GFX_TEXT_MOVES] = gfxNextCount(GFX_TEXT[GFX_TEXT_MOVES])
    }
  }

  // Where the cursor is in the window, which is where an input method opens its own.
  private area(caret: UiNode): void {
    const { stretchX, stretchY } = this.ui.routing
    const x = px(caret.x() / stretchX)
    const y = px(caret.y() / stretchY)
    const w = most(1, px(caret.w() / stretchX))
    const h = most(1, px(caret.h() / stretchY))
    const isPut = GFX_TEXT[GFX_TEXT_X] === x && GFX_TEXT[GFX_TEXT_Y] === y
    if (!isPut || GFX_TEXT[GFX_TEXT_WIDTH] !== w || GFX_TEXT[GFX_TEXT_HEIGHT] !== h) {
      GFX_TEXT[GFX_TEXT_X] = x
      GFX_TEXT[GFX_TEXT_Y] = y
      GFX_TEXT[GFX_TEXT_WIDTH] = w
      GFX_TEXT[GFX_TEXT_HEIGHT] = h
      GFX_TEXT[GFX_TEXT_TURNS] = gfxNextCount(GFX_TEXT[GFX_TEXT_TURNS])
    }
  }

  /** Takes one thing the host wrote. */
  hear(): void {
    const { raw, said } = this
    said.take()
    const field = this.now()
    // What is typed after a Tab in the same frame is for the field the Tab went to. The other
    // kinds are about a text box the host has not opened for this field yet.
    if (field === null || (this.isLost && said.wrote !== GFX_WROTE_TYPED)) {
      return
    }
    raw.clear()
    for (let i: i32 = 0; i < said.length; i++) {
      raw.put(said.byte(i))
    }
    const { from, to, wrote } = said
    if (wrote === GFX_WROTE_TYPED) {
      field.stop()
      field.type(raw, Edit.Typing)
    } else if (wrote === GFX_WROTE_PASTED) {
      if (field.composing.length === 0) {
        field.type(raw, Edit.Other)
      }
    } else if (wrote === GFX_WROTE_COMPOSED) {
      field.compose(raw, from)
    } else if (wrote === GFX_WROTE_COMPOSING) {
      field.isComposing = from !== 0
      field.how = Edit.Other
    } else if (wrote === GFX_WROTE_EDITED) {
      this.edit(field, from, to)
    } else if (wrote === GFX_WROTE_SELECTED) {
      this.move(field, from, to)
    }
    field.holdKeys()
  }

  // The box changed: what was from `from` up to `to` in it is now what is in `raw`.
  private edit(field: TextInput, from: i32, to: i32): void {
    const { clean, raw } = this
    const had = GFX_TEXT[GFX_TEXT_LENGTH]
    if (from > to || to > had) {
      return
    }
    field.sync()
    // A selection that the box has only the end of goes as a whole.
    const low = this.isCut ? field.low() : this.valueAt(field, from)
    const top = this.isCut ? field.top() : this.valueAt(field, to)
    if (this.isCut) {
      // The box now starts where the selection did.
      this.from = least(this.from, field.toShown(low))
    }
    if (!keep(from, to, raw)) {
      this.isLost = true
    }
    cleanText(raw, clean, !field.isMulti)
    if (field.isSame ? clean.length !== raw.length : countOf(clean) !== countOf(raw)) {
      // The box is no longer what the field shows, so what it says next would be misread.
      this.isLost = true
    }
    field.change(low, top, clean, kindOfEdit(field, from === to, raw.length === 0))
    this.settle(field)
  }

  private move(field: TextInput, anchor: i32, cursor: i32): void {
    const had = GFX_TEXT[GFX_TEXT_LENGTH]
    const isTold = anchor === GFX_TEXT[GFX_TEXT_ANCHOR] && cursor === GFX_TEXT[GFX_TEXT_CURSOR]
    if (isTold || anchor > had || cursor > had) {
      return
    }
    GFX_TEXT[GFX_TEXT_ANCHOR] = anchor
    GFX_TEXT[GFX_TEXT_CURSOR] = cursor
    const from = this.valueAt(field, anchor)
    const to = this.valueAt(field, cursor)
    this.isCut = false
    if (from !== field.anchor.peek() || to !== field.cursor.peek()) {
      if (!field.isComposing) {
        field.how = Edit.Other
      }
      field.goalAt = -1
      field.put(from, to)
    }
  }

  // Where the host has the cursor after an edit, until it says otherwise.
  private settle(field: TextInput): void {
    const at = this.boxAt(field)
    this.isCut = false
    GFX_TEXT[GFX_TEXT_ANCHOR] = at
    GFX_TEXT[GFX_TEXT_CURSOR] = at
  }

  // Where in the text a byte of the box is. A box that shows something else than the text has
  // what was typed since the last frame as it is, so there the characters are counted.
  private valueAt(field: TextInput, at: i32): i32 {
    if (field.isSame || field.composing.length > 0) {
      return field.toValue(sum(this.from, at))
    }
    const text = field.value.ref.peek()
    const count = least(at, GFX_TEXT[GFX_TEXT_LENGTH])
    let to = field.toValue(this.from)
    for (let i: i32 = 0; i < count; i++) {
      if (!isRest(toI32(byteIn(GFX_TEXT_BOX, i)))) {
        to = endOf(text, to)
      }
    }
    return to
  }

  // Where in the box the cursor is, which is `valueAt` the other way round.
  private boxAt(field: TextInput): i32 {
    if (field.isSame || field.composing.length > 0) {
      return less(field.shownCursor(), this.from)
    }
    const text = field.value.ref.peek()
    const cursor = field.cursor.peek()
    const count = GFX_TEXT[GFX_TEXT_LENGTH]
    let to = field.toValue(this.from)
    let at: i32 = 0
    while (to < cursor && at < count) {
      to = endOf(text, to)
      at = sum(at, 1)
      while (at < count && isRest(toI32(byteIn(GFX_TEXT_BOX, at)))) {
        at = sum(at, 1)
      }
    }
    return at
  }
}

const kindOfEdit = (field: TextInput, isInsert: boolean, isErase: boolean): Edit => {
  if (field.isComposing) {
    return Edit.Composing
  }
  if (isInsert) {
    return Edit.Typing
  }
  return isErase ? Edit.Erasing : Edit.Other
}

// Makes the same edit in the program's copy of the box, or answers `false` when it has no
// room for it.
const keep = (from: i32, to: i32, text: TextBuf): boolean => {
  const had = GFX_TEXT[GFX_TEXT_LENGTH]
  const count = sum(less(had, less(to, from)), text.length)
  if (count > GFX_TEXT_BOX_BYTES) {
    return false
  }
  const end = sum(from, text.length)
  if (end > to) {
    for (let i = less(had, 1); i >= to && i >= 0; i--) {
      putByte(GFX_TEXT_BOX, sum(end, less(i, to)), byteIn(GFX_TEXT_BOX, i))
    }
  } else {
    for (let i = to; i < had; i++) {
      putByte(GFX_TEXT_BOX, sum(end, less(i, to)), byteIn(GFX_TEXT_BOX, i))
    }
  }
  for (let i: i32 = 0; i < text.length; i++) {
    putByte(GFX_TEXT_BOX, sum(from, i), text.byte(i))
  }
  GFX_TEXT[GFX_TEXT_LENGTH] = count
  return true
}

// The box is lent to these two, because an index into another module's storage is only proven through a parameter.
const byteIn = (box: readonly u8[], i: i32): u8 => (i >= 0 && i < toI32(box.length) ? box[i] : 0)

const putByte = (box: u8[], i: i32, b: u8): void => {
  if (i >= 0 && i < toI32(box.length)) {
    box[i] = b
  }
}

const hear = (d: Desk): void => {
  d.hear()
}

const listen = (d: Desk): void => {
  d.listen()
}

// ---- the fields of a graph ----

const FIELDS = new Array<Fields | null>(1)

/** The fields of one graph. */
class Fields {
  readonly rt: Rt
  readonly made: Store<TextInput>
  readonly hands: Store<Hand>
  readonly desks: Store<Desk>
  desk: Desk | null = null
  before: Fields | null = null

  constructor(rt: Rt) {
    this.rt = rt
    this.made = new Store<TextInput>(rt, rt.addStore(updateFields))
    this.hands = new Store<Hand>(rt, rt.addStore(updateFields))
    this.desks = new Store<Desk>(rt, rt.addStore(updateFields))
  }

  deskOf(ui: Ui): Desk {
    let at = this.desk
    while (at !== null) {
      if (at.ui === ui) {
        return at
      }
      at = at.before
    }
    const desk = new Desk(ui, this.desk)
    this.desk = desk
    // They are there for every field of the tree, so they do not go with the first one.
    const owner = ui.enterOwner()
    ui.routing.written = this.desks.handler(desk, hear)
    ui.routing.listens = this.desks.handler(desk, listen)
    if (owner !== null) {
      owner.leave()
    }
    return desk
  }
}

// The one it finds goes first: a program with several graphs changes one of them many times over.
const fieldsOf = (rt: Rt): Fields | null => {
  const first = FIELDS[0]
  let at = first
  let passed: Fields | null = null
  while (at !== null && at.rt !== rt) {
    passed = at
    at = at.before
  }
  if (at !== null && passed !== null) {
    passed.before = at.before
    at.before = first
    FIELDS[0] = at
  }
  return at
}

const makeFields = (rt: Rt): Fields => {
  const had = fieldsOf(rt)
  if (had !== null) {
    return had
  }
  const fields = new Fields(rt)
  fields.before = FIELDS[0]
  FIELDS[0] = fields
  return fields
}

// One for the three stores, which leave a node of another alone: the compiler stops calling
// each update directly when a program has more than eight of them. No node here has a value.
const updateFields = (rt: Rt, n: i32): boolean => {
  const fields = fieldsOf(rt)
  if (fields !== null) {
    fields.made.update(n)
    fields.hands.update(n)
    fields.desks.update(n)
  }
  return false
}

/**
 * Makes a field that edits a text. The program and the field share the text: read it, or
 * change it, whenever you like. The field belongs to the scope or effect that made it.
 *
 * @param ui - the tree it is for.
 * @param value - the text it shows and writes.
 * @returns the field. Put its `node` in the tree.
 */
export const textInput = (ui: Ui, value: Text): TextInput => {
  const fields = makeFields(ui.rt)
  const { hands, made } = fields
  const t = new TextInput(ui, fields.deskOf(ui), value)
  const hand = new Hand(t)
  t.node
    .onText(made.handler(t, strike))
    .onPointerDown(hands.handler(hand, press))
    .onPointerMove(hands.handler(hand, pick))
    .onPointerUp(hands.handler(hand, lift))
    .onWheel(hands.handler(hand, turn))
    .onDrag(hands.handler(hand, pull))
  made.effect(t, dress)
  made.effect(t, attend)
  made.effect(t, follow)
  made.effect(t, slide)
  ui.dirty.afterLayout(made.handler(t, measure))
  return t
}

/**
 * Types a text into the field that has the focus, as a keyboard does. It is for a test.
 *
 * @param ui - the tree.
 * @param text - what is typed.
 * @returns `false` when no text field has the focus, or it takes nothing of the text.
 */
export const typeText = (ui: Ui, text: string): boolean => {
  const desk = fieldsOf(ui.rt)?.deskOf(ui) ?? null
  if (desk === null) {
    return false
  }
  const field = desk.now()
  if (field === null) {
    return false
  }
  const { raw } = desk
  raw.clear()
  raw.str(text)
  field.stop()
  return field.type(raw, Edit.Typing)
}
