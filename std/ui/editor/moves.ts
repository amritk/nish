/**
 * `nish/ui/editor/moves`: moves the cursor of a `nish/ui/editor/buffer`, by visible
 * character, word, line, page and file.
 *
 *     import { makeBuffer, Selection } from "nish/ui/editor/buffer"
 *     import { Move, moveSelection } from "nish/ui/editor/moves"
 *
 *     export const main = (): i32 => {
 *       const made = makeBuffer("const a = 1\nb\nconst c = 3\n")
 *       if (made.isErr()) {
 *         return 1
 *       }
 *       const buffer = made.value
 *       const cursor = new Selection()
 *       moveSelection(buffer, cursor, Move.LineEnd, false, 20)
 *       moveSelection(buffer, cursor, Move.Down, false, 20)    // the end of the short line
 *       moveSelection(buffer, cursor, Move.Down, false, 20)    // the end of the third
 *       return cursor.head === 25 ? 0 : 1
 *     }
 *
 * **A visible character** is one of these, and the cursor never stops inside one:
 *
 * - a character with the combining marks after it, such as `e` and an accent;
 * - an emoji with a variation selector or a skin tone after it;
 * - emoji that a zero-width joiner makes one, such as a family;
 * - two regional indicators, which are a flag;
 * - a carriage return and the line feed after it.
 *
 * **The table is small and local.** It covers those, with the marks of Latin, Greek,
 * Cyrillic, Hebrew, Arabic, Devanagari and Thai. It is not all of Unicode's rules for
 * a grapheme cluster: Hangul written as separate jamo, the conjuncts of Indic scripts
 * and the marks of the scripts it leaves out are more than one step.
 *
 * Nothing here allocates: `ui_editor_text_moves` compares `Arena.mark()` before and
 * after a run of every move.
 */
import { bufferClamp, bufferMinus, bufferPlus, MAX_LINES, Selection, TextBuffer } from "./buffer"

/** Where a move goes. */
export enum Move {
  /** To the visible character before. */
  Left = 0,
  /** To the visible character after. */
  Right = 1,
  /** To the start of the word, or of the run of punctuation, before. */
  WordLeft = 2,
  /** To the end of the word, or of the run of punctuation, after. */
  WordRight = 3,
  /** To the start of the line. */
  LineStart = 4,
  /** To the end of the line. */
  LineEnd = 5,
  /** To the same column of the line above. */
  Up = 6,
  /** To the same column of the line below. */
  Down = 7,
  /** To the same column a page above. */
  PageUp = 8,
  /** To the same column a page below. */
  PageDown = 9,
  /** To the start of the text. */
  FileStart = 10,
  /** To the end of the text. */
  FileEnd = 11,
}

const JOINER: i32 = 0x200d

// The marks that belong to the character before them, as the first and the last of
// each run, in order.
const EXTENDERS: readonly i32[] = [
  0x300, 0x36f, 0x483, 0x489, 0x591, 0x5bd, 0x5bf, 0x5bf, 0x5c1, 0x5c2, 0x5c4, 0x5c5, 0x5c7, 0x5c7, 0x610,
  0x61a, 0x64b, 0x65f, 0x670, 0x670, 0x6d6, 0x6dc, 0x6df, 0x6e4, 0x6e7, 0x6e8, 0x6ea, 0x6ed, 0x897, 0x89f,
  0x8ca, 0x8e1, 0x8e3, 0x903, 0x93a, 0x93c, 0x93e, 0x94f, 0x951, 0x957, 0x962, 0x963, 0xe31, 0xe31, 0xe34,
  0xe3a, 0xe47, 0xe4e, 0x1ab0, 0x1aff, 0x1cd0, 0x1cd2, 0x1cd4, 0x1ce8, 0x1ced, 0x1ced, 0x1cf4, 0x1cf4, 0x1cf7,
  0x1cf9, 0x1dc0, 0x1dff, 0x200c, 0x200d, 0x20d0, 0x20ff, 0x2de0, 0x2dff, 0x302a, 0x302f, 0x3099, 0x309a,
  0xa66f, 0xa672, 0xa674, 0xa67d, 0xa69e, 0xa69f, 0xa8e0, 0xa8f1, 0xa8ff, 0xa8ff, 0xfb1e, 0xfb1e, 0xfe00,
  0xfe0f, 0xfe20, 0xfe2f, 0x102e0, 0x102e0, 0x10efa, 0x10eff, 0x1d242, 0x1d244, 0x1e08f, 0x1e08f, 0x1f3fb,
  0x1f3ff, 0xe0020, 0xe007f, 0xe0100, 0xe01ef,
]

