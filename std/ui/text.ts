/**
 * `nish/ui/text` — text in a font of your own: which glyphs a text is, where each one
 * goes, and where its lines break.
 *
 *     import { parseFont } from "nish/font/ttf"
 *     import { Face, TextLines } from "nish/ui/text"
 *
 *     export const main = (): i32 => {
 *       const read = readBytesSync("Roboto-Regular.ttf")
 *       if (read.isErr()) {
 *         return 1
 *       }
 *       const font = parseFont(read.value)
 *       if (font.isErr()) {
 *         return 1
 *       }
 *       const face = new Face(font.value)
 *       const lines = new TextLines()
 *       lines.read(face, "The quick brown fox jumps over the lazy dog")
 *       // At 16 pixels, in 120 pixels of room, on at most 2 lines.
 *       lines.fit(16, 120, 2)
 *       console.log(`${lines.count()} lines, ${lines.width} by ${lines.height}`)
 *       return 0
 *     }
 *
 * **In a tree**, a text node of `nish/ui/node` with a `Face` does this by itself:
 * `font` gives it one, and `maxLines` limits its lines.
 *
 * **What it can write.** Text goes from left to right, one glyph for each code
 * point, with the kerning of the font. There are no ligatures, no accents that
 * combine, no right-to-left text and no script whose letters change with their
 * neighbours. A code point the font lacks shows glyph 0, which is a box in most
 * fonts.
 *
 * **Where a line ends.** A line breaks at a line feed, after spaces and after a
 * hyphen within a word, as late as it can. A word that is longer than the line
 * breaks where the line ends.
 */
import { Font } from "../font/ttf"
import { GlyphAtlas, none } from "./atlas"

// How many sizes of a font have their glyphs kept. Each is a bitmap of a mebibyte.
const SIZES: i32 = 8

const LINE_FEED: i32 = 10
const SPACE: i32 = 32
const HYPHEN: i32 = 45
const DOT: i32 = 46
const TRUE_HYPHEN: i32 = 0x2010
const ELLIPSIS: i32 = 0x2026
// What a byte that is no part of a code point shows.
const REPLACEMENT: i32 = 0xfffd

// The glyph of a line feed, which has none.
const NO_GLYPH: i32 = -1

// More frames than there are.
const FRAMES: i32 = 1000000000

// Where a line stops growing, in units of the font: far wider than any screen.
const WIDEST: i32 = 1000000000
// More than one number of a font can move a glyph, either way. Only the kerning of a font
// with several tables that name the same pair adds up to more, and it is then left out.
const FARTHEST: i32 = 65536
// Lower than a font can go under its baseline.
const DEEPEST: i32 = -65536
// In units of the font. A box as wide as its text, less its padding, can come out
// a hair narrower than the text.
const SLACK: f64 = 0.01

const isSpace = (code: i32): boolean => code <= SPACE && code !== LINE_FEED

const isHyphen = (code: i32): boolean => code === HYPHEN || code === TRUE_HYPHEN

const larger = (a: i32, b: i32): i32 => (a > b ? a : b)

const lesser = (a: i32, b: i32): i32 => (a < b ? a : b)

const read = (xs: i32[], i: i32): i32 => (i >= 0 && i < toI32(xs.length) ? xs[i] : 0)

// How far below the baseline a descent reaches: fonts give it as a negative.
const below = (descent: i32): i32 => {
  if (descent < DEEPEST || descent > 0) {
    return 0
  }
  return toI32(0 - toI64(descent))
}

// How far a line reaches after another glyph.
const further = (x: i32, by: i32): i32 => {
  if (by < -FARTHEST || by > FARTHEST) {
    return x
  }
  if (x < 0) {
    return larger(by, 0)
  }
  return x > WIDEST ? WIDEST : x + by
}

/**
 * Adds two counts of bytes, which the sum of two widths would take for a broken kerning past
 * 65536.
 *
 * @internal
 * @param a - A count.
 * @param b - Another.
 * @returns The sum, or a thousand million where it is more, as `further` stops there too.
 */
