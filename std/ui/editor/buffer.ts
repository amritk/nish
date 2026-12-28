/**
 * `nish/ui/editor/buffer`: a program's text, held so that an edit anywhere in it is
 * cheap, with its lines and its undo.
 *
 *     import { makeBuffer, Selection } from "nish/ui/editor/buffer"
 *
 *     export const main = (): i32 => {
 *       const made = makeBuffer("let a = 1\n")
 *       if (made.isErr()) {
 *         return 1
 *       }
 *       const buffer = made.value
 *       const cursor = new Selection()
 *       const changed = buffer.replace(4, 5, "b")
 *       if (changed.isErr()) {
 *         return 1
 *       }
 *       console.log(buffer.text())
 *       return buffer.undo(cursor) ? 0 : 1
 *     }
 *
 * **Offsets are bytes.** The text is UTF-8, and every place in it is a byte offset
 * from its start. `replace` refuses an offset inside a character. `nish/ui/editor/moves`
 * moves one by what a reader sees as a character.
 *
 * **An edit costs what it moves.** The bytes sit on both sides of a gap that follows
 * the edits, and so do the starts of the lines. An edit moves the bytes and the line
 * starts between it and the edit before, so typing in one place moves next to nothing
 * in a text of any length.
 *
 * **It is one size.** `makeBuffer` takes the room for the largest text and the whole
 * history, about 2.5 MiB. After that an edit, an undo and a read into an array of the
 * caller's allocate nothing: `ui_editor_text` and `ui_editor_text_undo` compare
 * `Arena.mark()` before and after them. `text` and `slice` make a string.
 *
 * **What it refuses it leaves alone.** Text that is not UTF-8, or that would pass
 * `MAX_BYTES` or `MAX_LINES`, comes back as a `BufferError` and nothing has changed.
 *
 * A line ends at a line feed, and the carriage return before one belongs to that line
 * break. A carriage return by itself is a character of its line.
 */
import { tryCopyBytes } from "../../bytes"

/** The most bytes a text can have: 1 MiB. */
export const MAX_BYTES: i32 = 1048576

/** The most lines a text can have. The empty text is one line. */
export const MAX_LINES: i32 = 50000

/**
 * How many bytes of removed and added text the undo keeps: 256 KiB. It also keeps no more
 * than the last 16,384 steps, and 65,536 edits.
 */
export const UNDO_BYTES: i32 = 262144

/** The longest pause within one run of typing, in milliseconds. */
export const RUN_PAUSE_MS: f64 = 500

// The rings' sizes are powers of two, so that a mask wraps a place in one.
const BYTES_MASK: i32 = 262143
// More than `MAX_LINES`, so that a command that changes every line runs out of bytes
// before it runs out of these.
const RECORDS: i32 = 65536
const RECORDS_MASK: i32 = 65535
const STEPS: i32 = 16384
const STEPS_MASK: i32 = 16383

const LINE_FEED: i32 = 10
const CARRIAGE_RETURN: i32 = 13

/** Why a text or an edit was refused. */
export enum BufferError {
  /** The offsets are out of order, outside the text or inside a character. */
  Range = 0,
  /** The new text is not UTF-8. */
  Utf8 = 1,
  /** The text would have more than `MAX_BYTES` bytes. */
  Bytes = 2,
  /** The text would have more than `MAX_LINES` lines. */
  Lines = 3,
}

/** What an edit is, which decides whether it joins the undo step before it. */
export enum EditKind {
  /** Always a step of its own. */
  Command = 0,
  /** Typing: joins a run of it. */
  Typing = 1,
  /** Erasing a character: joins a run of it. */
  Erasing = 2,
}

/**
 * The cursor, and what is selected. The two ends are byte offsets, and the selection
 * is empty where they are the same.
 */
export class Selection {
  /** The end that stays when the selection is extended. */
  anchor: i32 = 0
  /** The end that moves, which is where the cursor is. */
  head: i32 = 0
  /**
   * The column that moves up and down aim for, in visible characters, or -1 for the
   * one that the cursor is in. A short line on the way does not change it.
   */
  goal: i32 = -1

