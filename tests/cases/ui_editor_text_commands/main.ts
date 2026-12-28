// nish/ui/editor/commands: what each command does to a text and its selection, that one
// undo takes all of it back, and that one refused changes nothing.
import { Suite } from 'nish/testing'
import { BufferError, makeBuffer, MAX_BYTES, MAX_LINES, Selection, TextBuffer } from 'nish/ui/editor/buffer'
import {
  deleteLines, duplicateLines, eraseAhead, eraseBack, indentLines, moveLines, newLine, toggleComment, typeText,
  unindentLines,
} from 'nish/ui/editor/commands'

enum Key {
  Type = 0,
  Back = 1,
  Ahead = 2,
  NewLine = 3,
  Indent = 4,
  Unindent = 5,
  Comment = 6,
  Down = 7,
  Up = 8,
  Duplicate = 9,
  Delete = 10,
}

const opened = (t: Suite, text: string): TextBuffer => {
  const made = makeBuffer(text)
  if (made.isErr()) {
    t.ok('a text opens', false)
    return new TextBuffer()
  }
  return made.value
}

const nameOf = (done: Result<boolean, BufferError>): string => {
  if (done.isOk()) {
    return done.value ? 'changed' : 'same'
  }
  const error = done.error
  if (error === BufferError.Range) {
    return 'Range'
  }
  if (error === BufferError.Utf8) {
    return 'Utf8'
  }
  return error === BufferError.Bytes ? 'Bytes' : 'Lines'
}

// `text` is what is typed, or the step of indent.
const press = (buffer: TextBuffer, cursor: Selection, key: Key, text: string): string => {
  if (key === Key.Type) {
    return nameOf(typeText(buffer, cursor, text, 0))
  }
  if (key === Key.Back) {
    return nameOf(eraseBack(buffer, cursor, 0))
  }
  if (key === Key.Ahead) {
    return nameOf(eraseAhead(buffer, cursor, 0))
  }
  if (key === Key.NewLine) {
    return nameOf(newLine(buffer, cursor, text))
  }
  if (key === Key.Indent) {
    return nameOf(indentLines(buffer, cursor, text))
  }
  if (key === Key.Unindent) {
    return unindentLines(buffer, cursor, text) ? 'changed' : 'same'
  }
  if (key === Key.Comment) {
    return nameOf(toggleComment(buffer, cursor))
  }
  if (key === Key.Down || key === Key.Up) {
    return nameOf(moveLines(buffer, cursor, key === Key.Down))
  }
  if (key === Key.Duplicate) {
    return nameOf(duplicateLines(buffer, cursor))
  }
  return deleteLines(buffer, cursor) ? 'changed' : 'same'
}

// The text with `[` at the anchor and `]` at the head, or `|` where they are one place.
const shown = (buffer: TextBuffer, cursor: Selection): string => {
  const { anchor, head } = cursor
  const start = buffer.slice(0, cursor.start())
  const end = buffer.slice(cursor.end(), buffer.length())
  if (cursor.isEmpty()) {
    return `${start}|${end}`
  }
  const middle = buffer.slice(cursor.start(), cursor.end())
  return anchor < head ? `${start}<${middle}>${end}` : `${start}>${middle}<${end}`
}

// Runs one command from a text and a selection written as `shown` gives them, and undoes it.
const check = (t: Suite, name: string, from: string, key: Key, text: string, to: string): void => {
  const bar = toI32(from.indexOf('|'))
  const open = toI32(from.indexOf('<'))
  const close = toI32(from.indexOf('>'))
  const first: i32 = bar >= 0 ? bar : open < close ? open : close
  const second: i32 = bar >= 0 ? bar : (open < close ? close : open) - 1
  const rest = from.substring(bar >= 0 ? second + 1 : second + 2, toI32(from.length))
  const plain = `${from.substring(0, first)}${bar >= 0 ? '' : from.substring(first + 1, second + 1)}${rest}`
  const buffer = opened(t, plain)
  const cursor = new Selection()
  if (open < close) {
    cursor.select(first, second)
  } else {
    cursor.select(second, first)
  }
  const done = press(buffer, cursor, key, text)
  t.eqStr(name, shown(buffer, cursor), to)
  const isChanged = buffer.text() !== plain
  t.eqStr(`${name}: its answer`, done, isChanged ? 'changed' : 'same')
  t.ok(`${name}: ${isChanged ? 'one undo step' : 'no undo step'}`, buffer.undo(cursor) === isChanged && !buffer.canUndo())
  if (isChanged) {
    t.eqStr(`${name}: undone`, shown(buffer, cursor), from)
  }
}