export const sum = (a: i32, b: i32): i32 => {
  const all = toI64(a) + toI64(b)
  return all > toI64(WIDEST) ? WIDEST : toI32(all)
}

// How many bytes a character is in UTF-8.
const bytesFor = (code: i32): i32 => {
  if (code < 0x80) {
    return 1
  }
  if (code < 0x800) {
    return 2
  }
  return code < 0x10000 ? 3 : 4
}

/**
 * How far apart the lines of a font are at a size. `TextLines` has it only of a text
 * with a character in it, and a text input is as high when it is empty.
 *
 * @param font - the font.
 * @param size - how many pixels an em is.
 * @returns the distance in pixels.
 * @internal
 */
export const lineHeightOf = (font: Font, size: f64): f64 => {
  const { unitsPerEm: upem, ascent, descent, lineGap } = font
  const high = further(further(ascent, below(descent)), lineGap)
  return toF64(high > 0 ? high : upem) * (size / toF64(upem))
}

// The glyph that a text without room ends in, and how many of it.
const mark = (font: Font): i32 => {
  const one = font.glyphOf(ELLIPSIS)
  return one > 0 ? one : font.glyphOf(DOT)
}

const marks = (font: Font): i32 => (font.glyphOf(ELLIPSIS) > 0 ? 1 : 3)

/** A font, with the glyphs of it that were drawn. */
export class Face {
  /** The font. */
  readonly font: Font
  private readonly atlases: GlyphAtlas[] = []
  // The last frame that asked for each of `atlases`.
  private readonly used: i32[] = []
  // The frame that asked last, and how many there were. Each painter counts frames of
  // its own, so only a change of the number says that another one began.
  private asked: i32 = -1
  private clock: i32 = 0

  /**
   * Makes a face without a glyph drawn.
   *
   * @param font - the font, as `parseFont` answers it.
   */
  constructor(font: Font) {
    this.font = font
  }

  /**
   * The glyphs of a size. Those of eight sizes are kept, and another size takes the
   * place of the one that was used the longest ago.
   *
   * @param size - the size, in pixels of the screen.
   * @param frame - a number for the frame that is painted, which only has to differ from
   *   that of the frame before.
   * @returns the atlas, or `null` when this frame uses eight other sizes.
   */
  atlas(size: f64, frame: i32): GlyphAtlas | null {
    if (frame !== this.asked) {
      const past = this.clock
      this.asked = frame
      this.clock = past < FRAMES ? past + 1 : past
    }
    const { atlases, used, clock } = this
    let old: i32 = -1
    let oldFrame = clock
    for (let i: i32 = 0; i < toI32(atlases.length); i++) {
      if (atlases[i].size() === size) {
        if (i < toI32(used.length)) {
          used[i] = clock
        }
        atlases[i].frame = clock
        return atlases[i]
      }
      const last = read(used, i)
      if (last < oldFrame) {
        old = i
        oldFrame = last
      }
    }
    if (toI32(atlases.length) < SIZES) {
      const made = new GlyphAtlas(this.font, size)
      made.frame = clock
      atlases.push(made)
      used.push(clock)
      return made
    }
    if (old < 0 || old >= toI32(atlases.length) || old >= toI32(used.length)) {
      return null
    }
    used[old] = clock
    const atlas = atlases[old]
    atlas.frame = clock
    atlas.reset(size)
    return atlas
  }
}

/**
 * A text broken into lines. One can be used for one text after another, and keeps
 * its room.
 */
