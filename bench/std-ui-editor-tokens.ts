// The editor's colours, brackets and names (std/ui/editor/tokens, expand and
// complete) under an instruction count, and each of them under a clock. The
// text is a program of 2,000 lines. With no argument a round goes to one of
// its functions and does what a key does: a word is begun, the line it changed
// is lexed, the 40 lines in view are coloured, the brace that opens the function
// finds its partner, the names that go on from the word are looked up, the
// selection grows three times, and the word is erased.
//
// With `update`, `view`, `complete`, `miss` or `expand` it times one of these
// alone, over 33,000 lines and close to the most bytes that a buffer takes when
// `large` comes after it, and prints the microseconds one took. `miss` completes a word that no name in
// the file goes on from, which reads all of it.
import { monotonicNanos } from "nish:process"
import { makeBuffer, Selection, TextBuffer } from "nish/ui/editor/buffer"
import { eraseBack, typeText } from "nish/ui/editor/commands"
import { Completer } from "nish/ui/editor/complete"
import { Expander } from "nish/ui/editor/expand"
import { Highlighter, LineTokens } from "nish/ui/editor/tokens"

/** How many lines each function of the text has. */
const LINES: i32 = 10

/** How many functions the text has, and how many a large one has. */
const FUNCTIONS: i32 = 200
const LARGE: i32 = 3300

/** How many lines are in view. */
const VIEW: i32 = 40

/** How often one timed run does its work. */
const TIMED: i32 = 200

const opened = (functions: i32): TextBuffer => {
  const lines: string[] = []
  for (let i: i32 = 0; i < functions; i++) {
    lines.push(`// Adds what step ${i} counted, and says so.\n`)
    lines.push(`const step${i} = (values: i32[], limit: i32): i32 => {\n`)
    lines.push("  let counter: i32 = 0\n")
    lines.push("  for (const value of values) {\n")
    lines.push("    if (value < limit && value !== 0) {\n")
    lines.push(`      counter += value * (${i} + 1)\n`)
    lines.push("    }\n")
    lines.push("  }\n")
    lines.push(`  return report(\`\${counter} of step ${i}\`, counter)\n`)
    lines.push("}\n")
  }
  const made = makeBuffer(lines.join(""))
  if (!made.ok) {
    panic("std-ui-editor-tokens: the text was refused")
  }
  return made.value
}

/** The text with all that reads it, and a cursor. */
class Editor {
  readonly buffer: TextBuffer
  readonly highlighter: Highlighter
  readonly completer: Completer
  readonly expander: Expander
  readonly tokens: LineTokens = new LineTokens()
  readonly cursor: Selection = new Selection()

  constructor(buffer: TextBuffer) {
    const highlighter = new Highlighter()
    this.buffer = buffer
    this.highlighter = highlighter
    this.completer = new Completer(buffer, highlighter)
    this.expander = new Expander(buffer, highlighter)
  }

  /** Types a text at the cursor. */
  type(text: string): void {
    const done = typeText(this.buffer, this.cursor, text, 0)
    if (!done.ok) {
      panic("std-ui-editor-tokens: an edit was refused")
    }
  }

  /** Erases the character before the cursor. */
  erase(): void {
    const done = eraseBack(this.buffer, this.cursor, 0)
    if (!done.ok) {
      panic("std-ui-editor-tokens: an erase was refused")
    }
  }

  /** Lexes what changed, with the lines from one on in view. */
  update(line: i32): void {
    while (!this.highlighter.update(this.buffer, line, line + VIEW)) {
      // Each call reads some of the lines, until none is left.
    }
  }

  /** Reads the tokens of the lines in view, and answers how many there are. */
  view(line: i32): i32 {
    let sum: i32 = 0
    for (let i: i32 = 0; i < VIEW; i++) {
      this.highlighter.tokens(this.buffer, line + i, this.tokens)
      sum = (sum + (this.tokens.count & 1023)) & 16777215
    }
    return sum
  }

  /** Grows the selection three times, and answers where it ends. */
  grow(): i32 {
    this.expander.expand(this.cursor)
    this.expander.expand(this.cursor)
    this.expander.expand(this.cursor)
    return this.cursor.end()
  }
}

// Puts the cursor after the sum that a function adds to, and begins a word there. Answers
// the line's number.
const begin = (editor: Editor, index: i32, word: string): i32 => {
  const line = (index % 4096) * LINES + 5
  editor.cursor.place(editor.buffer.lineEnd(line))
  editor.type(word)
  editor.update(line)
  return line
}

const visit = (editor: Editor, index: i32): i32 => {
  const line = begin(editor, index, " cou")
  const at = editor.cursor.head
  let sum: i32 = editor.view(line)
  sum += editor.completer.complete(at) & 255
  sum += editor.highlighter.partnerOf(editor.buffer, editor.buffer.lineEnd(line - 4) - 1) & 65535
  sum += editor.grow() & 65535
  editor.cursor.place(at)
  for (let i: i32 = 0; i < 4; i++) {
    editor.erase()
  }
  editor.update(line)
  return sum & 16777215
}

const work = (editor: Editor, what: string, line: i32): i32 => {
  if (what === "update") {
    editor.type("n")
    editor.update(line)
    editor.erase()
    editor.update(line)
    return editor.highlighter.linesRead & 255
  }
  if (what === "view") {
    return editor.view(line)
  }
  if (what === "expand") {
    const at = editor.cursor.head
    const end = editor.grow()
    editor.cursor.place(at)
    return end & 255
  }
  return editor.completer.complete(editor.cursor.head)
}

const time = (editor: Editor, what: string, index: i32): void => {
  const line = begin(editor, index, what === "miss" ? " zq" : " cou")
  let sum: i32 = 0
  const started: i64 = monotonicNanos()
  for (let i: i32 = 0; i < TIMED; i++) {
    sum = (sum + (work(editor, what, line) & 255)) & 16777215
  }
  const each = (monotonicNanos() - started) / (toI64(TIMED) * toI64(1000))
  console.log(`${what}: ${each} us each, ${sum}`)
}

export const main = (): i32 => {
  const n: i32 = 100 // bench:n
  const argv = process.argv
  const functions = argv.length > 2 && argv[2] === "large" ? LARGE : FUNCTIONS
  const editor = new Editor(opened(functions))
  editor.update(0)
  if (argv.length > 1) {
    time(editor, argv[1], functions >> 1)
    return 0
  }
  let sum: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    sum = (sum + visit(editor, (k * 7) % (FUNCTIONS - 10))) & 16777215
  }
  console.log(`${sum} ${editor.highlighter.linesRead}`)
  return 0
}