  /**
   * Puts the cursor in a place, with nothing selected.
   *
   * @param at The byte offset.
   */
  place(at: i32): void {
    this.select(at, at)
  }

  /**
   * Selects from one place to another.
   *
   * @param anchor The end that stays.
   * @param head The end that moves, where the cursor is.
   */
  select(anchor: i32, head: i32): void {
    this.anchor = anchor
    this.head = head
    this.goal = -1
  }

  /**
   * Where the selection starts in the text.
   *
   * @returns The smaller of its two ends.
   */
  start(): i32 {
    return this.anchor < this.head ? this.anchor : this.head
  }

  /**
   * Where the selection ends in the text.
   *
   * @returns The larger of its two ends.
   */
  end(): i32 {
    return this.anchor < this.head ? this.head : this.anchor
  }

  /**
   * Whether nothing is selected.
   *
   * @returns `true` where the two ends are one place.
   */
  isEmpty(): boolean {
    return this.anchor === this.head
  }
}

// An element of a column, or 0 for a place that it does not have.
const elementAt = (column: i32[], at: i32): i32 =>
  at >= 0 && at < toI32(column.length) ? column[at] : toI32(0)

const putElement = (column: i32[], at: i32, value: i32): void => {
  if (at >= 0 && at < toI32(column.length)) {
    column[at] = value
  }
}

/** @internal Two counts together, neither of them over `MAX_BYTES`. */
export const bufferPlus = (a: i32, b: i32): i32 =>
  a >= 0 && a <= MAX_BYTES && b >= 0 && b <= MAX_BYTES ? a + b : 0

/** @internal One count without another, or 0 where the other is larger. */
export const bufferMinus = (a: i32, b: i32): i32 => (b >= 0 && a >= b ? a - b : 0)

/** @internal A number held between two others. */
export const bufferClamp = (value: i32, low: i32, high: i32): i32 => {
  if (value <= low) {
    return low
  }
  return value < high ? value : high
}

// How many line feeds a text has, or -1 where it is not UTF-8. A form longer than it
// has to be, half of a surrogate pair and a number past U+10FFFF are not.
const lineFeedsOf = (text: string): i32 => {
  let feeds: i32 = 0
  // How many bytes of the character are to come, and the range that the next is in.
  let more: i32 = 0
  let low: i32 = 0x80
  let high: i32 = 0xbf
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    const b = toI32(text.charCodeAt(i))
    if (more > 0) {
      if (b < low || b > high) {
        return -1
      }
      more -= 1
      low = 0x80
      high = 0xbf
    } else if (b === LINE_FEED) {
      feeds += 1
    } else if (b >= 0x80) {
      if (b < 0xc2 || b > 0xf4) {
        return -1
      }
      more = 1
      if (b >= 0xe0) {
        more = b < 0xf0 ? 2 : 3
      }
      if (b === 0xe0) {
        low = 0xa0
      } else if (b === 0xf0) {
        low = 0x90
      }
      if (b === 0xed) {
        high = 0x9f
      } else if (b === 0xf4) {
        high = 0x8f
      }
    }
  }
  return more > 0 ? toI32(-1) : feeds
}

/** A text that is edited, with its lines and its undo. `makeBuffer` makes one. */
export class TextBuffer {
  // The text is what is before the gap and what is after it.
  private readonly bytes: u8[] = new Array<u8>(1048576)
  private gapStart: i32 = 0
  private gapEnd: i32 = 1048576
  // Where each line starts, with a gap at the same place in the text. Before it a start
  // is counted from the start of the text, and after it from the end, so that an edit at
  // the gap leaves every one of them right.
  private readonly starts: i32[] = new Array<i32>(50000)
  private linesBefore: i32 = 1
  private linesAfter: i32 = 50000