export class TextLines {
  /** How wide the widest line is, in pixels. */
  width: f64 = 0
  /** How high the lines are together, in pixels. */
  height: f64 = 0
  /** How far under the top the baseline of the first line is, in pixels. */
  baseline: f64 = 0
  /** How far each line is under the one before, in pixels. */
  lineHeight: f64 = 0
  /** The size of the font it was last broken for, in pixels, or 0 when nothing shows. */
  size: f64 = 0
  /** The font of the text. */
  face: Face | null = null
  // The text as it came, which tells a node that it is still the one it wants.
  private readonly bytes: u8[] = []
  // The text: for each code point its number, its glyph, how wide that is and what the
  // kerning adds between it and the one before.
  private readonly codes: i32[] = []
  private readonly glyphs: i32[] = []
  private readonly wides: i32[] = []
  private readonly gaps: i32[] = []
  // The glyphs with ink on every line, and how far right of the line's start each one
  // is, in units of the font.
  private readonly shown: i32[] = []
  private readonly rights: i32[] = []
  // For each line, the first of its glyphs.
  private readonly starts: i32[] = []
  private pixels: f64 = 0
  // How far right of its line's start the place that `seek` found is, in pixels.
  /** @internal */
  atX: f64 = 0
  // The widest line, in units of the font.
  private widest: i32 = 0
  // What `line` found: one more than the last code point that shows, and how wide the
  // line is up to there.
  private stop: i32 = 0
  private wide: i32 = 0
  // One bit for each byte of a code point that is still to come, and what it is so far.
  private more: i32 = 0
  private code: i32 = 0
  private least: i32 = 0
  // The place in the text that `seek` found: the byte it is before, its line, the first
  // and the last place a cursor can have on that line, and how many lines a cursor can be
  // on. That counts the empty one after a line feed that ends the text, which `count` does
  // not.
  /** @internal */
  atByte: i32 = 0
  /** @internal */
  atRow: i32 = 0
  /** @internal */
  rowFrom: i32 = 0
  /** @internal */
  rowTo: i32 = 0
  /** @internal */
  rows: i32 = 1
  /** Whether the text did not fit in the lines there may be, and ends in an ellipsis. */
  isCut: boolean = false

  /**
   * Takes a text. `fit` then breaks it into lines.
   *
   * @param face - the font.
   * @param text - the text, in UTF-8. A byte that is no part of a code point shows as
   *   U+FFFD. A line feed ends a line, and any other control character under U+0020
   *   counts as a space. A space at the start of a line stays there, so a word that
   *   does not fit after it goes to the next line and leaves that one empty.
   */
  read(face: Face, text: string): void {
    this.open(face)
    for (let i: i32 = 0; i < toI32(text.length); i++) {
      this.byte(toI32(text.charCodeAt(i)))
    }
    this.close()
  }

  /** @internal */
  open(face: Face): void {
    this.face = face
    this.more = 0
    const { bytes } = this
    while (bytes.length > 0) {
      bytes.pop()
    }
    none(this.codes)
    none(this.glyphs)
    none(this.wides)
    none(this.gaps)
    this.drop()
  }

  /** @internal */
  byte(b: i32): void {
    this.bytes.push(toU8(b & 255))
    if (this.more > 0) {
      if (b >= 0x80 && b < 0xc0) {
        this.code = ((this.code & 0x1ffff) << 6) | (b & 63)
        this.more = this.more >> 1
        if (this.more === 0) {
          const { code, least } = this
          // Longer than it has to be, half of a pair, or past the last one.
          const isBad = code < least || (code >= 0xd800 && code < 0xe000) || code > 0x10ffff
          this.add(isBad ? REPLACEMENT : code)
        }
        return
      }
      this.more = 0
      this.add(REPLACEMENT)
    }
    if (b < 0x80) {
      this.add(b)
    } else if (b >= 0xc2 && b < 0xe0) {
      this.expect(b & 31, 1, 0x80)
    } else if (b >= 0xe0 && b < 0xf0) {
      this.expect(b & 15, 3, 0x800)
    } else if (b >= 0xf0 && b < 0xf5) {
      this.expect(b & 7, 7, 0x10000)
    } else {
      this.add(REPLACEMENT)
    }
  }

