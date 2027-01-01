/**
 * `nish/ui/editor/commands`: what the keys of a code editor do to a
 * `nish/ui/editor/buffer`: typing with its pairs, erasing, a new line, and moving,
 * copying, indenting and commenting whole lines.
 *
 *     import { makeBuffer, Selection } from "nish/ui/editor/buffer"
 *     import { newLine, typeText } from "nish/ui/editor/commands"
 *
 *     export const main = (): i32 => {
 *       const made = makeBuffer("")
 *       if (made.isErr()) {
 *         return 1
 *       }
 *       const buffer = made.value
 *       const cursor = new Selection()
 *       const typed = typeText(buffer, cursor, "{", 0)    // the buffer has {}
 *       const split = newLine(buffer, cursor, "  ")       // and now three lines
 *       if (typed.isErr() || split.isErr()) {
 *         return 1
 *       }
 *       return buffer.lineCount() === 3 && cursor.head === 4 ? 0 : 1
 *     }
 *
 * **Each is one undo step**, except that typing and erasing join a run of the same, as
 * `TextBuffer.begin` says. Each moves the selection with the text it changes.
 *
 * **Each changes everything or nothing.** One that has no room for its result comes back
 * as a `BufferError`, with the text and the selection as they were. `Ok(true)` is a
 * change to the text, and `Ok(false)` is none, such as moving the first line up.
 *
 * **The lines a command is for** are those that the selection touches. A selection that
 * goes on to the start of a line, as one of whole lines does, does not touch that one.
 *
 * Nothing here allocates: `ui_editor_text_commands` compares `Arena.mark()` before and
 * after a run of every command.
 */
import {
  BufferError,
  bufferMinus,
  bufferPlus,
  EditKind,
  MAX_BYTES,
  MAX_LINES,
  Selection,
  TextBuffer,
} from "./buffer"
import { columnOf, isWordByte, nextChar, offsetAt, prevChar } from "./moves"

// The longest step of indent.
const UNIT_BYTES: i32 = 8

// What a bracket or a quote puts around a selection, or "" for any other byte.
const pairOf = (b: i32): string => {
  if (b === 40) {
    return "()"
  }
  if (b === 91) {
    return "[]"
  }
  if (b === 123) {
    return "{}"
  }
  return quotesOf(b)
}

const quotesOf = (b: i32): string => {
  if (b === 34) {
    return '""'
  }
  if (b === 39) {
    return "''"
  }
  return b === 96 ? "``" : ""
}

const isQuoteByte = (b: i32): boolean => b === 34 || b === 39 || b === 96

const isCloserByte = (b: i32): boolean => b === 41 || b === 93 || b === 125 || isQuoteByte(b)

// The byte that closes what this one opens, or -1.
const closerOf = (b: i32): i32 => {
  const pair = pairOf(b)
  return toI32(pair.length) === 2 ? toI32(pair.charCodeAt(1)) : toI32(-1)
}

// Whether what is typed before this byte, or before the end of the text, brings its closer.
const isGapByte = (b: i32): boolean => b < 0 || isBlankByte(b) || isBreakByte(b) || isCloserByte(b)

// Whether a quote after this byte is typed alone: escaped, or the end of a string or a
// word.
const isLoneQuote = (b: i32, before: i32): boolean =>
  isQuoteByte(b) && (before === 92 || before === b || isWordByte(before))

// Whether a backslash escapes what is at a place: an odd number of them are before it.
const isEscapedAt = (buffer: TextBuffer, at: i32): boolean => {
  let isEscaped = false
  let first = at
  while (first > 0 && buffer.byteAt(bufferMinus(first, 1)) === 92) {
    first = bufferMinus(first, 1)
    isEscaped = !isEscaped
  }
  return isEscaped
}

// Whether this opening byte, typed between these two, brings its closer.
const isPairedAt = (b: i32, before: i32, next: i32): boolean => isGapByte(next) && !isLoneQuote(b, before)

const isBlankByte = (b: i32): boolean => b === 32 || b === 9

const isBreakByte = (b: i32): boolean => b === 10 || b === 13

const hasLineFeed = (text: string): boolean => text.indexOf("\n") >= 0