  // The bytes that the edits removed and added, the oldest first: for each record what it
  // removed, then what it added. What can be redone is still there after the used part.
  private readonly ring: u8[] = new Array<u8>(262144)
  private ringStart: i32 = 0
  private ringUsed: i32 = 0
  // One place that an edit changed: where, and how many bytes it removed and added.
  private readonly places: i32[] = new Array<i32>(65536)
  private readonly removed: i32[] = new Array<i32>(65536)
  private readonly added: i32[] = new Array<i32>(65536)
  private recordsStart: i32 = 0
  private recordsUsed: i32 = 0
  // The undo steps: how many records each has, and the selection before and after it.
  private readonly counts: i32[] = new Array<i32>(16384)
  private readonly anchorsBefore: i32[] = new Array<i32>(16384)
  private readonly headsBefore: i32[] = new Array<i32>(16384)
  private readonly anchorsAfter: i32[] = new Array<i32>(16384)
  private readonly headsAfter: i32[] = new Array<i32>(16384)
  private stepsStart: i32 = 0
  private stepsUsed: i32 = 0
  private stepsAhead: i32 = 0

  // Whether `begin` was called and `commit` was not, and whether a record was made since.
  private isOpen: boolean = false
  private isStarted: boolean = false
  // Whether the open step was too large to keep, and is not recorded.
  private isLost: boolean = false
  // Whether nothing can join the open step: it added or removed a line break, or `endRun`
  // was called in it.
  private isBroken: boolean = false
  // When the open step began, its kind, and the selection then.
  private openTime: f64 = 0
  private kind: EditKind = EditKind.Command
  private openAnchor: i32 = 0
  private openHead: i32 = 0
  // Whether the last step is a run that the next edit can join, and where and when it stopped.
  private isRunning: boolean = false
  private runAnchor: i32 = 0
  private runHead: i32 = 0
  private runTime: f64 = 0
  // The selection of a `replace` that is a step of its own.
  private readonly spot: Selection = new Selection()

  /**
   * How many bytes the text has.
   *
   * @returns The count, at most `MAX_BYTES`.
   */
  length(): i32 {
    return bufferMinus(MAX_BYTES, this.gapSize())
  }

  /**
   * How many lines the text has: one more than its line feeds.
   *
   * @returns The count, from 1 to `MAX_LINES`.
   */
  lineCount(): i32 {
    return bufferPlus(this.linesBefore, bufferMinus(MAX_LINES, this.linesAfter))
  }

  /**
   * One byte of the text.
   *
   * @param offset Where it is.
   * @returns The byte, or -1 outside the text.
   */
  byteAt(offset: i32): i32 {
    if (offset < 0 || offset >= this.length()) {
      return -1
    }
    const { bytes, gapStart } = this
    const at = offset < gapStart ? offset : bufferPlus(offset, this.gapSize())
    return at >= 0 && at < toI32(bytes.length) ? toI32(bytes[at]) : -1
  }

  /**
   * The nearest place at or before an offset where a character starts.
   *
   * @param offset Any number. One outside the text counts as the nearer end of it.
   * @returns The byte offset.
   */
  boundary(offset: i32): i32 {
    const length = this.length()
    let at: i32 = bufferClamp(offset, 0, length)
    while (at > 0 && (this.byteAt(at) & 0xc0) === 0x80 && at < length) {
      at -= 1
    }
    return at
  }

  /**
   * Which line a place is in. The place after the last byte is in the last line.
   *
   * @param offset The byte offset. One outside the text counts as the nearer end of it.
   * @returns The line, where the first is 0.
   */
  lineOf(offset: i32): i32 {
    let low: i32 = 0
    let high: i32 = this.lineCount()
    // The line is at least `low` and less than `high`.
    while (bufferMinus(high, low) > 1) {
      const middle = bufferPlus(low, high) >> 1
      if (this.lineStart(middle) <= offset) {
        low = middle
      } else {
        high = middle
      }
    }
    return low
  }

  /**
   * Where a line starts.
   *
   * @param line The line, where the first is 0.
   * @returns The byte offset, or the nearer end of the text for a line it does not have.
   */
  lineStart(line: i32): i32 {
    const { starts, linesBefore, linesAfter } = this
    if (line <= 0) {
      return 0
    }
    if (line < linesBefore) {
      return line < toI32(starts.length) ? starts[line] : 0
    }
    if (line >= this.lineCount() || linesBefore < 0 || linesAfter > MAX_LINES || linesAfter < 0) {
      return this.length()
    }
    const at = bufferPlus(bufferMinus(line, linesBefore), linesAfter)
    return at >= 0 && at < toI32(starts.length) ? this.fromEnd(starts[at]) : 0
  }

