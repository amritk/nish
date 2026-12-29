// nish/ui/text: where a text breaks into lines, and what is on each. The widths are
// sums of the advances and kerning that fontTools reads from the fixture font, whose em
// is 2048 units: at a size of 2048 a pixel is a unit.
import { Font, parseFont } from 'nish/font/ttf'
import { Suite } from 'nish/testing'
import { Face, TextLines } from 'nish/ui/text'
import { madeFont, tableAt, write16 } from '../font_made/make'
import { fixture, spell } from './spell'

const EM: f64 = 2048

// The lines of a text in so many units.
const broken = (face: Face, text: string, room: f64, most: i32): string => {
  const lines = new TextLines()
  lines.read(face, text)
  lines.fit(EM, room, most)
  return spell(face.font, lines)
}

const wide = (face: Face, text: string): f64 => {
  const lines = new TextLines()
  lines.read(face, text)
  lines.fit(EM, 2000000000, 0)
  return lines.width
}

const breaks = (t: Suite, face: Face): void => {
  const world = wide(face, 'hello world')
  t.eqStr('a text with room is one line', broken(face, 'hello world', world, 0), 'helloworld')
  t.eqStr('a unit less breaks it at the space', broken(face, 'hello world', world - 1, 0), 'hello|world')
  t.eqStr('spaces after a word do not need room', broken(face, 'hello   hello', wide(face, 'hello'), 0), 'hello|hello')
  t.eqStr('a line breaks as late as it can', broken(face, 'a b c d', wide(face, 'a b c'), 0), 'abc|d')
  t.eqStr('a hyphen in a word ends a line', broken(face, 'well-known', wide(face, 'well-kn'), 0), 'well-|known')
  t.eqStr('a hyphen has to fit', broken(face, 'well-known', wide(face, 'well'), 0), 'well|-|kno|wn')
  t.eqStr('a hyphen before a word does not', broken(face, 'ab -cd', wide(face, 'ab -c'), 0), 'ab|-cd')
  t.eqStr('nor does one of two', broken(face, 'ab--cd', wide(face, 'ab--c'), 0), 'ab--c|d')
  t.eqStr('nor the last of a word', broken(face, 'ab- cd', wide(face, 'ab- c'), 0), 'ab-|cd')
  t.eqStr('a word that is too long breaks where the line ends', broken(face, 'abcdef', wide(face, 'abc'), 0), 'abc|def')
  t.eqStr('one glyph is on a line that is too narrow for it', broken(face, 'abc', 1, 0), 'a|b|c')
  t.eqStr('a line feed ends a line', broken(face, 'a\n\nb', 100000, 0), 'a||b')
  t.eqStr('one at the end adds no line', broken(face, 'a\n', 100000, 0), 'a')
  t.eqStr('a tab is a space', broken(face, 'ab\tcd', wide(face, 'ab'), 0), 'ab|cd')
  t.eqStr('a carriage return before a line feed is a space', broken(face, 'a\r\nb', 100000, 0), 'a|b')
  t.eqStr('no room is as narrow as the longest word', broken(face, 'aaa hello well-known', 0, 0), 'aaa|hello|well-|known')
  t.eqStr('less than none is the same', broken(face, 'aaa hello well-known', -5, 0), 'aaa|hello|well-|known')
  const nought: f64 = 0
  t.eqStr('and so is what is no number', broken(face, 'aaa hello well-known', nought / nought, 0), 'aaa|hello|well-|known')
  t.eqStr('a space in front of a word that does not fit has its own line', broken(face, ' hello', 0, 0), '|hello')
  t.eqStr('a delete shows, and ends no line', broken(face, 'a\u007fb', 0, 0), 'a#b')
  t.eqStr('so does a control character past it', broken(face, 'a\u0085b', 0, 0), 'a#b')
}

// A line of a mebibyte of W is 1.9 thousand million units, close to the most an `i32` has.
const longest = (t: Suite, face: Face): void => {
  const letters: string[] = []
  for (let i: i32 = 0; i < 1048576; i++) {
    letters.push('W')
  }
  const width = wide(face, letters.join(''))
  t.eqBool('a line stops growing at a thousand million units', width >= 1000000000 && width <= 1000065536, true)
}