// A step of indent that is none is left out, so that it cannot be refused halfway.
const indentUnit = (unit: string): string => {
  for (let i: i32 = 0; i < toI32(unit.length); i++) {
    if (i >= UNIT_BYTES || !isBlankByte(toI32(unit.charCodeAt(i)))) {
      return ""
    }
  }
  return unit
}

// So many times a few bytes, for a count of lines.
const timesLines = (size: i32, lines: i32): i32 =>
  size >= 0 && size <= UNIT_BYTES && lines >= 0 && lines <= MAX_LINES ? size * lines : 0

// Puts a text in one place of an open step, and answers where it ends. The command asked
// `room` first and the text is one of this module's, so the buffer does not refuse it.
const putText = (buffer: TextBuffer, from: i32, to: i32, text: string): i32 => {
  const end = buffer.replace(from, to, text)
  return end.isErr() ? from : end.value
}

const putCopy = (buffer: TextBuffer, at: i32, from: i32, to: i32): i32 => {
  const end = buffer.copy(at, from, to)
  return end.isErr() ? at : end.value
}

// Where a place is after a part of the text gave way to `added` bytes.
const placeAfter = (at: i32, from: i32, to: i32, added: i32): i32 => {
  if (at < from) {
    return at
  }
  return at < to ? from : bufferPlus(bufferMinus(at, bufferMinus(to, from)), added)
}

const putAndFollow = (buffer: TextBuffer, selection: Selection, from: i32, to: i32, text: string): void => {
  const added = bufferMinus(putText(buffer, from, to, text), from)
  selection.select(placeAfter(selection.anchor, from, to, added), placeAfter(selection.head, from, to, added))
}

// Whether an end of the selection is outside the text or inside a character, which the
// buffer would refuse once part of the step was made.
const isAstray = (buffer: TextBuffer, selection: Selection): boolean =>
  buffer.boundary(selection.anchor) !== selection.anchor || buffer.boundary(selection.head) !== selection.head

const firstLine = (buffer: TextBuffer, selection: Selection): i32 => buffer.lineOf(selection.start())

const lastLine = (buffer: TextBuffer, selection: Selection): i32 => {
  const end = selection.end()
  const last = buffer.lineOf(end)
  return last > firstLine(buffer, selection) && buffer.lineStart(last) === end ? bufferMinus(last, 1) : last
}

// Where the blanks that a line starts with end.
const indentEnd = (buffer: TextBuffer, line: i32): i32 => {
  let at = buffer.lineStart(line)
  while (isBlankByte(buffer.byteAt(at))) {
    at = bufferPlus(at, 1)
  }
  return at
}

// The line break that a line ends with. The last line has none, and takes the one before.
const breakOf = (buffer: TextBuffer, line: i32): string => {
  const isLast = line > 0 && bufferPlus(line, 1) >= buffer.lineCount()
  const from = isLast ? bufferMinus(line, 1) : line
  return buffer.byteAt(buffer.lineEnd(from)) === 13 ? "\r\n" : "\n"
}

/**
 * Types a text in place of the selection. One bracket or quote is more than itself:
 *
 * - with something selected, it goes around that, which stays selected;
 * - before the same closing bracket or quote, it only moves the cursor past it, unless a
 *   backslash escapes the quote;
 * - before a blank, a closing bracket, a quote or the end of a line, it brings the one
 *   that closes it. A quote after a word, a backslash or the same quote does not.
 *
 * A text with a line feed is an undo step of its own.
 *
 * @param buffer The text.
 * @param selection The cursor, which goes after what is typed.
 * @param text What was typed or pasted.
 * @param now The time in milliseconds, as `TextBuffer.begin` takes it.
 * @returns Whether the text changed, or why it could not.
 */