  /**
   * Where a line ends, before its line break.
   *
   * @param line The line, where the first is 0.
   * @returns The byte offset, or the nearer end of the text for a line it does not have.
   */
  lineEnd(line: i32): i32 {
    if (line < 0) {
      return 0
    }
    if (line >= bufferMinus(this.lineCount(), 1)) {
      return this.length()
    }
    const next = this.lineStart(line + 1)
    if (next < 1) {
      return 0
    }
    return next >= 2 && this.byteAt(next - 2) === CARRIAGE_RETURN ? next - 2 : next - 1
  }

  /**
   * Copies a line, without its line break, into an array of the caller's. The array
   * keeps its length. A line that is longer is cut where its last whole character
   * ends; `lineEnd` less `lineStart` tells how long it is.
   *
   * @param line The line, where the first is 0. One the text does not have is empty.
   * @param out Written from its start.
   * @returns How many bytes were written.
   */
  lineInto(line: i32, out: u8[]): i32 {
    const from = this.lineStart(line)
    const end = this.lineEnd(line)
    const room = toI32(out.length)
    const to = room < bufferMinus(end, from) ? this.boundary(bufferPlus(from, room)) : end
    const { bytes, gapStart } = this
    // What is before the gap, then what is after it.
    const middle = bufferClamp(gapStart, from, to)
    const head = bufferMinus(middle, from)
    tryCopyBytes(out, 0, bytes, from, head)
    tryCopyBytes(out, head, bytes, bufferPlus(middle, this.gapSize()), bufferMinus(to, middle))
    return bufferMinus(to, from)
  }

  /**
   * The whole text.
   *
   * @returns A new string.
   */
  text(): string {
    return this.slice(0, this.length())
  }

  /**
   * A part of the text.
   *
   * @param from The byte offset where it starts.
   * @param to The byte offset after its end.
   * @returns A new string. An offset outside the text or inside a character counts as
   *   the nearest place before it where a character starts.
   */
  slice(from: i32, to: i32): string {
    const { gapStart } = this
    const first = this.boundary(from)
    const last = this.boundary(to)
    const middle = bufferClamp(gapStart, first, last)
    const gap = this.gapSize()
    return this.held(first, middle) + this.held(bufferPlus(middle, gap), bufferPlus(last, gap))
  }

  /**
   * Puts another text in place of the whole one, and forgets the history.
   *
   * @param text The text.
   * @returns How many lines it has, or why it was refused.
   */
  load(text: string): Result<i32, BufferError> {
    const refused = this.refusal(0, this.length(), text)
    if (refused.isErr()) {
      return Err(refused.error)
    }
    this.cut(0, this.length())
    this.write(text)
    this.forget()
    this.isOpen = false
    return Ok(this.lineCount())
  }

  /**
   * Puts a text in place of a part of this one. Between `begin` and `commit` it is one
   * of the places that their step changes. Otherwise it is an undo step of its own,
   * whose undo selects the part again.
   *
   * @param from The byte offset where the part starts.
   * @param to The byte offset after its end, which is `from` to only insert.
   * @param text What goes there, which can be empty.
   * @returns The byte offset after the new text, or why it was refused.
   */
  replace(from: i32, to: i32, text: string): Result<i32, BufferError> {
    const refused = this.refusal(from, to, text)
    if (refused.isErr()) {
      return Err(refused.error)
    }
    const isAlone = !this.isOpen
    if (isAlone) {
      this.spot.select(from, to)
      this.begin(this.spot, EditKind.Command, 0)
    }
    const count = toI32(text.length)
    const isKept = this.note(from, to, count)
    this.cut(from, to)
    this.write(text)
    return Ok(this.finish(from, isKept, isAlone))
  }

