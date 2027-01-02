// What a header says to Nish in `__attribute__((annotate("nish:...")))`, for
// `nish c-import` (WP99 D11).
//
// clang's JSON dump writes an `AnnotateAttr` node without its text, so
// `src/tools/c-import/c-import.ts` counts those nodes there and reads what they
// say from clang's text dump of the same header, in the same order. A line this
// file cannot read, or a count that differs, stops the import: a tag paired
// with another member would copy the wrong bytes.
import { splitByte } from "../../support/strings"
import { isIdent, trimSpaces } from "./c-import"

/** What clang's text dump calls an annotation, up to its address. */
const NODE: string = "AnnotateAttr 0x"

/** Whether only the tree clang draws stands between the start of the line and `at`. */
const startsNode = (dump: string, at: i32): boolean => {
  let i = at - 1
  while (i >= 0 && i < dump.length) {
    const c = dump.charCodeAt(i)
    if (c === 10) {
      return true
    }
    if (c !== 32 && c !== 124 && c !== 96 && c !== 45) {
      return false
    }
    i--
  }
  return true
}

/** What stands before the text of an annotation an earlier declaration spelled, and before any other's. */
const INHERITED: string = '> Inherited "'
const SPELLED: string = '> "'

/** Whether `line` shows an annotation clang copied from an earlier declaration. */
const isInherited = (line: string): boolean => {
  const spelled = line.indexOf(SPELLED)
  const inherited = line.indexOf(INHERITED)
  return inherited >= 0 && (spelled < 0 || inherited < spelled)
}

/** Where the text of the annotation on `line` starts, or -1 when the line shows none. */
const textStart = (line: string): i32 => {
  const before = isInherited(line) ? INHERITED : SPELLED
  const at = line.indexOf(before)
  return at < 0 ? -1 : at + before.length
}

/** One annotation as clang's text dump spells it. */
export class Annotation {
  text: string
  /** Whether clang copied it from an earlier declaration of the same function, and this one does not spell it. */
  inherited: boolean

  constructor(text: string, inherited: boolean) {
    this.text = text
    this.inherited = inherited
  }
}

/** Whether the character before `end` is a quote. */
const quoteBefore = (dump: string, end: i32): boolean =>
  end > 0 && end <= dump.length && dump.charCodeAt(end - 1) === 34

/** Where the line that holds `from` ends. */
const lineEnd = (dump: string, from: i32): i32 => {
  const newline = dump.indexOf("\n", from)
  return newline < 0 ? dump.length : newline
}

/**
 * Each annotation in clang's text dump, in the order clang lists
 * them. `null` when a line does not have the form this reads.
 */
export const annotationTexts = (dump: string): Annotation[] | null => {
  const texts: Annotation[] = []
  let from = 0
  while (true) {
    const at = dump.indexOf(NODE, from)
    if (at < 0) {
      return texts
    }
    if (!startsNode(dump, at)) {
      from = at + 1
      continue
    }
    let end = lineEnd(dump, at)
    const line = dump.slice(at, end)
    const start = textStart(line)
    if (start < 0) {
      return null
    }
    const open = at + start
    // clang writes a newline in the text as it is. A text line that itself ends
    // in a quote cuts the text short there, which no `nish:` form accepts.
    while (!quoteBefore(dump, end) || end - 1 < open) {
      if (end >= dump.length) {
        return null
      }
      end = lineEnd(dump, end + 1)
    }
    texts.push(new Annotation(dump.slice(open, end - 1), isInherited(line)))
    from = end
  }
}

/** `nish:tag(field, VALUE)`: the member is there while `field` holds `VALUE`. */
export class TagNote {
  /** The field beside the union that says which member it holds. */
  field: string
  /** The enumerator that field has while this member is there. */
  value: string

  constructor(field: string, value: string) {
    this.field = field
    this.value = value
  }
}

/** The tag `text` names, or `null` when it is not a `nish:tag` this can read. */
export const tagNote = (text: string): TagNote | null => {
  if (!text.startsWith("nish:tag(") || !text.endsWith(")")) {
    return null
  }
  const parts = splitByte(text.slice(9, text.length - 1), 44)
  if (parts.length !== 2) {
    return null
  }
  const field = trimSpaces(parts[0])
  const value = trimSpaces(parts[1])
  return isIdent(field) && isIdent(value) ? new TagNote(field, value) : null
}

/** `nish:word` or `nish:word(argument)`: any annotation of nish's, known or not. */
export class WordNote {
  word: string
  /** What the parentheses hold, or empty when there are none. */
  argument: string

  constructor(word: string, argument: string) {
    this.word = word
    this.argument = argument
  }
}

/**
 * `text` read as `nish:word` or `nish:word(argument)`, or null when it is
 * neither. Empty parentheses are neither: no word takes an empty argument.
 */
export const wordNote = (text: string): WordNote | null => {
  const body = trimSpaces(text.startsWith("nish:") ? text.slice(5) : "")
  const open = body.indexOf("(")
  if (open < 0) {
    return isIdent(body) ? new WordNote(body, "") : null
  }
  const word = trimSpaces(body.slice(0, open))
  const argument = body.endsWith(")") ? trimSpaces(body.slice(open + 1, body.length - 1)) : ""
  return isIdent(word) && argument.length > 0 ? new WordNote(word, argument) : null
}