// The characters that a joiner can make one of, in the same form.
const PICTURES: readonly i32[] = [
  0xa9, 0xa9, 0xae, 0xae, 0x203c, 0x203c, 0x2049, 0x2049, 0x2122, 0x2122, 0x2139, 0x2139, 0x2190, 0x2bff,
  0x3030, 0x3030, 0x303d, 0x303d, 0x3297, 0x3297, 0x3299, 0x3299, 0x1f000, 0x1f1e5, 0x1f200, 0x1f3fa, 0x1f400,
  0x1faff,
]

// The first entry not below the code is the last of its run, at an odd place, when the
// code is past the first. At an even place it is the first of a run.
const isInTable = (table: readonly i32[], code: i32): boolean => {
  for (let i: i32 = 0; i < toI32(table.length); i += 1) {
    if (code <= table[i]) {
      return (i & 1) === 1 || code === table[i]
    }
  }
  return false
}

const isExtender = (code: i32): boolean => code >= 0x300 && isInTable(EXTENDERS, code)

const isRegional = (code: i32): boolean => code >= 0x1f1e6 && code <= 0x1f1ff

// How many bytes the character that starts with this one has.
const codeSize = (b: i32): i32 => {
  if (b < 0xe0) {
    return b < 0x80 ? 1 : 2
  }
  return b < 0xf0 ? 3 : 4
}

const afterCode = (buffer: TextBuffer, at: i32): i32 => bufferPlus(at, codeSize(buffer.byteAt(at)))

const beforeCode = (buffer: TextBuffer, at: i32): i32 => buffer.boundary(bufferMinus(at, 1))

// The code point at a place where one starts, or -1 at the end of the text.
const codeAt = (buffer: TextBuffer, at: i32): i32 => {
  const b = buffer.byteAt(at)
  if (b < 0x80) {
    return b
  }
  const second = buffer.byteAt(bufferPlus(at, 1)) & 0x3f
  if (b < 0xe0) {
    return ((b & 0x1f) << 6) | second
  }
  const third = buffer.byteAt(bufferPlus(at, 2)) & 0x3f
  if (b < 0xf0) {
    return ((b & 0x0f) << 12) | (second << 6) | third
  }
  const fourth = buffer.byteAt(bufferPlus(at, 3)) & 0x3f
  return ((b & 0x07) << 18) | (second << 12) | (third << 6) | fourth
}

/**
 * Where the visible character at a place ends.
 *
 * @param buffer The text.
 * @param offset The byte offset where it starts.
 * @returns The byte offset after it, or the end of the text.
 */
export const nextChar = (buffer: TextBuffer, offset: i32): i32 => {
  const length = buffer.length()
  const start = buffer.boundary(offset)
  if (start >= length) {
    return length
  }
  const first = buffer.byteAt(start)
  // Nothing that is ASCII, nor the end of the text, joins a plain letter before it.
  if (first >= 32 && first < 127 && buffer.byteAt(bufferPlus(start, 1)) < 0x80) {
    return bufferPlus(start, 1)
  }
  const code = codeAt(buffer, start)
  let at = afterCode(buffer, start)
  if (code === 13 && buffer.byteAt(at) === 10) {
    return bufferPlus(at, 1)
  }
  // A mark after a control character is one of its own.
  if (code < 32 || code === 127) {
    return at
  }
  if (isRegional(code) && isRegional(codeAt(buffer, at))) {
    at = afterCode(buffer, at)
  }
  const isPicture = isInTable(PICTURES, code)
  let isJoined = false
  while (at < length) {
    const next = codeAt(buffer, at)
    if (isExtender(next)) {
      isJoined = isPicture && next === JOINER
    } else if (isJoined && isInTable(PICTURES, next)) {
      isJoined = false
    } else {
      break
    }
    at = afterCode(buffer, at)
  }
  return at
}