  /**
   * Copies a part of the text to another place in it, without a string in between. It
   * is an undo step as `replace` is.
   *
   * @param at The byte offset that the copy goes to, which cannot be within the part.
   * @param from The byte offset where the part starts.
   * @param to The byte offset after its end.
   * @returns The byte offset after the copy, or why it was refused.
   */
  copy(at: i32, from: i32, to: i32): Result<i32, BufferError> {
    if (!this.isRange(from, to) || !this.isRange(at, at) || (at > from && at < to)) {
      return Err(BufferError.Range)
    }
    const count = bufferMinus(to, from)
    if (count > this.gapSize()) {
      return Err(BufferError.Bytes)
    }
    if (bufferMinus(this.lineOf(to), this.lineOf(from)) > bufferMinus(MAX_LINES, this.lineCount())) {
      return Err(BufferError.Lines)
    }
    const isAlone = !this.isOpen
    if (isAlone) {
      this.spot.place(at)
      this.begin(this.spot, EditKind.Command, 0)
    }
    const isKept = this.note(at, at, count)
    this.cut(at, at)
    // Where the part is after the copy, each byte that is written moves it one further.
    const step: i32 = at <= from ? 2 : 1
    let source: i32 = from
    for (let i: i32 = 0; i < count; i++) {
      this.put(this.byteAt(source))
      if (source <= MAX_BYTES) {
        source += step
      }
    }
    return Ok(this.finish(at, isKept, isAlone))
  }

  /**
   * Whether the text has room for this much more.
   *
   * @param bytes How many bytes would be added.
   * @param lines How many line feeds would be.
   * @returns `Ok` with the bytes that would be left, or which limit it would pass.
   */
  room(bytes: i32, lines: i32): Result<i32, BufferError> {
    const left = this.gapSize()
    if (bytes < 0 || bytes > left) {
      return Err(BufferError.Bytes)
    }
    if (lines > bufferMinus(MAX_LINES, this.lineCount())) {
      return Err(BufferError.Lines)
    }
    return Ok(left - bytes)
  }

  /**
   * Starts an undo step. Every `replace` and `copy` until `commit` is part of it. A step
   * of typing or erasing joins the one before where that is a run of the same kind which
   * nothing ended: a pause of more than `RUN_PAUSE_MS`, a line break, a cursor that is
   * elsewhere, `endRun`, an undo or an edit of another kind. A step that is still open
   * ends first, with this selection as the one after it, and nothing joins it.
   *
   * @param selection The selection before the edit, which an undo gives back.
   * @param kind What the edit is.
   * @param now The time in milliseconds, from any clock that goes forward. A `Command`
   *   does not use it.
   */
  begin(selection: Selection, kind: EditKind, now: f64): void {
    if (this.isOpen) {
      this.commit(selection)
      this.endRun()
    }
    const pause = now - this.runTime
    const isJoined =
      this.isRunning &&
      kind === this.kind &&
      pause >= 0 &&
      pause <= RUN_PAUSE_MS &&
      selection.anchor === this.runAnchor &&
      selection.head === this.runHead
    this.isOpen = true
    this.isStarted = isJoined
    this.isRunning = isJoined
    this.isLost = false
    this.isBroken = false
    this.kind = kind
    this.openAnchor = selection.anchor
    this.openHead = selection.head
    this.openTime = now
  }

  /**
   * Ends the undo step that `begin` started. One that changed nothing is no step.
   *
   * @param selection The selection after the edit, which a redo gives back.
   */
  commit(selection: Selection): void {
    if (this.isOpen && this.isStarted) {
      if (this.isLost) {
        this.forget()
      } else {
        const last = this.stepAt(bufferMinus(this.stepsUsed, 1))
        putElement(this.anchorsAfter, last, selection.anchor)
        putElement(this.headsAfter, last, selection.head)
        this.isRunning = this.kind !== EditKind.Command && !this.isBroken
        this.runAnchor = selection.anchor
        this.runHead = selection.head
        this.runTime = this.openTime
      }
    }
    this.isOpen = false
  }

  /**
   * Ends a run of typing or erasing, so that the next edit is a new undo step. Between
   * `begin` and `commit` the open step is the last of its run.
   */
  endRun(): void {
    this.isRunning = false
    this.isBroken = true
  }

  /**
   * Whether there is a step to undo.
   *
   * @returns `true` where `undo` would change something.
   */
  canUndo(): boolean {
    return this.stepsUsed > 0
  }