const checkTyping = (t: Suite): void => {
  check(t, 'a letter', 'a|b', Key.Type, 'x', 'ax|b')
  check(t, 'a text over a selection', 'a>bc<d', Key.Type, 'é', 'aé|d')
  check(t, 'nothing', 'a|b', Key.Type, '', 'a|b')
  check(t, 'nothing over a selection', 'a<b>c', Key.Type, '', 'a|c')
  check(t, 'a paste of lines', '|', Key.Type, '(\n', '(\n|')
  check(t, 'a bracket at the end', 'f|', Key.Type, '(', 'f(|)')
  check(t, 'a square one before a blank', '| a', Key.Type, '[', '[|] a')
  check(t, 'a curly one before a line break', '|\r\n', Key.Type, '{', '{|}\r\n')
  check(t, 'one before a closing one', '(|)', Key.Type, '(', '((|))')
  check(t, 'one before a word', '|a', Key.Type, '(', '(|a')
  check(t, 'a closing bracket over its own', '(|)', Key.Type, ')', '()|')
  check(t, 'a curly one over its own', '{|}', Key.Type, '}', '{}|')
  check(t, 'a square one over its own', '[|]', Key.Type, ']', '[]|')
  check(t, 'a closing bracket alone', '(|]', Key.Type, ')', '()|]')
  check(t, 'a quote', 'a = |', Key.Type, '"', 'a = "|"')
  check(t, 'a single quote', '(|)', Key.Type, "'", "('|')")
  check(t, 'a back quote', '|', Key.Type, '`', '`|`')
  check(t, 'a quote after a word', 'don|', Key.Type, "'", "don'|")
  check(t, 'a quote after an escape', '"\\|"', Key.Type, '"', '"\\"|"')
  check(t, 'a quote after an escaped backslash', "'\\\\|'", Key.Type, "'", "'\\\\'|")
  check(t, 'and after one more', "'\\\\\\|'", Key.Type, "'", "'\\\\\\'|'")
  check(t, 'a quote after a quote', '""|', Key.Type, '"', '"""|')
  check(t, 'a quote over its own', '"a|"', Key.Type, '"', '"a"|')
  check(t, 'a round pair around a selection', 'a <b> c', Key.Type, '(', 'a (<b>) c')
  check(t, 'a square one from its end', '>b<', Key.Type, '[', '[>b<]')
  check(t, 'a curly one', '<b>', Key.Type, '{', '{<b>}')
  check(t, 'quotes around a selection', '<b>c', Key.Type, '"', '"<b>"c')
  check(t, 'a closing bracket over a selection', '(<b>)', Key.Type, ')', '()|)')
}

const checkErasing = (t: Suite): void => {
  check(t, 'back over a character', 'a👍🏽|b', Key.Back, '', 'a|b')
  check(t, 'back over a pair', 'f(|)', Key.Back, '', 'f|')
  check(t, 'back over a square one', '[|]', Key.Back, '', '|')
  check(t, 'back over a curly one', '{|}', Key.Back, '', '|')
  check(t, 'back over quotes', '"|"', Key.Back, '', '|')
  check(t, 'back over the end of a string', '"a"|"b"', Key.Back, '', '"a|"b"')
  check(t, 'back over an escaped quote', '"\\"|"', Key.Back, '', '"\\|"')
  check(t, 'back over the end of an empty string', '""|"', Key.Back, '', '"|"')
  check(t, 'back between two strings', '"a."|"b"', Key.Back, '', '"a.|"b"')
  check(t, 'back over quotes before a bracket', '("|")', Key.Back, '', '(|)')
  check(t, 'back over half a pair', '(|]', Key.Back, '', '|]')
  check(t, 'back over a closing bracket', '()|)', Key.Back, '', '(|)')
  check(t, 'back over CRLF', 'a\r\n|b', Key.Back, '', 'a|b')
  check(t, 'back at the start', '|a', Key.Back, '', '|a')
  check(t, 'back over a selection', '(>a\nb<)', Key.Back, '', '(|)')
  check(t, 'ahead over a character', 'a|e\u{301}b', Key.Ahead, '', 'a|b')
  check(t, 'ahead leaves a pair', '|()', Key.Ahead, '', '|)')
  check(t, 'ahead over CRLF', 'a|\r\nb', Key.Ahead, '', 'a|b')
  check(t, 'ahead at the end', 'a|', Key.Ahead, '', 'a|')
  check(t, 'ahead over a selection', 'a<bc>d', Key.Ahead, '', 'a|d')
}

