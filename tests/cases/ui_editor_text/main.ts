// nish/ui/editor/buffer: 10,000 seeded edits against a plain string, the limits, and what it refuses.
import { Suite } from 'nish/testing'
import { BufferError, makeBuffer, MAX_BYTES, MAX_LINES, TextBuffer } from 'nish/ui/editor/buffer'

const EDITS: i32 = 10000
const FIRST: string = 'const a = 1\n\tif (a) {\r\n}\n\n// é 漢 😀\nend'

// A multiplier and an increment of Numerical Recipes, in arithmetic that wraps by its type.
class Rng {
  state: u32 = 20261

  below(limit: i32): i32 {
    this.state = this.state * 1664525 + 1013904223
    return limit > 0 ? toI32((this.state >>> 8) % toU32(limit)) : 0
  }
}

const pieceOf = (pick: i32): string => {
  if (pick < 3) {
    return ''
  }
  if (pick < 6) {
    return 'x'
  }
  if (pick === 6) {
    return '\n'
  }
  if (pick === 7) {
    return '\r\n'
  }
  if (pick === 8) {
    return 'é漢😀'
  }
  if (pick === 9) {
    return 'one\ntwo\n\nthree'
  }
  return pick === 10 ? '\r' : 'let b = 2'
}

// One edit, as the text before it takes it.
class Edit {
  from: i32 = 0
  to: i32 = 0
  piece: string = ''

  pick(rng: Rng, buffer: TextBuffer): void {
    const length = buffer.length()
    this.from = buffer.boundary(rng.below(length + 1))
    // A long text loses more than it gains.
    this.to = buffer.boundary(this.from + rng.below(length > 1000 ? 60 : 8))
    this.piece = pieceOf(rng.below(12))
  }
}

const same = (buffer: TextBuffer, model: string): boolean => {
  if (buffer.length() !== toI32(model.length)) {
    return false
  }
  for (let i: i32 = 0; i < toI32(model.length); i++) {
    if (buffer.byteAt(i) !== toI32(model.charCodeAt(i))) {
      return false
    }
  }
  return true
}

// Every line's start and end, and the line of each of its places, by reading the string.
const sameLines = (buffer: TextBuffer, model: string): boolean => {
  const length = toI32(model.length)
  let line: i32 = 0
  let start: i32 = 0
  for (let i: i32 = 0; i <= length; i++) {
    if (buffer.lineOf(i) !== line) {
      return false
    }
    if (i >= length || toI32(model.charCodeAt(i)) === 10) {
      const isPair = i < length && i > start && i >= 1 && toI32(model.charCodeAt(i - 1)) === 13
      if (buffer.lineStart(line) !== start || buffer.lineEnd(line) !== (isPair ? i - 1 : i)) {
        return false
      }
      if (i < length) {
        line += 1
        start = i + 1
      }
    }
  }
  return buffer.lineCount() === line + 1
}

const opened = (t: Suite, text: string): TextBuffer => {
  const made = makeBuffer(text)
  if (made.isErr()) {
    t.ok('a text opens', false)
    return new TextBuffer()
  }
  return made.value
}

const checkModel = (t: Suite): void => {
  const buffer = opened(t, FIRST)
  const rng = new Rng()
  const edit = new Edit()
  let model = FIRST
  let refused: i32 = 0
  let wrongText: i32 = 0
  let wrongLines: i32 = 0
  let wrongEnd: i32 = 0
  for (let i: i32 = 0; i < EDITS; i++) {
    edit.pick(rng, buffer)
    const from = edit.from
    const to = edit.to
    const piece = edit.piece
    model = model.slice(0, from) + piece + model.slice(to)
    const end = buffer.replace(from, to, piece)
    if (end.isErr()) {
      refused += 1
    } else if (end.value !== from + toI32(piece.length)) {
      wrongEnd += 1
    }
    wrongText += same(buffer, model) ? 0 : 1
    wrongLines += sameLines(buffer, model) ? 0 : 1
  }
  t.eqI32('10,000 edits are all taken', refused, 0)
  t.eqI32('each answers where its text ends', wrongEnd, 0)
  t.eqI32('the text is the string after each', wrongText, 0)
  t.eqI32('the lines are those of the string after each', wrongLines, 0)
  t.eqStr('text is all of it', buffer.text(), model)
}

const runEdits = (buffer: TextBuffer, rng: Rng, edit: Edit, line: u8[]): i32 => {
  let sum: i32 = 0
  for (let i: i32 = 0; i < EDITS; i++) {
    edit.pick(rng, buffer)
    if (buffer.replace(edit.from, edit.to, edit.piece).isErr()) {
      return -1
    }
    // The place is within the text, so the copy is one that can be refused only for room.
    if (buffer.copy(0, 0, buffer.boundary(3)).isErr() || buffer.replace(-1, 0, 'x').isOk()) {
      return -1
    }
    sum = (sum + buffer.lineInto(buffer.lineOf(edit.from), line)) & 0xffff
  }
  return sum
}