  /**
   * Whether there is a step to redo.
   *
   * @returns `true` where `redo` would change something.
   */
  canRedo(): boolean {
    return this.stepsAhead > 0
  }

  /**
   * Takes the last step back. The oldest steps are gone once the history is full, and
   * a step that is larger than all of it empties it.
   *
   * @param selection Set to what it was before the step.
   * @returns `false` where there is nothing to undo.
   */
  undo(selection: Selection): boolean {
    const { stepsUsed, stepsAhead } = this
    if (stepsUsed <= 0 || stepsAhead < 0 || stepsAhead > STEPS || this.isOpen) {
      return false
    }
    const step = this.stepAt(stepsUsed - 1)
    const records = elementAt(this.counts, step)
    for (let i: i32 = 0; i < records; i++) {
      this.recordsUsed = bufferMinus(this.recordsUsed, 1)
      const record = this.recordAt(this.recordsUsed)
      const at = elementAt(this.places, record)
      const gone = elementAt(this.removed, record)
      const come = elementAt(this.added, record)
      this.ringUsed = bufferMinus(bufferMinus(this.ringUsed, come), gone)
      this.cut(at, bufferPlus(at, come))
      this.restore(this.ringUsed, gone)
    }
    this.stepsUsed = stepsUsed - 1
    this.stepsAhead = stepsAhead + 1
    this.isRunning = false
    selection.select(elementAt(this.anchorsBefore, step), elementAt(this.headsBefore, step))
    return true
  }

  /**
   * Makes the last step that was undone again.
   *
   * @param selection Set to what it was after the step.
   * @returns `false` where there is nothing to redo.
   */
  redo(selection: Selection): boolean {
    const { stepsUsed, stepsAhead } = this
    if (stepsAhead <= 0 || stepsUsed < 0 || stepsUsed > STEPS || this.isOpen) {
      return false
    }
    const step = this.stepAt(stepsUsed)
    const records = elementAt(this.counts, step)
    for (let i: i32 = 0; i < records; i++) {
      const record = this.recordAt(this.recordsUsed)
      const at = elementAt(this.places, record)
      const gone = elementAt(this.removed, record)
      const come = elementAt(this.added, record)
      this.recordsUsed = bufferPlus(this.recordsUsed, 1)
      this.cut(at, bufferPlus(at, gone))
      this.restore(bufferPlus(this.ringUsed, gone), come)
      this.ringUsed = bufferPlus(bufferPlus(this.ringUsed, gone), come)
    }
    this.stepsUsed = stepsUsed + 1
    this.stepsAhead = stepsAhead - 1
    this.isRunning = false
    selection.select(elementAt(this.anchorsAfter, step), elementAt(this.headsAfter, step))
    return true
  }

  // Bytes of the array itself, which are all on one side of the gap.
  private held(start: i32, end: i32): string {
    const { bytes } = this
    return start >= 0 && start <= end && end <= toI32(bytes.length) ? String.fromBytes(bytes, start, end) : ""
  }

  private gapSize(): i32 {
    const { gapStart, gapEnd } = this
    return gapStart >= 0 && gapStart <= gapEnd && gapEnd <= MAX_BYTES ? gapEnd - gapStart : 0
  }

  // A place counted from the end of the text as one counted from its start, or the
  // other way round.
  private fromEnd(distance: i32): i32 {
    const length = this.length()
    return distance >= 0 && distance <= length ? length - distance : 0
  }

  private isRange(from: i32, to: i32): boolean {
    return (
      from >= 0 &&
      from <= to &&
      to <= this.length() &&
      this.boundary(from) === from &&
      this.boundary(to) === to
    )
  }

  // `Ok` with the line feeds of the new text, or why it cannot go there.
  private refusal(from: i32, to: i32, text: string): Result<i32, BufferError> {
    if (!this.isRange(from, to)) {
      return Err(BufferError.Range)
    }
    const gone = bufferMinus(to, from)
    if (toI32(text.length) > bufferPlus(this.gapSize(), gone)) {
      return Err(BufferError.Bytes)
    }
    const feeds = lineFeedsOf(text)
    if (feeds < 0) {
      return Err(BufferError.Utf8)
    }
    // The lines that go away are looked up only where the new ones need their room.
    if (feeds <= bufferMinus(MAX_LINES, this.lineCount())) {
      return Ok(feeds)
    }
    const kept = bufferMinus(this.lineCount(), bufferMinus(this.lineOf(to), this.lineOf(from)))
    if (feeds > bufferMinus(MAX_LINES, kept)) {
      return Err(BufferError.Lines)
    }
    return Ok(feeds)
  }