  // Whether the text that is held has this font and this many bytes.
  /** @internal */
  isFor(face: Face, count: i32): boolean {
    const held = this.face
    return held !== null && held === face && toI32(this.bytes.length) === count
  }

  /** @internal */
  held(i: i32): u8 {
    const { bytes } = this
    return i >= 0 && i < toI32(bytes.length) ? bytes[i] : 0
  }

  // How far a glyph can stick out of its line and still show: half the size.
  /** @internal */
  overhang(): f64 {
    return this.size / 2
  }

  /** @internal */
  close(): void {
    if (this.more > 0) {
      this.more = 0
      this.add(REPLACEMENT)
    }
  }

  /**
   * Breaks the text into lines.
   *
   * @param size - the size of the font, in pixels. Nothing shows at 0 or below.
   * @param room - how wide a line can be, in pixels. At 0 or below, lines are as narrow
   *   as they can be without breaking a word, or as the ellipsis when `most` limits
   *   them.
   * @param most - how many lines there can be, or 0 for as many as it takes. When the
   *   text needs more, the last one ends in an ellipsis: U+2026, or three dots in a
   *   font without it.
   */
  fit(size: f64, room: f64, most: i32): void {
    this.drop()
    const face = this.face
    const count = toI32(this.codes.length)
    if (face === null || !(size > 0) || count < 1) {
      return
    }
    const font = face.font
    const { unitsPerEm: upem, ascent } = font
    const scale = size / toF64(upem)
    this.pixels = scale
    this.size = size
    this.lineHeight = lineHeightOf(font, size)
    this.baseline = toF64(larger(ascent, 0)) * scale
    const limit = room > 0 ? room / scale + SLACK : toF64(this.narrowest(font, most))
    const { starts } = this
    let at: i32 = 0
    while (at < count) {
      const next = this.line(at, limit)
      if (most > 0 && toI32(starts.length) >= most - 1 && next < count) {
        this.cut(font, at, limit)
        break
      }
      this.show(at)
      at = next
    }
    this.width = toF64(this.widest) * scale
    this.height = toF64(this.count()) * this.lineHeight
  }

  /**
   * How many lines there are.
   *
   * @returns the lines, which are 0 for an empty text and before `fit`.
   */
  count(): i32 {
    return toI32(this.starts.length)
  }

  /**
   * Where the glyphs of a line start.
   *
   * @param line - the line, from 0. One past the last answers how many glyphs there are.
   * @returns the first glyph of the line. Its last is before the first of the next.
   */
  start(line: i32): i32 {
    const { starts, shown } = this
    return line >= 0 && line < toI32(starts.length) ? starts[line] : toI32(shown.length)
  }

  /**
   * A glyph that shows. The spaces are left out.
   *
   * @param i - the glyph, from 0, line after line.
   * @returns the number the font has for it.
   */
  glyph(i: i32): i32 {
    return read(this.shown, i)
  }

  /**
   * Where a glyph goes.
   *
   * @param i - the glyph, from 0, line after line.
   * @returns how far right of the start of its line its origin is, in pixels.
   */
  x(i: i32): f64 {
    return toF64(read(this.rights, i)) * this.pixels
  }