const checkNewLine = (t: Suite): void => {
  check(t, 'a new line', 'ab|c', Key.NewLine, '  ', 'ab\n|c')
  check(t, 'it keeps the indent', '  \tab|', Key.NewLine, '  ', '  \tab\n  \t|')
  check(t, 'from inside the indent it keeps that much', '  |  a', Key.NewLine, '  ', '  \n  |  a')
  check(t, 'it steps in after {', ' if {|', Key.NewLine, '\t', ' if {\n \t|')
  check(t, 'with blanks after the {', '{  |a', Key.NewLine, '  ', '{  \n  |a')
  check(t, 'between { and }', '  {|}', Key.NewLine, '  ', '  {\n    |\n  }')
  check(t, 'between them with CRLF', '{|}\r\n', Key.NewLine, '  ', '{\r\n  |\r\n}\r\n')
  check(t, 'before } alone', 'a|}', Key.NewLine, '  ', 'a\n|}')
  check(t, 'the last line breaks as the one before it', 'a\r\nb|', Key.NewLine, '  ', 'a\r\nb\r\n|')
  check(t, 'in place of a selection', ' {<a\nb>c', Key.NewLine, '  ', ' {\n   |c')
  check(t, 'a { of the line before is not counted', '{\n|', Key.NewLine, '  ', '{\n\n|')
  check(t, 'a step that is no indent', '{|', Key.NewLine, 'x', '{\n|')
  check(t, 'or is too long', '{|', Key.NewLine, '         ', '{\n|')
}

const checkIndent = (t: Suite): void => {
  check(t, 'indent a line', 'a\nb|c', Key.Indent, '  ', 'a\n  b|c')
  check(t, 'an empty line alone', '|', Key.Indent, '  ', '  |')
  check(t, 'indent lines but the empty', 'a<b\n\nc>d', Key.Indent, '\t', '\ta<b\n\n\tc>d')
  check(t, 'not one the selection only reaches', '>a\nb\n<c', Key.Indent, '  ', '  >a\n  b\n<c')
  check(t, 'only empty lines', '<\n\n>a', Key.Indent, '  ', '<\n\n>a')
  check(t, 'by a step that is none', 'a|', Key.Indent, ' x', 'a|')
  check(t, 'unindent a line', '    a|', Key.Unindent, '  ', '  a|')
  check(t, 'by a tab', '\t\ta|', Key.Unindent, '  ', '\ta|')
  check(t, 'a tab and no space after it', '\t  a|', Key.Unindent, '  ', '  a|')
  check(t, 'by what there is', ' a|', Key.Unindent, '    ', 'a|')
  check(t, 'with the cursor in the indent', ' |   a', Key.Unindent, '  ', '|  a')
  check(t, 'lines with and without', '<  a\nb\n\tc>', Key.Unindent, '  ', '<a\nb\nc>')
  check(t, 'nothing to take', 'a|', Key.Unindent, '  ', 'a|')
  check(t, 'by a step that is none', '\ta|', Key.Unindent, 'x', '\ta|')
}

const checkComment = (t: Suite): void => {
  check(t, 'comment a line', '  a|', Key.Comment, '', '  // a|')
  check(t, 'uncomment it', '  // a|', Key.Comment, '', '  a|')
  check(t, 'with no space after it', '//a|', Key.Comment, '', 'a|')
  check(t, 'and one of two', '//  a|', Key.Comment, '', ' a|')
  check(t, 'lines at the least indent', '<    a\n\n  b>', Key.Comment, '', '<  //   a\n\n  // b>')
  check(t, 'one of them a comment', '<a\n// b>', Key.Comment, '', '// <a\n// // b>')
  check(t, 'all of them comments', '<// a\r\n \r\n  //b>', Key.Comment, '', '<a\r\n \r\n  b>')
  check(t, 'a slash is not a comment', '/ a|', Key.Comment, '', '// / a|')
  check(t, 'a blank line', '  |', Key.Comment, '', '  |')
}