  // Moves both gaps to `from` and widens them over the bytes up to `to`.
  private cut(from: i32, to: i32): void {
    const { bytes, starts, gapStart, gapEnd } = this
    const length = this.length()
    if (from < 0 || from > to || to > length || gapStart < 0 || gapEnd > MAX_BYTES || gapStart > gapEnd) {
      return
    }
    let before: i32 = this.linesBefore
    let after: i32 = this.linesAfter
    while (before > 1 && before <= toI32(starts.length) && after > 0 && after <= toI32(starts.length)) {
      const start = starts[before - 1]
      if (start <= from) {
        break
      }
      before -= 1
      after -= 1
      putElement(starts, after, this.fromEnd(start))
    }
    while (before >= 0 && before < toI32(starts.length) && after >= 0 && after < toI32(starts.length)) {
      const start = this.fromEnd(starts[after])
      if (start > to) {
        break
      }
      // One in the part that goes away is dropped.
      after += 1
      if (start <= from) {
        starts[before] = start
        before += 1
      } else {
        this.isBroken = true
      }
    }
    this.linesBefore = before
    this.linesAfter = after
    if (from < gapStart) {
      const count = bufferMinus(gapStart, from)
      tryCopyBytes(bytes, bufferMinus(gapEnd, count), bytes, from, count)
    } else {
      tryCopyBytes(bytes, gapStart, bytes, gapEnd, bufferMinus(from, gapStart))
    }
    this.gapStart = from
    this.gapEnd = bufferPlus(to, bufferMinus(MAX_BYTES, length))
  }

  // Adds one byte at the gap.
  private put(b: i32): void {
    const { bytes, starts, gapStart, linesBefore } = this
    if (gapStart < 0 || gapStart >= this.gapEnd || gapStart >= toI32(bytes.length)) {
      return
    }
    bytes[gapStart] = toU8(b & 255)
    this.gapStart = gapStart + 1
    if (b === LINE_FEED && linesBefore >= 0 && linesBefore < toI32(starts.length)) {
      starts[linesBefore] = gapStart + 1
      this.linesBefore = linesBefore + 1
      this.isBroken = true
    }
  }

  private write(text: string): void {
    for (let i: i32 = 0; i < toI32(text.length); i++) {
      this.put(toI32(text.charCodeAt(i)))
    }
  }

  // Adds bytes of the ring at the gap, from a place counted from the ring's start.
  private restore(from: i32, count: i32): void {
    const { ring } = this
    const first = (this.ringStart & BYTES_MASK) + (from & BYTES_MASK)
    for (let i: i32 = 0; i < count; i++) {
      const at = (first + (i & BYTES_MASK)) & BYTES_MASK
      this.put(at < toI32(ring.length) ? toI32(ring[at]) : 0)
    }
  }

  // Adds bytes of the text to the end of the ring. `note` made the room.
  private keep(from: i32, to: i32): void {
    const { ring } = this
    const first = (this.ringStart & BYTES_MASK) + (this.ringUsed & BYTES_MASK)
    const count = bufferMinus(to, from)
    let source: i32 = from
    for (let i: i32 = 0; i < count; i++) {
      const at = (first + (i & BYTES_MASK)) & BYTES_MASK
      if (at < toI32(ring.length)) {
        ring[at] = toU8(this.byteAt(source) & 255)
      }
      if (source < MAX_BYTES) {
        source += 1
      }
    }
    this.ringUsed = bufferPlus(this.ringUsed, count)
  }