  /**
   * Finds a place a cursor can have, after `fit`, and writes it to `atByte` and the
   * fields beside it. A line that goes on because the next word did not fit ends
   * before its last character, because the place after that is the next line's first.
   *
   * It keeps nothing for `fit` to fill, so a text without a cursor costs no more. The
   * bytes are counted as the characters are now written, so the text has to be one
   * without a byte that shows as U+FFFD.
   *
   * @param room - what `fit` had.
   * @param byte - the byte the place is before, or -1 to look for a point.
   * @param row - the line of the point, which is moved to the nearest there is.
   * @param x - how far right of the line's start the point is, in pixels.
   * @internal
   */
  seek(room: f64, byte: i32, row: i32, x: f64): void {
    const { codes, face } = this
    const count = toI32(codes.length)
    const isOpen = count < 1 || read(codes, count - 1) === LINE_FEED
    this.rows = sum(this.count(), isOpen ? 1 : 0)
    this.atByte = 0
    this.atRow = 0
    this.atX = 0
    this.rowFrom = 0
    this.rowTo = 0
    // A size that is not a number has no rows either.
    const isSized = this.size > 0
    if (face === null || !isSized || count < 1) {
      return
    }
    const limit = room > 0 ? room / this.pixels + SLACK : toF64(this.narrowest(face.font, 0))
    let at: i32 = 0
    let from: i32 = 0
    let line: i32 = 0
    while (at < count) {
      const next = this.line(at, limit)
      const to = sum(from, this.bytesOf(at, next))
      const isLast = next >= count && !isOpen
      if (byte >= 0 ? byte < to || isLast : row <= line || isLast) {
        this.atRow = line
        // The character that breaks the row stays on it, and the cursor goes before that one.
        const end = !isLast && next > 0 ? next - 1 : next
        this.place(at, end, from, byte, x)
        return
      }
      at = next
      from = to
      line = sum(line, 1)
    }
    this.atByte = from
    this.atRow = line
    this.rowFrom = from
    this.rowTo = from
  }

  // Finds the place on the line of the code points `at` up to `end`, which starts at
  // byte `from`.
  private place(at: i32, end: i32, from: i32, byte: i32, x: f64): void {
    const { codes, pixels } = this
    let here = from
    let pen: i32 = 0
    let isFound = false
    this.rowFrom = from
    this.atByte = from
    for (let i = larger(at, 0); i < end && i < toI32(codes.length); i++) {
      const next = this.after(pen, i, i === at)
      const isBefore = byte >= 0 ? here >= byte : x < (toF64(pen) + toF64(next)) * 0.5 * pixels
      if (isBefore && !isFound) {
        isFound = true
        this.atByte = here
        this.atX = toF64(pen) * pixels
      }
      here = sum(here, bytesFor(read(codes, i)))
      pen = next
    }
    this.rowTo = here
    if (!isFound) {
      this.atByte = here
      this.atX = toF64(pen) * pixels
    }
  }

  // How many bytes the code points `at` up to `end` are.
  private bytesOf(at: i32, end: i32): i32 {
    const { codes } = this
    let n: i32 = 0
    for (let i = larger(at, 0); i < end && i < toI32(codes.length); i++) {
      n = sum(n, bytesFor(read(codes, i)))
    }
    return n
  }

  private expect(code: i32, more: i32, least: i32): void {
    this.code = code
    this.more = more
    this.least = least
  }

  private add(code: i32): void {
    const { face, codes, glyphs, wides, gaps } = this
    if (face === null) {
      return
    }
    const font = face.font
    // A control character under U+0020 is as wide as a space.
    const glyph = code === LINE_FEED ? NO_GLYPH : font.glyphOf(code < SPACE ? SPACE : code)
    const last = toI32(glyphs.length) - 1
    const before = last >= 0 ? glyphs[last] : NO_GLYPH
    gaps.push(before >= 0 && glyph >= 0 ? font.kern(before, glyph) : 0)
    wides.push(glyph >= 0 ? font.advance(glyph) : 0)
    glyphs.push(glyph)
    codes.push(code)
  }

  private drop(): void {
    none(this.shown)
    none(this.rights)
    none(this.starts)
    this.widest = 0
    this.width = 0
    this.height = 0
    this.baseline = 0
    this.lineHeight = 0
    this.size = 0
    this.isCut = false
  }

  // Whether a line can end after a hyphen: one that is within a word, and not one of
  // several.
  private breaks(i: i32): boolean {
    const codes = this.codes
    if (i < 1 || i >= toI32(codes.length) || !isHyphen(codes[i])) {
      return false
    }
    const before = codes[i - 1]
    const after = read(codes, i + 1)
    return before > SPACE && !isHyphen(before) && after > SPACE && !isHyphen(after)
  }