const checkMoving = (t: Suite): void => {
  check(t, 'down', 'a|b\nc\nd', Key.Down, '', 'c\na|b\nd')
  check(t, 'down to the end', 'x\na|\nlast', Key.Down, '', 'x\nlast\na|')
  check(t, 'down from the end', 'a\nb|', Key.Down, '', 'a\nb|')
  check(t, 'down, whole lines', '<a\nb\n>c\nd', Key.Down, '', 'c\n<a\nb\n>d')
  check(t, 'down, whole lines, to the end', '>a\nb\n<c', Key.Down, '', 'c\n>a\nb<')
  check(t, 'down, CRLF', 'a|\r\nbc\r\n', Key.Down, '', 'bc\r\na|\r\n')
  check(t, 'down past an empty line', 'a|\n\nb', Key.Down, '', '\na|\nb')
  check(t, 'up', 'a\nb\nc|d\ne', Key.Up, '', 'a\nc|d\nb\ne')
  check(t, 'up from the start', '|a\nb', Key.Up, '', '|a\nb')
  check(t, 'up from the end', 'a\nb<c>', Key.Up, '', 'b<c>\na')
  check(t, 'up, whole lines', 'a\n<b\nc\n>d', Key.Up, '', '<b\nc\n>a\nd')
  check(t, 'up, CRLF', 'ab\r\nc|\r\nd', Key.Up, '', 'c|\r\nab\r\nd')
}

const checkCopying = (t: Suite): void => {
  check(t, 'duplicate a line', 'a|b\nc', Key.Duplicate, '', 'ab\na|b\nc')
  check(t, 'the only line', 'a|b', Key.Duplicate, '', 'ab\na|b')
  check(t, 'the last line of CRLF', 'a\r\nb|', Key.Duplicate, '', 'a\r\nb\r\nb|')
  check(t, 'a line of CRLF', '|a\r\nb', Key.Duplicate, '', 'a\r\n|a\r\nb')
  check(t, 'lines', 'x\na<b\nc>d\ne', Key.Duplicate, '', 'x\nab\ncd\na<b\nc>d\ne')
  check(t, 'whole lines', '<a\nb\n>c', Key.Duplicate, '', 'a\nb\n<a\nb\n>c')
  check(t, 'delete a line', 'ab\nc|d\nefg', Key.Delete, '', 'ab\ne|fg')
  check(t, 'the last line', 'a\r\nbc|', Key.Delete, '', 'a|')
  check(t, 'the only one', 'ab|c', Key.Delete, '', '|')
  check(t, 'an empty text', '|', Key.Delete, '', '|')
  check(t, 'an empty last line', 'ab\n|', Key.Delete, '', '|ab')
  check(t, 'delete lines', 'x\na<b\nc>d\ny', Key.Delete, '', 'x\ny|')
  check(t, 'delete whole lines', '<a\nb\n>c', Key.Delete, '', '|c')
  check(t, 'delete all lines', '<a\nb>', Key.Delete, '', '|')
}

// Lines that fill the buffer to so many bytes, the first of them `first`.
const filled = (first: string, length: i32): string => {
  const count = length - toI32(first.length)
  const bytes = new Array<u8>(count > 0 ? count : toI32(0))
  bytes.fill(120)
  return `${first}${String.fromBytes(bytes, 0, toI32(bytes.length))}`
}

const repeated = (byte: u8, count: i32): string => {
  const bytes = new Array<u8>(count > 0 ? count : toI32(0))
  bytes.fill(byte)
  return String.fromBytes(bytes, 0, toI32(bytes.length))
}

const refuse = (
  t: Suite, name: string, buffer: TextBuffer, anchor: i32, head: i32, key: Key, text: string, error: string,
): void => {
  const cursor = new Selection()
  cursor.select(anchor, head)
  const before = buffer.text()
  t.eqStr(name, press(buffer, cursor, key, text), error)
  const isSame = buffer.text() === before && cursor.anchor === anchor && cursor.head === head
  t.ok(`${name}: nothing changes`, isSame && !buffer.canUndo())
}