/**
 * Where the visible character before a place starts.
 *
 * @param buffer The text.
 * @param offset The byte offset.
 * @returns The byte offset where it starts, or 0 at the start of the text.
 */
export const prevChar = (buffer: TextBuffer, offset: i32): i32 => {
  const end = buffer.boundary(offset)
  // Back to a place that no visible character goes across, then on to the last start.
  let start = beforeCode(buffer, end)
  while (start > 0) {
    const code = codeAt(buffer, start)
    const before = codeAt(buffer, beforeCode(buffer, start))
    const isInside =
      isExtender(code) ||
      before === JOINER ||
      (isRegional(code) && isRegional(before)) ||
      (code === 10 && before === 13)
    if (!isInside) {
      break
    }
    start = beforeCode(buffer, start)
  }
  let next = nextChar(buffer, start)
  while (next < end) {
    start = next
    next = nextChar(buffer, start)
  }
  return start
}

/**
 * How many visible characters are between the start of a line and a place in it.
 *
 * @param buffer The text.
 * @param offset The byte offset.
 * @returns The column, where the first is 0.
 */
export const columnOf = (buffer: TextBuffer, offset: i32): i32 => {
  let at = buffer.lineStart(buffer.lineOf(offset))
  const end = buffer.boundary(offset)
  let column: i32 = 0
  while (at < end) {
    at = nextChar(buffer, at)
    column = bufferPlus(column, 1)
  }
  return column
}

/**
 * The place in a line that has so many visible characters before it.
 *
 * @param buffer The text.
 * @param line The line, where the first is 0.
 * @param column The column, where the first is 0.
 * @returns The byte offset, which is the end of a line that is shorter.
 */
export const offsetAt = (buffer: TextBuffer, line: i32, column: i32): i32 => {
  const end = buffer.lineEnd(line)
  let at = buffer.lineStart(line)
  for (let i: i32 = 0; i < column && at < end; i++) {
    at = nextChar(buffer, at)
  }
  return at
}

// What a byte is to a move by word. Every character that is not ASCII is part of a word.
enum WordClass {
  Blank = 0,
  Break = 1,
  Word = 2,
  Mark = 3,
}

const classOf = (b: i32): WordClass => {
  if (b === 32 || b === 9) {
    return WordClass.Blank
  }
  if (b === 10 || b === 13) {
    return WordClass.Break
  }
  return isWordByte(b) ? WordClass.Word : WordClass.Mark
}

/**
 * Whether a byte is part of a word: a letter, a digit, `_`, or any of a character that
 * is not ASCII.
 *
 * @internal
 */
export const isWordByte = (b: i32): boolean =>
  (b >= 97 && b <= 122) || (b >= 65 && b <= 90) || (b >= 48 && b <= 57) || b === 95 || b >= 128

// A line break is one move. Otherwise it is the blanks, then what is of one class.
const wordAfter = (buffer: TextBuffer, offset: i32): i32 => {
  const length = buffer.length()
  let at = offset
  if (at < length && classOf(buffer.byteAt(at)) === WordClass.Break) {
    return nextChar(buffer, at)
  }
  while (at < length && classOf(buffer.byteAt(at)) === WordClass.Blank) {
    at = nextChar(buffer, at)
  }
  const kind = classOf(buffer.byteAt(at))
  while (kind !== WordClass.Break && at < length && classOf(buffer.byteAt(at)) === kind) {
    at = nextChar(buffer, at)
  }
  return at
}

// Where the visible character before a place starts. One that ends in an ASCII byte is
// that byte alone, or a line break.
const charBefore = (buffer: TextBuffer, at: i32): i32 => {
  const last = bufferMinus(at, 1)
  const b = buffer.byteAt(last)
  return b < 0x80 && b !== 10 ? last : prevChar(buffer, at)
}