const cuts = (t: Suite, face: Face): void => {
  const text = 'one two three four'
  t.eqStr('a text that fits is not cut', broken(face, text, wide(face, 'one two'), 3), 'onetwo|three|four')
  t.eqStr('the last line ends in an ellipsis', broken(face, text, wide(face, 'two…'), 2), 'one|two…')
  t.eqStr('which can be within a word', broken(face, text, wide(face, 'one two'), 2), 'onetwo|threef…')
  t.eqStr('a line feed after the last line cuts it too', broken(face, 'one\ntwo', 100000, 1), 'one…')
  t.eqStr('one at the end of it does not', broken(face, 'one\n', 100000, 1), 'one')
  t.eqStr('an ellipsis with no room is alone', broken(face, text, 1, 1), '…')
  t.eqStr('no room is as wide as the ellipsis', broken(face, text, 0, 1), '…')
  const lines = new TextLines()
  lines.read(face, text)
  lines.fit(EM, 0, 1)
  t.eqF64('and as wide as that', lines.width, wide(face, '…'))
  t.eqBool('a cut text says so', lines.isCut, true)
  lines.fit(EM, 100000, 1)
  t.eqBool('and not when it fits after all', lines.isCut, false)
}

const sizes = (t: Suite, face: Face): void => {
  const font = face.font
  const a = font.glyphOf(65)
  const v = font.glyphOf(86)
  const lines = new TextLines()
  t.eqI32('nothing was read', lines.count(), 0)
  lines.fit(16, 100, 0)
  t.eqI32('nor broken', lines.count(), 0)
  lines.read(face, 'AV')
  lines.fit(EM, 100000, 0)
  t.eqBool('the font has kerning for AV', font.kern(a, v) < 0, true)
  t.eqF64('the second glyph is nearer by it', lines.x(1), toF64(font.advance(a) + font.kern(a, v)))
  t.eqF64('and the line is narrower', lines.width, toF64(font.advance(a) + font.kern(a, v) + font.advance(v)))
  t.eqF64('a line is as high as the font says', lines.height, 2400)
  t.eqF64('its baseline is the ascent', lines.baseline, 1900)
  lines.read(face, 'A V')
  lines.fit(16, 5, 0)
  t.eqI32('two lines', lines.count(), 2)
  t.eqF64('at 16 pixels each is 18.75 high', lines.height, 37.5)
  t.eqF64('a line starts at its left', lines.x(1), 0)
  t.eqI32('a line past the last starts after every glyph', lines.start(9), 2)
  t.eqI32('and so does one before the first', lines.start(-1), 2)
  t.eqI32('a glyph past the last is 0', lines.glyph(2), 0)
  t.eqF64('at 0', lines.x(-1), 0)
  lines.fit(0, 100, 0)
  t.eqI32('nothing shows at a size of 0', lines.count(), 0)
  t.eqF64('nor takes room', lines.width + lines.height + lines.size, 0)
  lines.read(face, '')
  lines.fit(16, 100, 0)
  t.eqI32('an empty text has no lines', lines.count(), 0)
  t.eqF64('and no height', lines.height, 0)
}

// The text of these bytes.
const bytes = (face: Face, xs: readonly i32[]): string => {
  const lines = new TextLines()
  lines.open(face)
  for (const b of xs) {
    lines.byte(b)
  }
  lines.close()
  lines.fit(EM, 1000000, 0)
  return spell(face.font, lines)
}

const LONE: readonly i32[] = [65, 0x80, 66]
const SHORT: readonly i32[] = [0xc3, 65]
const ENDED: readonly i32[] = [65, 0xe2, 0x80]
const LONG_TWO: readonly i32[] = [0xc1, 0x81]
const LONG_THREE: readonly i32[] = [0xe0, 0x81, 0x81]
const LONG_FOUR: readonly i32[] = [0xf0, 0x80, 0x81, 0x81]
const HALF: readonly i32[] = [0xed, 0xa0, 0x80, 65]
const PAST: readonly i32[] = [0xf4, 0x90, 0x80, 0x80, 65]
const FIVE: readonly i32[] = [0xf8, 65]
const NO_LEAD: readonly i32[] = [0xf5, 0x80, 0x80, 0x80, 65]
const TWICE: readonly i32[] = [0xc3, 0xc3, 0xa9]

const utf8 = (t: Suite, face: Face, wideFace: Face): void => {
  t.eqStr('one, two and three bytes', broken(face, 'eéü–’', 100000, 0), 'eéü–’')
  t.eqStr('a glyph the font lacks is glyph 0', broken(face, 'aЖb', 100000, 0), 'a#b')
  t.eqStr('four bytes', broken(wideFace, 'A😀', 100000, 0), 'A😀')
  t.eqStr('a byte of no code point', bytes(face, LONE), 'A#B')
  t.eqStr('a code point cut short', bytes(face, SHORT), '#A')
  t.eqStr('one cut short by the end', bytes(face, ENDED), 'A#')
  t.eqStr('one cut short by another', bytes(face, TWICE), '#é')
  t.eqStr('two bytes for a character of one', bytes(face, LONG_TWO), '##')
  t.eqStr('three bytes for it', bytes(face, LONG_THREE), '#')
  t.eqStr('four bytes for it', bytes(face, LONG_FOUR), '#')
  t.eqStr('half of a pair', bytes(face, HALF), '#A')
  t.eqStr('past the last code point', bytes(face, PAST), '#A')
  t.eqStr('a byte that starts none', bytes(face, FIVE), '#A')
  t.eqStr('the first past those that start four', bytes(face, NO_LEAD), '####A')
}

