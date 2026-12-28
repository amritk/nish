// The editor's text (std/ui/editor/) under an instruction count, and one edit
// of it under a clock. The text is 50,000 lines, the most a buffer takes. With
// no argument a round goes to the first line, the middle one and the last one
// in turn, so it carries the gaps across the text, and at each types three
// characters, moves one back, erases one, toggles the line's comment and undoes
// it all. It prints a sum over the offsets it stood at.
//
// With `start`, `middle` or `end` it times the edits of one place alone, a
// character typed and the same one erased, and prints the nanoseconds one took:
// the cost that is to stay the same wherever the cursor is.
import { monotonicNanos } from "nish:process"
import { eraseBack, toggleComment, typeText } from "nish/ui/editor/commands"
import { makeBuffer, MAX_LINES, Selection, TextBuffer } from "nish/ui/editor/buffer"
import { Move, moveSelection } from "nish/ui/editor/moves"

/** What each line of the text says. */
const LINE: string = "  let x = 1\n"

/** Pairs of edits one timed run makes. */
const TIMED: i32 = 200000

const opened = (): TextBuffer => {
  const lines: string[] = []
  for (let i: i32 = 1; i < MAX_LINES; i++) {
    lines.push(LINE)
  }
  const made = makeBuffer(lines.join(""))
  if (!made.ok) {
    panic("std-ui-editor-text: the text was refused")
  }
  return made.value
}

const typed = (buffer: TextBuffer, cursor: Selection, text: string, now: f64): void => {
  const done = typeText(buffer, cursor, text, now)
  if (!done.ok) {
    panic("std-ui-editor-text: an edit was refused")
  }
}

const erased = (buffer: TextBuffer, cursor: Selection, now: f64): void => {
  const done = eraseBack(buffer, cursor, now)
  if (!done.ok) {
    panic("std-ui-editor-text: an erase was refused")
  }
}

const visit = (buffer: TextBuffer, cursor: Selection, line: i32, now: f64): i32 => {
  cursor.place(buffer.lineStart(line))
  moveSelection(buffer, cursor, Move.LineEnd, false, 1)
  typed(buffer, cursor, "a", now)
  typed(buffer, cursor, "b", now)
  typed(buffer, cursor, "c", now)
  moveSelection(buffer, cursor, Move.Left, false, 1)
  erased(buffer, cursor, now)
  const done = toggleComment(buffer, cursor)
  if (!done.ok) {
    panic("std-ui-editor-text: a comment was refused")
  }
  const at = cursor.head
  while (buffer.undo(cursor)) {
    // Each step goes back until none is left.
  }
  return at
}

const time = (buffer: TextBuffer, cursor: Selection, line: i32): i64 => {
  cursor.place(buffer.lineEnd(line))
  // The first edit carries the gaps here, which is not what is timed.
  typed(buffer, cursor, "a", 0)
  erased(buffer, cursor, 0)
  const started: i64 = monotonicNanos()
  for (let i: i32 = 0; i < TIMED; i++) {
    typed(buffer, cursor, "a", 0)
    erased(buffer, cursor, 0)
  }
  return (monotonicNanos() - started) / (toI64(TIMED) * toI64(2))
}

export const main = (): i32 => {
  const n: i32 = 100 // bench:n
  const buffer = opened()
  const cursor = new Selection()
  const last = buffer.lineCount() - 1
  if (process.argv.length > 1) {
    const place = process.argv[1]
    let line: i32 = last
    if (place === "start") {
      line = 0
    } else if (place === "middle") {
      line = last >> 1
    }
    console.log(`${place}: ${time(buffer, cursor, line)} ns an edit`)
    return 0
  }
  let sum: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    sum = (sum + (visit(buffer, cursor, 0, 0) & 255)) & 16777215
    sum = (sum + (visit(buffer, cursor, last >> 1, 0) & 255)) & 16777215
    sum = (sum + (visit(buffer, cursor, last, 0) & 255)) & 16777215
  }
  console.log(`${sum} ${buffer.length()}`)
  return 0
}