export const typeText = (
  buffer: TextBuffer,
  selection: Selection,
  text: string,
  now: f64
): Result<boolean, BufferError> => {
  const from = selection.start()
  const to = selection.end()
  const typed: i32 = toI32(text.length) === 1 ? toI32(text.charCodeAt(0)) : toI32(-1)
  const pair = pairOf(typed)
  if (from !== to && pair !== "") {
    return surround(buffer, selection, text)
  }
  const next = buffer.byteAt(to)
  const before = from > 0 ? buffer.byteAt(bufferMinus(from, 1)) : toI32(-1)
  const isEscaped = isQuoteByte(typed) && isEscapedAt(buffer, from)
  if (from === to && typed === next && isCloserByte(typed) && !isEscaped) {
    buffer.endRun()
    selection.place(bufferPlus(to, 1))
    return Ok(false)
  }
  const isPair = pair !== "" && isPairedAt(typed, before, next)
  buffer.begin(selection, hasLineFeed(text) ? EditKind.Command : EditKind.Typing, now)
  const end = buffer.replace(from, to, isPair ? pair : text)
  if (end.isErr()) {
    buffer.commit(selection)
    return Err(end.error)
  }
  const isChanged = from !== to || end.value !== from
  selection.place(isPair ? bufferPlus(from, 1) : end.value)
  buffer.commit(selection)
  return Ok(isChanged)
}

const surround = (buffer: TextBuffer, selection: Selection, opener: string): Result<boolean, BufferError> => {
  let closer = opener
  if (opener === "(") {
    closer = ")"
  } else if (opener === "[") {
    closer = "]"
  } else if (opener === "{") {
    closer = "}"
  }
  if (isAstray(buffer, selection)) {
    return Err(BufferError.Range)
  }
  const room = buffer.room(2, 0)
  if (room.isErr()) {
    return Err(room.error)
  }
  buffer.begin(selection, EditKind.Command, 0)
  putText(buffer, selection.end(), selection.end(), closer)
  putAndFollow(buffer, selection, selection.start(), selection.start(), opener)
  buffer.commit(selection)
  return Ok(true)
}

// Takes a part away and leaves the cursor there.
const erase = (
  buffer: TextBuffer,
  selection: Selection,
  from: i32,
  to: i32,
  kind: EditKind,
  now: f64
): Result<boolean, BufferError> => {
  // Without a selection the part is one visible character or a pair, and only the last
  // byte of those can be a line feed. A selection is a step of its own as it is.
  const isBreak = from < to && buffer.byteAt(bufferMinus(to, 1)) === 10
  buffer.begin(selection, isBreak ? EditKind.Command : kind, now)
  const end = buffer.replace(from, to, "")
  if (end.isErr()) {
    buffer.commit(selection)
    return Err(end.error)
  }
  selection.place(from)
  buffer.commit(selection)
  return Ok(from !== to)
}

/**
 * Erases what is selected, or the visible character before the cursor. Between a bracket
 * and the one that closes it, it erases both. Between two quotes it does so only where
 * `typeText` would bring the second: not after a word, a backslash or the same quote, nor
 * before anything but a blank, a closing bracket, a quote or the end of a line.
 *
 * @param buffer The text.
 * @param selection The cursor.
 * @param now The time in milliseconds, as `TextBuffer.begin` takes it.
 * @returns Whether the text changed. An error is a selection outside the text.
 */
export const eraseBack = (
  buffer: TextBuffer,
  selection: Selection,
  now: f64
): Result<boolean, BufferError> => {
  const to = selection.end()
  if (!selection.isEmpty()) {
    return erase(buffer, selection, selection.start(), to, EditKind.Command, now)
  }
  const from = prevChar(buffer, to)
  const opener = to > 0 ? buffer.byteAt(bufferMinus(to, 1)) : toI32(-1)
  const before = to > 1 ? buffer.byteAt(bufferMinus(to, 2)) : toI32(-1)
  const closer = closerOf(opener)
  const after = to < buffer.length() ? buffer.byteAt(bufferPlus(to, 1)) : toI32(-1)
  const isTyped = !isQuoteByte(opener) || isPairedAt(opener, before, after)
  const isPair = closer >= 0 && closer === buffer.byteAt(to) && isTyped
  return erase(buffer, selection, from, isPair ? bufferPlus(to, 1) : to, EditKind.Erasing, now)
}