  // Where the pen is after a code point, in units of the font. The first of a line has
  // nothing before it to kern with.
  private after(x: i32, i: i32, isFirst: boolean): i32 {
    const { wides, gaps } = this
    return further(further(x, isFirst ? 0 : read(gaps, i)), read(wides, i))
  }

  // Finds the line that starts at a code point, and answers where the next one does.
  private line(from: i32, limit: f64): i32 {
    const { codes } = this
    const count = toI32(codes.length)
    let x: i32 = 0
    // The last place it can end.
    let next: i32 = -1
    let nextStop: i32 = 0
    let nextWide: i32 = 0
    this.stop = from
    this.wide = 0
    for (let i = larger(from, 0); i < count; i++) {
      const code = read(codes, i)
      if (code === LINE_FEED) {
        return i + 1
      }
      const to = this.after(x, i, i === from)
      if (isSpace(code)) {
        // Spaces at the end of a line stick out of it.
        x = to
        next = i + 1
        nextStop = this.stop
        nextWide = this.wide
        continue
      }
      if (toF64(to) > limit && i > from) {
        if (next < 0) {
          return i
        }
        this.stop = nextStop
        this.wide = nextWide
        return next
      }
      x = to
      this.stop = i + 1
      this.wide = x
      if (this.breaks(i)) {
        next = i + 1
        nextStop = i + 1
        nextWide = x
      }
    }
    return count
  }

  // How wide the longest part is that does not break, in units of the font.
  private narrowest(font: Font, most: i32): i32 {
    const { codes } = this
    let widest: i32 = 0
    let x: i32 = 0
    let isFirst = true
    for (let i: i32 = 0; i < toI32(codes.length); i++) {
      const code = codes[i]
      if (code <= SPACE) {
        x = 0
        isFirst = true
        continue
      }
      x = this.after(x, i, isFirst)
      widest = larger(widest, x)
      isFirst = this.breaks(i)
      if (isFirst) {
        x = 0
      }
    }
    return most > 0 ? lesser(widest, this.tail(font)) : widest
  }

  // How wide the ellipsis is, in units of the font.
  private tail(font: Font): i32 {
    const wide = font.advance(mark(font))
    let x: i32 = 0
    for (let i: i32 = 0; i < marks(font); i++) {
      x = further(x, wide)
    }
    return x
  }

  // Adds the line that `line` found.
  private show(from: i32): void {
    const { codes, glyphs, wides, gaps, starts, shown, rights, stop } = this
    starts.push(toI32(shown.length))
    let x: i32 = 0
    for (let i = larger(from, 0); i < stop && i < toI32(codes.length); i++) {
      x = further(x, i > from ? read(gaps, i) : 0)
      if (read(codes, i) > SPACE) {
        shown.push(read(glyphs, i))
        rights.push(x)
      }
      x = further(x, read(wides, i))
    }
    this.widest = larger(this.widest, this.wide)
  }

  // Adds the last line there may be, with as much of the text as fits before the
  // ellipsis.
  private cut(font: Font, from: i32, limit: f64): void {
    const { codes, shown, rights } = this
    const tail = this.tail(font)
    let x: i32 = 0
    this.stop = from
    this.wide = 0
    for (let i = larger(from, 0); i < toI32(codes.length); i++) {
      const code = read(codes, i)
      const to = this.after(x, i, i === from)
      if (code === LINE_FEED || toF64(further(to, tail)) > limit) {
        break
      }
      x = to
      if (code > SPACE) {
        this.stop = i + 1
        this.wide = x
      }
    }
    this.show(from)
    const glyph = mark(font)
    let at = this.wide
    for (let i: i32 = 0; i < marks(font); i++) {
      shown.push(glyph)
      rights.push(at)
      at = further(at, font.advance(glyph))
    }
    this.widest = larger(this.widest, at)
    this.isCut = true
  }
}