const dots = (t: Suite, face: Face): void => {
  const lines = new TextLines()
  lines.read(face, 'AAAAAAAAAA')
  const { font } = face
  const one = font.advance(font.glyphOf(65))
  const dot = font.advance(font.glyphOf(46))
  lines.fit(toF64(font.unitsPerEm), toF64(one * 2 + dot * 3), 1)
  t.eqStr('a font without an ellipsis gets three dots', spell(font, lines), 'AA###')
  t.eqF64('each as wide as a dot', lines.x(4) - lines.x(3), toF64(dot))
  t.eqF64('a line gap is in the height', lines.lineHeight, toF64(font.ascent - font.descent + font.lineGap))
}

// The height of a line of a font that says how far it reaches over and under its baseline.
const lineOf = (ascent: i32, descent: i32): f64 => {
  const file = madeFont(true, true)
  const hhea = tableAt(file, 'hhea')
  write16(file, hhea + 4, ascent)
  write16(file, hhea + 6, descent)
  write16(file, hhea + 8, 0)
  const read = parseFont(file)
  if (read.isErr()) {
    return -1
  }
  const lines = new TextLines()
  lines.read(new Face(read.value), 'A')
  lines.fit(toF64(read.value.unitsPerEm), 100000, 0)
  return lines.lineHeight
}

// A glyph is 30 units further from the one before it in this font, but not at the start
// of a line.
const starts = (t: Suite, face: Face): void => {
  const font = face.font
  const b = font.glyphOf(66)
  const a = font.glyphOf(65)
  t.eqI32('the font has kerning for BA', font.kern(b, a), 30)
  const lines = new TextLines()
  const em = toF64(font.unitsPerEm)
  lines.read(face, 'BA')
  lines.fit(em, 1, 0)
  t.eqI32('a line for each letter', lines.count(), 2)
  t.eqF64('the second letter starts its line', lines.x(lines.start(1)), 0)
  t.eqF64('neither line is wider than its letter', lines.width, toF64(font.advance(b)))
  // Room for 'BAB', and for an 'A' and the three dots that end a cut line.
  const room = font.advance(a) + 3 * font.advance(font.glyphOf(46))
  lines.read(face, 'BABABAB')
  lines.fit(em, toF64(room), 2)
  t.eqI32('a cut line has its letter and three dots', lines.start(2) - lines.start(1), 4)
  t.eqI32('and the letter is first', lines.glyph(lines.start(1)), a)
}

// The font has no space, so a pair of its glyph 0 and an A is one of a space and an A.
const spaced = (t: Suite): void => {
  const file = madeFont(true, true)
  const pair = tableAt(file, 'kern') + 64
  write16(file, pair, 0)
  write16(file, pair + 2, 1)
  write16(file, pair + 4, 40)
  const made = parseFont(file)
  if (made.isErr()) {
    t.fail('the patched font is read', made.error)
    return
  }
  const font = made.value
  t.eqI32('the font has kerning for a space and an A', font.kern(font.glyphOf(32), font.glyphOf(65)), 40)
  const lines = new TextLines()
  lines.read(new Face(font), 'A B AA-')
  lines.fit(toF64(font.unitsPerEm), 0, 0)
  // 'AA-' is 1650 units wide and 'A B' is 1670, which fits when 'AA-' is measured from
  // the space before it.
  t.eqI32('the longest part is measured from its own start', lines.count(), 3)
}

const reaches = (t: Suite): void => {
  t.eqF64('a line is as high as its font reaches', lineOf(700, -300), 1000)
  t.eqF64('a font that ends over its baseline reaches nothing under it', lineOf(700, 300), 700)
  t.eqF64('one that starts under its baseline reaches nothing over it', lineOf(-700, -300), 300)
}

export const main = (): i32 => {
  const t = new Suite('ui_text_lines')
  const font = fixture()
  const made = parseFont(madeFont(true, true))
  if (font === null || made.isErr()) {
    t.fail('the fonts are read', 'one is not')
    return t.done()
  }
  const face = new Face(font)
  const other = new Face(made.value)
  starts(t, other)
  spaced(t)
  breaks(t, face)
  longest(t, face)
  cuts(t, face)
  sizes(t, face)
  utf8(t, face, other)
  dots(t, other)
  reaches(t)
  return t.done()
}