  // Records that the open step puts `count` bytes in place of a part, and keeps the
  // part. Answers whether the bytes that go there are to be kept too.
  private note(from: i32, to: i32, count: i32): boolean {
    const gone = bufferMinus(to, from)
    if (gone === 0 && count === 0) {
      return false
    }
    if (!this.isStarted) {
      this.isStarted = true
      if (this.stepsUsed >= STEPS) {
        this.dropOldest()
      }
      const step = this.stepAt(this.stepsUsed)
      putElement(this.counts, step, 0)
      putElement(this.anchorsBefore, step, this.openAnchor)
      putElement(this.headsBefore, step, this.openHead)
      this.stepsUsed = bufferPlus(this.stepsUsed, 1)
    }
    this.stepsAhead = 0
    // Checked before the two are added, as their sum can be over what `bufferPlus` holds.
    if (gone > UNDO_BYTES || count > bufferMinus(UNDO_BYTES, gone)) {
      this.isLost = true
    }
    const size = bufferPlus(gone, count)
    while (!this.isLost && (bufferPlus(this.ringUsed, size) > UNDO_BYTES || this.recordsUsed >= RECORDS)) {
      if (this.stepsUsed > 1) {
        this.dropOldest()
      } else {
        this.isLost = true
      }
    }
    if (this.isLost) {
      return false
    }
    const next = this.recordAt(this.recordsUsed)
    const last = this.recordAt(bufferMinus(this.recordsUsed, 1))
    const step = this.stepAt(bufferMinus(this.stepsUsed, 1))
    const records = elementAt(this.counts, step)
    // Typing on from where the last record ended makes that one longer.
    if (
      gone === 0 &&
      records > 0 &&
      bufferPlus(elementAt(this.places, last), elementAt(this.added, last)) === from
    ) {
      putElement(this.added, last, bufferPlus(elementAt(this.added, last), count))
      return true
    }
    putElement(this.places, next, from)
    putElement(this.removed, next, gone)
    putElement(this.added, next, count)
    putElement(this.counts, step, bufferPlus(records, 1))
    this.recordsUsed = bufferPlus(this.recordsUsed, 1)
    this.keep(from, to)
    return true
  }

  // Keeps what was written from a place to the gap, ends a step that is this edit alone,
  // and answers where the new text ends.
  private finish(from: i32, isKept: boolean, isAlone: boolean): i32 {
    const end = this.gapStart
    if (isKept) {
      this.keep(from, end)
    }
    if (isAlone) {
      this.spot.place(end)
      this.commit(this.spot)
    }
    return end
  }

  // Where in the ring of steps a step is, counted from the oldest.
  private stepAt(step: i32): i32 {
    return ((this.stepsStart & STEPS_MASK) + (step & STEPS_MASK)) & STEPS_MASK
  }

  // Where in the ring of records a record is, counted from the oldest.
  private recordAt(record: i32): i32 {
    return ((this.recordsStart & RECORDS_MASK) + (record & RECORDS_MASK)) & RECORDS_MASK
  }

  private dropOldest(): void {
    const records = elementAt(this.counts, this.stepAt(0))
    let size: i32 = 0
    for (let i: i32 = 0; i < records; i++) {
      const record = this.recordAt(i)
      size = bufferPlus(bufferPlus(size, elementAt(this.removed, record)), elementAt(this.added, record))
    }
    this.recordsStart = this.recordAt(records)
    this.recordsUsed = bufferMinus(this.recordsUsed, records)
    this.ringStart = ((this.ringStart & BYTES_MASK) + (size & BYTES_MASK)) & BYTES_MASK
    this.ringUsed = bufferMinus(this.ringUsed, size)
    this.stepsStart = this.stepAt(1)
    this.stepsUsed = bufferMinus(this.stepsUsed, 1)
  }

  private forget(): void {
    this.ringUsed = 0
    this.recordsUsed = 0
    this.stepsUsed = 0
    this.stepsAhead = 0
    this.isRunning = false
  }
}

/**
 * Makes a buffer that holds a text.
 *
 * @param text The text, which can be empty.
 * @returns The buffer, or why the text was refused.
 */
export const makeBuffer = (text: string): Result<TextBuffer, BufferError> => {
  const buffer = new TextBuffer()
  const loaded = buffer.load(text)
  if (loaded.isErr()) {
    return Err(loaded.error)
  }
  return Ok(buffer)
}