/**
 * Erases what is selected, or the visible character after the cursor.
 *
 * @param buffer The text.
 * @param selection The cursor.
 * @param now The time in milliseconds, as `TextBuffer.begin` takes it.
 * @returns Whether the text changed. An error is a selection outside the text.
 */
export const eraseAhead = (
  buffer: TextBuffer,
  selection: Selection,
  now: f64
): Result<boolean, BufferError> => {
  const from = selection.start()
  if (!selection.isEmpty()) {
    return erase(buffer, selection, from, selection.end(), EditKind.Command, now)
  }
  return erase(buffer, selection, from, nextChar(buffer, from), EditKind.Erasing, now)
}

/**
 * Breaks the line in place of the selection. The new line has the indent of the one it
 * leaves, and one step more after a `{`. Between `{` and `}` the `}` goes to a line of
 * its own below. The line break is the kind that the line has.
 *
 * @param buffer The text.
 * @param selection The cursor, which goes to the new line.
 * @param unit One step of indent: at most 8 spaces or tabs. Any other text counts as none.
 * @returns `true`, or why the text could not be changed.
 */
export const newLine = (
  buffer: TextBuffer,
  selection: Selection,
  unit: string
): Result<boolean, BufferError> => {
  if (isAstray(buffer, selection)) {
    return Err(BufferError.Range)
  }
  const from = selection.start()
  const to = selection.end()
  const line = buffer.lineOf(from)
  const margin = buffer.lineStart(line)
  const blanks = indentEnd(buffer, line)
  const marginEnd = blanks < from ? blanks : from
  let last = from
  while (last > margin && isBlankByte(buffer.byteAt(bufferMinus(last, 1)))) {
    last = bufferMinus(last, 1)
  }
  const isInside = last > margin && buffer.byteAt(bufferMinus(last, 1)) === 123
  const isBetween = isInside && buffer.byteAt(to) === 125
  const lineBreak = breakOf(buffer, line)
  const step = isInside ? indentUnit(unit) : ""
  const each = bufferPlus(toI32(lineBreak.length), bufferMinus(marginEnd, margin))
  // One copy of an indent this long, or two of half of it, are over the cap before they
  // are added, and `bufferPlus` does not hold them.
  if (each > (isBetween ? MAX_BYTES >> 1 : MAX_BYTES)) {
    return Err(BufferError.Bytes)
  }
  const added = bufferPlus(bufferPlus(each, isBetween ? each : 0), toI32(step.length))
  const lines: i32 = isBetween ? 2 : 1
  const room = buffer.room(
    bufferMinus(added, bufferMinus(to, from)),
    bufferMinus(lines, bufferMinus(buffer.lineOf(to), line))
  )
  if (room.isErr()) {
    return Err(room.error)
  }
  buffer.begin(selection, EditKind.Command, 0)
  const start = putCopy(buffer, putText(buffer, from, to, lineBreak), margin, marginEnd)
  const cursor = putText(buffer, start, start, step)
  if (isBetween) {
    putCopy(buffer, putText(buffer, cursor, cursor, lineBreak), margin, marginEnd)
  }
  selection.place(cursor)
  buffer.commit(selection)
  return Ok(true)
}

/**
 * Indents the lines by one step. Of several, those with nothing in them are left alone.
 *
 * @param buffer The text.
 * @param selection What says which lines.
 * @param unit One step of indent: at most 8 spaces or tabs. Any other text counts as none.
 * @returns Whether the text changed, or why it could not.
 */
export const indentLines = (
  buffer: TextBuffer,
  selection: Selection,
  unit: string
): Result<boolean, BufferError> => {
  const first = firstLine(buffer, selection)
  const last = lastLine(buffer, selection)
  const step = indentUnit(unit)
  let count: i32 = 0
  for (let line = first; line <= last && line < MAX_LINES; line++) {
    if (first === last || buffer.lineStart(line) !== buffer.lineEnd(line)) {
      count = bufferPlus(count, 1)
    }
  }
  const room = buffer.room(timesLines(toI32(step.length), count), 0)
  if (room.isErr()) {
    return Err(room.error)
  }
  buffer.begin(selection, EditKind.Command, 0)
  for (let line = first; line <= last && line < MAX_LINES; line++) {
    const at = buffer.lineStart(line)
    if (first === last || at !== buffer.lineEnd(line)) {
      putAndFollow(buffer, selection, at, at, step)
    }
  }
  buffer.commit(selection)
  return Ok(count > 0 && step !== "")
}