const wordBefore = (buffer: TextBuffer, offset: i32): i32 => {
  let at = offset
  let last = charBefore(buffer, at)
  if (classOf(buffer.byteAt(last)) === WordClass.Break) {
    return last
  }
  while (at > 0 && classOf(buffer.byteAt(last)) === WordClass.Blank) {
    at = last
    last = charBefore(buffer, at)
  }
  const kind = classOf(buffer.byteAt(last))
  if (at <= 0 || kind === WordClass.Break) {
    return at
  }
  at = last
  if (kind === WordClass.Mark) {
    last = charBefore(buffer, at)
    while (at > 0 && classOf(buffer.byteAt(last)) === kind) {
      at = last
      last = charBefore(buffer, at)
    }
    return at
  }
  // By the byte: `prevChar` for each character would go over a long row of flags again
  // and again.
  while (at > 0 && classOf(buffer.byteAt(bufferMinus(at, 1))) === kind) {
    at -= 1
  }
  if (at >= last) {
    return last
  }
  // The marks of a character of another class are not part of the word after it.
  const start = prevChar(buffer, afterCode(buffer, at))
  return start < at ? nextChar(buffer, start) : at
}

// The same column so many lines on, or the end of the text from the last line.
const linesOn = (buffer: TextBuffer, head: i32, by: i32, goal: i32): i32 => {
  const line = buffer.lineOf(head)
  const last = bufferMinus(buffer.lineCount(), 1)
  if (line >= last) {
    return buffer.length()
  }
  const to = bufferPlus(line, by)
  return offsetAt(buffer, to < last ? to : last, goal)
}

const linesBack = (buffer: TextBuffer, head: i32, by: i32, goal: i32): i32 => {
  const line = buffer.lineOf(head)
  return line > 0 ? offsetAt(buffer, bufferMinus(line, by), goal) : 0
}

/**
 * Moves the cursor, and ends a run of typing. `Up` from the first line goes to the start
 * of the text and `Down` from the last to its end, and so do the page moves from those
 * lines. A page move from any other line stops at the first or last one, in its column.
 *
 * @param buffer The text.
 * @param selection The cursor, which is changed.
 * @param move Where to.
 * @param isExtending `true` to select what the cursor goes across. Otherwise nothing is
 *   selected after it, and `Left` and `Right` go to that end of what was selected.
 * @param pageLines How many lines `PageUp` and `PageDown` go. Less than 1 counts as 1.
 */
export const moveSelection = (
  buffer: TextBuffer,
  selection: Selection,
  move: Move,
  isExtending: boolean,
  pageLines: i32
): void => {
  buffer.endRun()
  const head = buffer.boundary(selection.head)
  const isVertical = move === Move.Up || move === Move.Down || move === Move.PageUp || move === Move.PageDown
  let goal: i32 = -1
  if (isVertical) {
    goal = selection.goal < 0 ? columnOf(buffer, head) : selection.goal
  }
  // More lines than a text has go as far as all of them.
  const page = bufferClamp(pageLines, 1, MAX_LINES)
  const isCollapsing = !isExtending && !selection.isEmpty()
  let to = head
  if (move === Move.Left) {
    to = isCollapsing ? buffer.boundary(selection.start()) : prevChar(buffer, head)
  } else if (move === Move.Right) {
    to = isCollapsing ? buffer.boundary(selection.end()) : nextChar(buffer, head)
  } else if (move === Move.WordLeft) {
    to = wordBefore(buffer, head)
  } else if (move === Move.WordRight) {
    to = wordAfter(buffer, head)
  } else if (move === Move.LineStart) {
    to = buffer.lineStart(buffer.lineOf(head))
  } else if (move === Move.LineEnd) {
    to = buffer.lineEnd(buffer.lineOf(head))
  } else if (move === Move.Up) {
    to = linesBack(buffer, head, 1, goal)
  } else if (move === Move.Down) {
    to = linesOn(buffer, head, 1, goal)
  } else if (move === Move.PageUp) {
    to = linesBack(buffer, head, page, goal)
  } else if (move === Move.PageDown) {
    to = linesOn(buffer, head, page, goal)
  } else if (move === Move.FileStart) {
    to = 0
  } else {
    to = buffer.length()
  }
  selection.select(isExtending ? selection.anchor : to, to)
  selection.goal = goal
}