const checkRefusals = (t: Suite): void => {
  const full = opened(t, filled('{}\n', MAX_BYTES))
  refuse(t, 'no room to type', full, 1, 1, Key.Type, 'a', 'Bytes')
  refuse(t, 'no room for a pair', full, 0, 1, Key.Type, '(', 'Bytes')
  refuse(t, 'no room for a new line', full, 1, 1, Key.NewLine, '  ', 'Bytes')
  const deep = opened(t, `${repeated(32, 600000)}{}`)
  refuse(t, 'no room for two deep indents', deep, 600001, 600001, Key.NewLine, '  ', 'Bytes')
  const blank = opened(t, repeated(32, MAX_BYTES))
  refuse(t, 'no room for one', blank, MAX_BYTES, MAX_BYTES, Key.NewLine, '  ', 'Bytes')
  refuse(t, 'no room for an indent', full, 0, 4, Key.Indent, '  ', 'Bytes')
  refuse(t, 'no room for a comment', full, 0, 4, Key.Comment, '', 'Bytes')
  refuse(t, 'no room to move a line', full, 4, 4, Key.Up, '', 'Bytes')
  refuse(t, 'no room for a copy', full, 0, 0, Key.Duplicate, '', 'Bytes')
  const tall = opened(t, repeated(10, MAX_LINES - 1))
  refuse(t, 'no more lines to type', tall, 0, 0, Key.Type, '\n', 'Lines')
  refuse(t, 'no more lines to break', tall, 0, 0, Key.NewLine, '', 'Lines')
  refuse(t, 'no more lines to copy', tall, 0, 0, Key.Duplicate, '', 'Lines')
  refuse(t, 'no more lines to move', tall, 0, 0, Key.Down, '', 'Lines')

  const buffer = opened(t, 'aé')
  refuse(t, 'not UTF-8', buffer, 0, 0, Key.Type, String.fromBytes([0xc3], 0, 1), 'Utf8')
  refuse(t, 'typing past the end', buffer, 9, 9, Key.Type, 'a', 'Range')
  refuse(t, 'typing inside a character', buffer, 2, 2, Key.Type, 'a', 'Range')
  refuse(t, 'a pair from inside one', buffer, 0, 2, Key.Type, '(', 'Range')
  refuse(t, 'a pair to past the end', buffer, 9, 0, Key.Type, '(', 'Range')
  refuse(t, 'a new line past the end', buffer, 0, 9, Key.NewLine, '', 'Range')
  refuse(t, 'a new line inside a character', buffer, 2, 3, Key.NewLine, '', 'Range')
  refuse(t, 'erasing past the end', buffer, 0, 9, Key.Back, '', 'Range')
  refuse(t, 'erasing from before the start', buffer, -1, 1, Key.Ahead, '', 'Range')

  // A selection gives the room that what goes in its place takes.
  const cursor = new Selection()
  cursor.select(3, 5)
  t.eqStr('a line break in place of two bytes', press(full, cursor, Key.NewLine, ''), 'changed')
  t.eqI32('leaves one byte of room', full.length(), MAX_BYTES - 1)
}

const pressAll = (buffer: TextBuffer, cursor: Selection): i32 => {
  let changes: i32 = 0
  for (let at: i32 = 0; at < buffer.length(); at++) {
    const place = buffer.boundary(at)
    cursor.select(place, buffer.boundary(place + (at & 7)))
    changes += typeText(buffer, cursor, '(', 0).isOk() ? 1 : 0
    changes += typeText(buffer, cursor, 'é', 0).isOk() ? 1 : 0
    changes += eraseBack(buffer, cursor, 0).isOk() ? 1 : 0
    changes += eraseAhead(buffer, cursor, 0).isOk() ? 1 : 0
    changes += newLine(buffer, cursor, '  ').isOk() ? 1 : 0
    changes += indentLines(buffer, cursor, '  ').isOk() ? 1 : 0
    changes += toggleComment(buffer, cursor).isOk() ? 1 : 0
    changes += duplicateLines(buffer, cursor).isOk() ? 1 : 0
    changes += moveLines(buffer, cursor, false).isOk() ? 1 : 0
    changes += moveLines(buffer, cursor, true).isOk() ? 1 : 0
    changes += unindentLines(buffer, cursor, '  ') ? 1 : 0
    changes += deleteLines(buffer, cursor) ? 1 : 0
    while (buffer.undo(cursor)) {
      changes += 1
    }
  }
  return changes
}

const checkArena = (t: Suite): void => {
  const text = 'if (é) {\r\n  "a" [b]\n}\n\n// end'
  const buffer = opened(t, text)
  const cursor = new Selection()
  const before = Arena.mark()
  const changes = pressAll(buffer, cursor)
  const isFree = Arena.mark() === before
  t.ok('every command from every place is made', changes > 20 * toI32(text.length))
  t.ok('and allocates nothing', isFree)
  t.eqStr('and undone', buffer.text(), text)
}

export const main = (): i32 => {
  const t = new Suite('ui editor text commands')
  checkTyping(t)
  checkErasing(t)
  checkNewLine(t)
  checkIndent(t)
  checkComment(t)
  checkMoving(t)
  checkCopying(t)
  checkRefusals(t)
  checkArena(t)
  return t.done()
}