/**
 * Takes one step of indent from the lines: a tab, or as many spaces as there are up to
 * the length of the step.
 *
 * @param buffer The text.
 * @param selection What says which lines.
 * @param unit One step of indent, as `indentLines` takes it.
 * @returns Whether the text changed.
 */
export const unindentLines = (buffer: TextBuffer, selection: Selection, unit: string): boolean => {
  const first = firstLine(buffer, selection)
  const last = lastLine(buffer, selection)
  const most = toI32(indentUnit(unit).length)
  let isChanged = false
  buffer.begin(selection, EditKind.Command, 0)
  for (let line = first; line <= last && line < MAX_LINES; line++) {
    const from = buffer.lineStart(line)
    let to = from
    if (most > 0 && buffer.byteAt(from) === 9) {
      to = bufferPlus(from, 1)
    }
    for (let i: i32 = 0; i < most && buffer.byteAt(to) === 32 && buffer.byteAt(from) === 32; i++) {
      to = bufferPlus(to, 1)
    }
    if (to !== from) {
      putAndFollow(buffer, selection, from, to, "")
      isChanged = true
    }
  }
  buffer.commit(selection)
  return isChanged
}

const isCommentAt = (buffer: TextBuffer, at: i32): boolean =>
  buffer.byteAt(at) === 47 && buffer.byteAt(bufferPlus(at, 1)) === 47

/**
 * Makes the lines comments, with `//` and a space where the least indented of them
 * starts. Where all of them are comments already, it takes the `//` and one space away.
 * A line that is blank is left alone.
 *
 * @param buffer The text.
 * @param selection What says which lines.
 * @returns Whether the text changed, or why it could not.
 */
export const toggleComment = (buffer: TextBuffer, selection: Selection): Result<boolean, BufferError> => {
  const first = firstLine(buffer, selection)
  const last = lastLine(buffer, selection)
  let count: i32 = 0
  let comments: i32 = 0
  let margin: i32 = buffer.length()
  for (let line = first; line <= last && line < MAX_LINES; line++) {
    const at = indentEnd(buffer, line)
    if (at < buffer.lineEnd(line)) {
      const indent = bufferMinus(at, buffer.lineStart(line))
      margin = indent < margin ? indent : margin
      count = bufferPlus(count, 1)
      comments = isCommentAt(buffer, at) ? bufferPlus(comments, 1) : comments
    }
  }
  const isRemoving = comments === count
  const room = buffer.room(isRemoving ? 0 : timesLines(3, count), 0)
  if (room.isErr()) {
    return Err(room.error)
  }
  buffer.begin(selection, EditKind.Command, 0)
  for (let line = first; line <= last && line < MAX_LINES; line++) {
    const at = indentEnd(buffer, line)
    if (at < buffer.lineEnd(line)) {
      if (isRemoving) {
        const end = bufferPlus(at, 2)
        putAndFollow(buffer, selection, at, buffer.byteAt(end) === 32 ? bufferPlus(end, 1) : end, "")
      } else {
        const from = bufferPlus(buffer.lineStart(line), margin)
        putAndFollow(buffer, selection, from, from, "// ")
      }
    }
  }
  buffer.commit(selection)
  return Ok(count > 0)
}

// Where an end of the selection is once its lines are `bytes` further on. One at the start
// of the line below them goes to the start of the line that is below them now.
const followLines = (buffer: TextBuffer, at: i32, linesEnd: i32, bytes: i32, below: i32): i32 =>
  at > linesEnd ? buffer.lineStart(below) : bufferPlus(at, bytes)

/**
 * Moves the lines past the one below them, or above. It copies that line across before it
 * takes the old one away, so the text needs room for one copy of it.
 *
 * @param buffer The text.
 * @param selection What says which lines. It moves with them.
 * @param isDown `true` for down.
 * @returns Whether the text changed, or why it could not.
 */