const checkArena = (t: Suite): void => {
  const buffer = opened(t, FIRST)
  const rng = new Rng()
  const edit = new Edit()
  const line = new Array<u8>(64)
  const before = Arena.mark()
  const sum = runEdits(buffer, rng, edit, line)
  const isSame = Arena.mark() === before
  t.ok('edits, copies and lines read allocate nothing after makeBuffer', isSame && sum >= 0)
}

// The name of the error, or `taken`.
const errorOf = (done: Result<i32, BufferError>): string => {
  if (done.isOk()) {
    return 'taken'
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

const repeated = (byte: u8, count: i32): string => {
  const bytes = new Array<u8>(count)
  bytes.fill(byte)
  return String.fromBytes(bytes, 0, toI32(bytes.length))
}

const checkRanges = (t: Suite): void => {
  const buffer = opened(t, 'aé\nb')
  t.eqStr('a range that starts before the text', errorOf(buffer.replace(-1, 0, 'x')), 'Range')
  t.eqStr('a range that ends after it', errorOf(buffer.replace(0, 6, 'x')), 'Range')
  t.eqStr('a range that is backwards', errorOf(buffer.replace(3, 1, 'x')), 'Range')
  t.eqStr('a start inside a character', errorOf(buffer.replace(2, 3, 'x')), 'Range')
  t.eqStr('an end inside a character', errorOf(buffer.replace(1, 2, 'x')), 'Range')
  t.eqStr('a copy to within its part', errorOf(buffer.copy(1, 0, 3)), 'Range')
  t.eqStr('a copy to outside the text', errorOf(buffer.copy(6, 0, 3)), 'Range')
  t.eqStr('a copy of a part of a character', errorOf(buffer.copy(0, 0, 2)), 'Range')
  t.eqStr('none of them changed it', buffer.text(), 'aé\nb')
  t.ok('nor made an undo step', !buffer.canUndo())
  t.eqI32('a byte before the text', buffer.byteAt(-1), -1)
  t.eqI32('a byte after it', buffer.byteAt(5), -1)
  t.eqI32('the boundary in a character is its start', buffer.boundary(2), 1)
  t.eqI32('the boundary after the text is its end', buffer.boundary(99), 5)
  t.eqI32('the boundary before it is its start', buffer.boundary(-99), 0)
  t.eqStr('a slice from inside a character', buffer.slice(2, 4), 'é\n')
}

const checkCopies = (t: Suite): void => {
  const buffer = opened(t, 'ab\ncd')
  t.eqStr('a copy to before its part ends after it', errorOf(buffer.copy(0, 1, 4)), 'taken')
  t.eqStr('it is there', buffer.text(), 'b\ncab\ncd')
  t.eqI32('with its lines', buffer.lineCount(), 3)
  t.eqStr('a copy to after its part', errorOf(buffer.copy(8, 0, 3)), 'taken')
  t.eqStr('it is there too', buffer.text(), 'b\ncab\ncdb\nc')
  t.eqStr('a copy to the start of its part', errorOf(buffer.copy(0, 0, 3)), 'taken')
  t.eqStr('and there', buffer.text(), 'b\ncb\ncab\ncdb\nc')
  t.ok('its lines', sameLines(buffer, 'b\ncb\ncab\ncdb\nc'))
}

const checkLines = (t: Suite): void => {
  const buffer = opened(t, 'one\r\n😀é\n\nfour')
  const out = new Array<u8>(5)
  t.eqI32('a line without its CRLF', buffer.lineInto(0, out), 3)
  t.eqStr('its bytes', String.fromBytes(out, 0, 3), 'one')
  t.eqI32('a line longer than the array is cut between characters', buffer.lineInto(1, out), 4)
  t.eqStr('its first character', String.fromBytes(out, 0, 4), '😀')
  t.eqI32('an empty line', buffer.lineInto(2, out), 0)
  t.eqI32('a line there is not', buffer.lineInto(4, out), 0)
  t.eqI32('a line before the first', buffer.lineInto(-1, out), 0)
  // The gap is left within the last line.
  t.eqStr('an edit', errorOf(buffer.replace(15, 15, 'x')), 'taken')
  t.eqI32('a line with the gap in it', buffer.lineInto(3, out), 5)
  t.eqStr('its bytes from both sides', String.fromBytes(out, 0, 5), 'foxur')
}

const bytesOf = (a: i32, b: i32, c: i32, d: i32): string => {
  const bytes: u8[] = [toU8(a & 255), toU8(b & 255), toU8(c & 255), toU8(d & 255)]
  return String.fromBytes(bytes, 0, 4)
}

const checkUtf8 = (t: Suite): void => {
  const buffer = opened(t, 'ab')
  const isRefused = (text: string): boolean =>
    errorOf(buffer.replace(1, 1, text)) === 'Utf8' && makeBuffer(text).isErr()
  t.ok('a continuation byte alone', isRefused(bytesOf(97, 0x80, 97, 97)))
  t.ok('a character cut short by the end', isRefused(bytesOf(97, 97, 0xe6, 0xbc)))
  t.ok('a character cut short by another', isRefused(bytesOf(0xe6, 0xbc, 97, 97)))
  t.ok('two bytes for an ASCII one', isRefused(bytesOf(0xc1, 0xbf, 97, 97)))
  t.ok('three bytes for a two byte one', isRefused(bytesOf(0xe0, 0x9f, 0xbf, 97)))
  t.ok('four bytes for a three byte one', isRefused(bytesOf(0xf0, 0x8f, 0xbf, 0xbf)))
  t.ok('a surrogate', isRefused(bytesOf(0xed, 0xa0, 0x80, 97)))
  t.ok('a code point past the last', isRefused(bytesOf(0xf4, 0x90, 0x80, 0x80)))
  t.ok('a byte that starts nothing', isRefused(bytesOf(0xf5, 0x80, 0x80, 0x80)))
  t.eqStr('none of them changed it', buffer.text(), 'ab')
  t.eqStr('the last code point is taken', errorOf(buffer.replace(1, 1, bytesOf(0xf4, 0x8f, 0xbf, 0xbf))), 'taken')
  t.eqStr('and the one before the surrogates', errorOf(buffer.replace(1, 1, bytesOf(0xed, 0x9f, 0xbf, 97))), 'taken')
  t.eqStr('and the first of three bytes', errorOf(buffer.replace(1, 1, bytesOf(0xe0, 0xa0, 0x80, 97))), 'taken')
  t.eqStr('and the first of four', errorOf(buffer.replace(1, 1, bytesOf(0xf0, 0x90, 0x80, 0x80))), 'taken')
}

const checkLimits = (t: Suite): void => {
  const isOver = makeBuffer(repeated(120, 1048577))
  t.ok('a text past MAX_BYTES', isOver.isErr() && isOver.error === BufferError.Bytes)
  const full = opened(t, repeated(120, 1048576))
  t.eqI32('one of MAX_BYTES opens', full.length(), MAX_BYTES)
  t.eqStr('one more byte does not fit', errorOf(full.replace(5, 5, 'y')), 'Bytes')
  t.eqStr('nor a copy of one', errorOf(full.copy(5, 0, 1)), 'Bytes')
  t.eqStr('nor has room for one', errorOf(full.room(1, 0)), 'Bytes')
  t.eqStr('one byte for another does', errorOf(full.replace(5, 6, 'y')), 'taken')
  t.eqI32('it is as long', full.length(), MAX_BYTES)
  t.eqI32('and has the byte', full.byteAt(5), 121)

  const isLong = makeBuffer(repeated(10, 50000))
  t.ok('a text past MAX_LINES', isLong.isErr() && isLong.error === BufferError.Lines)
  const lines = opened(t, repeated(10, 49999))
  t.eqI32('one of MAX_LINES opens', lines.lineCount(), MAX_LINES)
  t.eqStr('one more line does not fit', errorOf(lines.replace(7, 7, '\n')), 'Lines')
  t.eqStr('nor a copy of one', errorOf(lines.copy(7, 0, 1)), 'Lines')
  t.eqStr('nor has room for one', errorOf(lines.room(1, 1)), 'Lines')
  t.eqStr('one line for another does', errorOf(lines.replace(7, 8, 'a\n')), 'taken')
  t.eqI32('the last line starts one on', lines.lineStart(49999), 50000)

  t.eqStr('load refuses as makeBuffer does', errorOf(lines.load(repeated(120, 1048577))), 'Bytes')
  t.eqI32('and leaves the text', lines.length(), 50000)
  const loaded = lines.load('a\nb')
  t.eqI32('load answers the lines', loaded.isErr() ? toI32(-1) : loaded.value, 2)
  t.eqStr('it is all of the text', lines.text(), 'a\nb')
  t.ok('and there is no undo to the one before', !lines.canUndo())
}

export const main = (): i32 => {
  const t = new Suite('ui editor text')
  checkModel(t)
  checkArena(t)
  checkRanges(t)
  checkCopies(t)
  checkLines(t)
  checkUtf8(t)
  checkLimits(t)
  return t.done()
}