export const moveLines = (
  buffer: TextBuffer,
  selection: Selection,
  isDown: boolean
): Result<boolean, BufferError> => {
  const first = firstLine(buffer, selection)
  const last = lastLine(buffer, selection)
  if (isDown ? bufferPlus(last, 1) >= buffer.lineCount() : first <= 0) {
    return Ok(false)
  }
  const start = buffer.lineStart(first)
  const end = buffer.lineEnd(last)
  const other = isDown ? bufferPlus(last, 1) : bufferMinus(first, 1)
  const otherStart = buffer.lineStart(other)
  const otherEnd = buffer.lineEnd(other)
  // The other line, and the line break between it and these.
  const size = isDown ? bufferMinus(otherEnd, end) : bufferMinus(start, otherStart)
  const room = buffer.room(size, 1)
  if (room.isErr()) {
    return Err(room.error)
  }
  const { anchor, head } = selection
  buffer.begin(selection, EditKind.Command, 0)
  if (isDown) {
    const at = putCopy(buffer, start, otherStart, otherEnd)
    const moved = bufferMinus(at, start)
    putCopy(buffer, at, bufferPlus(end, moved), bufferPlus(otherStart, moved))
    putText(buffer, bufferPlus(end, size), bufferPlus(otherEnd, size), "")
    const below = bufferPlus(last, 2)
    selection.select(
      followLines(buffer, anchor, end, size, below),
      followLines(buffer, head, end, size, below)
    )
  } else {
    putCopy(buffer, putCopy(buffer, end, otherEnd, start), otherStart, otherEnd)
    putText(buffer, otherStart, start, "")
    selection.select(
      anchor > end ? buffer.lineStart(last) : bufferMinus(anchor, size),
      head > end ? buffer.lineStart(last) : bufferMinus(head, size)
    )
  }
  buffer.commit(selection)
  return Ok(true)
}

/**
 * Puts a copy of the lines below them.
 *
 * @param buffer The text.
 * @param selection What says which lines. It goes to the copy.
 * @returns `true`, or why the text could not be changed.
 */
export const duplicateLines = (buffer: TextBuffer, selection: Selection): Result<boolean, BufferError> => {
  const first = firstLine(buffer, selection)
  const last = lastLine(buffer, selection)
  const start = buffer.lineStart(first)
  const end = buffer.lineEnd(last)
  const lineBreak = breakOf(buffer, last)
  const size = bufferPlus(bufferMinus(end, start), toI32(lineBreak.length))
  const lines = bufferPlus(bufferMinus(last, first), 1)
  const room = buffer.room(size, lines)
  if (room.isErr()) {
    return Err(room.error)
  }
  const { anchor, head } = selection
  buffer.begin(selection, EditKind.Command, 0)
  putCopy(buffer, putText(buffer, end, end, lineBreak), start, end)
  const below = bufferPlus(bufferPlus(last, lines), 1)
  selection.select(followLines(buffer, anchor, end, size, below), followLines(buffer, head, end, size, below))
  buffer.commit(selection)
  return Ok(true)
}

/**
 * Deletes the lines. The cursor keeps its column in the line that takes their place.
 *
 * @param buffer The text.
 * @param selection What says which lines. Nothing is selected after it.
 * @returns Whether the text changed.
 */
export const deleteLines = (buffer: TextBuffer, selection: Selection): boolean => {
  const first = firstLine(buffer, selection)
  const last = lastLine(buffer, selection)
  const column = columnOf(buffer, selection.head)
  // The last line has no line break of its own, and takes the one before it.
  const isToEnd = bufferPlus(last, 1) >= buffer.lineCount()
  const from = isToEnd && first > 0 ? buffer.lineEnd(bufferMinus(first, 1)) : buffer.lineStart(first)
  const to = buffer.lineStart(bufferPlus(last, 1))
  if (from === to) {
    return false
  }
  buffer.begin(selection, EditKind.Command, 0)
  putText(buffer, from, to, "")
  const bottom = bufferMinus(buffer.lineCount(), 1)
  selection.place(offsetAt(buffer, first < bottom ? first : bottom, column))
  buffer.commit(selection)
  return true
}
