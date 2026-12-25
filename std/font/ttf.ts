/**
 * nish/font/ttf — reads a TrueType font: which glyph shows a character, how far
 * it moves the pen, how a pair is kerned, and the outline of each glyph.
 *
 * ```ts
 * import { parseFont } from "nish/font/ttf"
 *
 * export const main = (): i32 => {
 *   const read = readBytesSync("Roboto-Regular.ttf")
 *   if (read.isErr()) {
 *     console.log("no such font")
 *     return 1
 *   }
 *   const parsed = parseFont(read.value)
 *   if (parsed.isErr()) {
 *     console.log(parsed.error)
 *     return 1
 *   }
 *   const font = parsed.value
 *   const a = font.glyphOf(65)
 *   const v = font.glyphOf(86)
 *   // The width of "AV" in font units: `unitsPerEm` of them make the font size.
 *   console.log(font.advance(a) + font.kern(a, v) + font.advance(v))
 *   return 0
 * }
 * ```
 *
 * **What is read.** The outlines (`glyf`, `loca`), composite glyphs and their
 * transforms included; the metrics (`head`, `hhea`, `maxp`, `hmtx`); the character
 * map (`cmap` formats 4 and 12); and pair kerning, from `GPOS` or, in a font whose
 * `GPOS` has none, from `kern`. Hinting instructions are skipped. A font with
 * PostScript outlines (`CFF`, most `.otf` files) and a collection (`.ttc`) are
 * refused.
 *
 * **What kerning leaves out.** From `GPOS`, the pair lookups (type 2, or type 9 that
 * holds one, formats 1 and 2) of the `kern` feature are read, for the default language
 * of the Latin script, or of `DFLT` in a font without one. Another language, the
 * required feature, and what a pair does beyond the advance of its first glyph are
 * not. From `kern`, the horizontal subtables of format 0 are, and each adds to the
 * ones before it: the bit that says to replace them is not honoured.
 *
 * **It fails closed.** A font is untrusted bytes. Every read is checked against
 * the length of the file, a file above `FONT_MAX_BYTES` is not read, and work that
 * a small file could ask much of has a limit. `parseFont` refuses a table it
 * cannot use with an error that names it, and `outline` refuses a glyph. Nothing
 * here can panic. The record is `docs/security/font.md`.
 *
 * Written from the OpenType specification, version 1.9.1.
 */

/** The largest font `parseFont` reads, in bytes: 64 MiB. */
export const FONT_MAX_BYTES: i32 = 67108864
/** The most points an outline may have, those of its components included. */
export const FONT_MAX_POINTS: i32 = 65536
/** The most components a composite glyph may have, those inside its components included. */
export const FONT_MAX_COMPONENTS: i32 = 256
/** How deep a composite glyph may hold others. */
export const FONT_MAX_DEPTH: i32 = 8

// Past the end of any file that is read, so an offset that does not fit is this.
const FAR: i32 = 100000000
// The most `GPOS` subtables and `kern` subtables a pair is looked up in.
const PAIR_TABLES: i32 = 256
// The most records that are looked at to find them.
const PAIR_STEPS: i32 = 65536

const ON_CURVE: i32 = 1
const X_SHORT: i32 = 2
const Y_SHORT: i32 = 4
const REPEAT: i32 = 8
const X_SAME: i32 = 16
const Y_SAME: i32 = 32

const ARGS_ARE_WORDS: i32 = 1
const ARGS_ARE_XY: i32 = 2
const HAS_SCALE: i32 = 8
const MORE_COMPONENTS: i32 = 32
const HAS_X_AND_Y_SCALE: i32 = 64
const HAS_TWO_BY_TWO: i32 = 128
const SCALED_OFFSET: i32 = 2048

const NONE: f64 = 0
const WHOLE: f64 = 1
// A 2.14 fixed-point number has this for 1.
const F2DOT14: f64 = 16384

// The byte at `at`, or -1 past either end.
const readU8 = (b: u8[], at: i32): i32 => (at >= 0 && at < toI32(b.length) ? toI32(b[at]) : -1)

// The big-endian number at `at`, or -1 when any of it is outside the file.
const readU16 = (b: u8[], at: i32): i32 => {
  if (at < 0 || at >= FAR || at + 1 >= toI32(b.length)) {
    return -1
  }
  return (toI32(b[at]) << 8) | toI32(b[at + 1])
}

const readU32 = (b: u8[], at: i32): i64 => {
  const high = readU16(b, at)
  const low = readU16(b, firstPast(at, 2, 1))
  if (high < 0 || high > 65535 || low < 0 || low > 65535) {
    return -1
  }
  return toI64(high) * 65536 + toI64(low)
}

// A number of 32 bits as an offset or a count: -1 outside the file, `FAR` for one too large.
const readOffset = (b: u8[], at: i32): i32 => {
  const v = readU32(b, at)
  return v > toI64(FAR) ? FAR : toI32(v)
}

// What a 16-bit number is when it is signed.
const signed = (v: i32): i32 => {
  if (v < 0 || v > 65535) {
    return 0
  }
  return v >= 32768 ? v - 65536 : v
}

const readS16 = (b: u8[], at: i32): i32 => signed(readU16(b, at))

// A glyph moved by a number of a character map, which goes around at 65536.
const turned = (glyph: i32, by: i32): i32 =>
  glyph < 0 || glyph > 65535 || by < -32768 || by > 32767 ? 0 : (glyph + by) & 65535

// `at + count * size`, or `FAR` when it is not inside any file.
const firstPast = (at: i32, count: i32, size: i32): i32 => {
  if (at < 0 || at > FAR || count < 0 || count > FAR || size < 0 || size > 65536) {
    return FAR
  }
  const to: i64 = toI64(at) + toI64(count) * toI64(size)
  return to <= toI64(FAR) ? toI32(to) : FAR
}

// The first of `count` sorted records whose number is `key` or more, or `count`.
// The number is the first of the record, of 16 bits, or of 32 when `isWide`.
const firstFrom = (b: u8[], at: i32, count: i32, size: i32, key: i64, isWide: boolean): i32 => {
  let low: i32 = 0
  let high: i32 = count
  while (low >= 0 && low < high && low < FAR && high <= FAR) {
    const mid = (low + high) >> 1
    const place = firstPast(at, mid, size)
    const v = isWide ? readU32(b, place) : toI64(readU16(b, place))
    if (v < key && mid >= 0 && mid < FAR) {
      low = mid + 1
    } else {
      high = mid
    }
  }
  return low
}

// Where the range with a glyph is in a coverage or class table of format 2, or -1. A
// range is its first glyph, its last, which the search is by, and a number.
const rangeOf = (b: u8[], at: i32, count: i32, glyph: i32): i32 => {
  const records = firstPast(at, 4, 1)
  const i = firstFrom(b, firstPast(records, 2, 1), count, 6, toI64(glyph), false)
  const range = firstPast(records, i, 6)
  return i < count && readU16(b, range) <= glyph ? range : -1
}

// Where a glyph is in a coverage table, or -1.
const covered = (b: u8[], at: i32, glyph: i32): i32 => {
  const format = readU16(b, at)
  const count = readU16(b, firstPast(at, 2, 1))
  if (format === 1) {
    const records = firstPast(at, 4, 1)
    const i = firstFrom(b, records, count, 2, toI64(glyph), false)
    return i < count && readU16(b, firstPast(records, i, 2)) === glyph ? i : -1
  }
  if (format !== 2) {
    return -1
  }
  const range = rangeOf(b, at, count, glyph)
  const start = readU16(b, range)
  const first = readU16(b, firstPast(range, 4, 1))
  if (start < 0 || start > glyph || glyph > 65535 || first < 0 || first > 65535) {
    return -1
  }
  return first + (glyph - start)
}

// What the pair moves by with one more lookup: at most `PAIR_TABLES` numbers of 16 bits.
const kerned = (sum: i32, by: i32): i32 => toI32(toI64(sum) + toI64(by))

// A number of 2 bits before the point and 14 after it.
const readScale = (b: u8[], at: i32): f64 => toF64(readS16(b, at)) / F2DOT14

// The class of a glyph, which is 0 for one the table does not name.
const classOf = (b: u8[], at: i32, glyph: i32): i32 => {
  const format = readU16(b, at)
  const second = readU16(b, firstPast(at, 2, 1))
  if (format === 1) {
    const count = readU16(b, firstPast(at, 4, 1))
    if (second < 0 || glyph < second || glyph > 65535 || glyph - second >= count) {
      return 0
    }
    return readU16(b, firstPast(firstPast(at, 6, 1), glyph - second, 2))
  }
  if (format !== 2) {
    return 0
  }
  const range = rangeOf(b, at, second, glyph)
  return range < 0 ? 0 : readU16(b, firstPast(range, 4, 1))
}

// The bytes of a point's distance from the one before, from its two flags.
const stepSize = (short: i32, same: i32): i32 => {
  if (short !== 0) {
    return 1
  }
  return same !== 0 ? 0 : 2
}

// The bytes of a value record: 2 for each bit of its format.
const valueSize = (format: i32): integer<0, 16> => {
  let size: i32 = 0
  for (let bit: i32 = 0; bit < 8; bit++) {
    if (((format >> bit) & 1) !== 0 && size >= 0 && size <= 14) {
      size += 2
    }
  }
  return size >= 0 && size <= 16 ? size : 0
}

// How much further the first glyph of a pair moves the pen, from its value record.
const advanceIn = (b: u8[], at: i32, format: i32): i32 =>
  // The placements, bits 1 and 2, are in front of the advance, bit 4.
  (format & 4) === 0 ? 0 : readS16(b, firstPast(at, valueSize(format & 3), 1))

/**
 * The outline of a glyph, in font units with y upwards. One can be lent to
 * `Font.outline` again and again: it keeps its room.
 */
export class Outline {
  /** How many points there are. */
  points: i32 = 0
  /** How many contours there are. Each is closed. */
  contours: i32 = 0
  /** @internal */
  readonly xs: f64[] = []
  /** @internal */
  readonly ys: f64[] = []
  // Bit 1 is set for a point on the curve. The others are the flags of the file.
  /** @internal */
  readonly flags: u8[] = []
  /** @internal */
  readonly ends: i32[] = []
  /** @internal */
  components: i32 = 0

  /** @internal */
  clear(): void {
    this.points = 0
    this.contours = 0
    this.components = 0
  }

  /**
   * Where a point is, from the origin of the glyph to the right.
   *
   * @param i - which point, from 0.
   * @returns the font units, or 0 for a point there is not.
   */
  x(i: i32): f64 {
    const { xs, points } = this
    return i >= 0 && i < points && i < toI32(xs.length) ? xs[i] : NONE
  }

  /**
   * Where a point is, from the baseline upwards.
   *
   * @param i - which point, from 0.
   * @returns the font units, or 0 for a point there is not.
   */
  y(i: i32): f64 {
    const { ys, points } = this
    return i >= 0 && i < points && i < toI32(ys.length) ? ys[i] : NONE
  }

  /**
   * Whether the curve goes through a point. Between two points it does not go
   * through, it goes through the middle.
   *
   * @param i - which point, from 0.
   * @returns `true` for a point on the curve, `false` for a control point of a
   *   quadratic curve and for a point there is not.
   */
  isOn(i: i32): boolean {
    const { flags, points } = this
    return i >= 0 && i < points && i < toI32(flags.length) && (toI32(flags[i]) & ON_CURVE) !== 0
  }

  /**
   * Where a contour ends.
   *
   * @param i - which contour, from 0.
   * @returns the point after its last, or 0 for a contour there is not.
   */
  end(i: i32): i32 {
    const { ends, contours } = this
    return i >= 0 && i < contours && i < toI32(ends.length) ? ends[i] : 0
  }

  // Adds a point at the origin.
  /** @internal */
  point(flags: i32): void {
    const at = this.points
    if (at < 0 || at >= FONT_MAX_POINTS) {
      return
    }
    if (at >= toI32(this.xs.length)) {
      this.xs.push(NONE)
      this.ys.push(NONE)
      this.flags.push(toU8(0))
    }
    if (at < toI32(this.flags.length)) {
      this.flags[at] = toU8(flags)
    }
    this.points = at + 1
  }

  /** @internal */
  flag(i: i32): i32 {
    const { flags } = this
    return i >= 0 && i < toI32(flags.length) ? toI32(flags[i]) : 0
  }

  /** @internal */
  place(i: i32, x: f64, y: f64): void {
    const { xs, ys } = this
    if (i >= 0 && i < toI32(xs.length) && i < toI32(ys.length)) {
      xs[i] = x
      ys[i] = y
    }
  }

  // Ends a contour in front of a point.
  /** @internal */
  close(end: i32): void {
    const at = this.contours
    if (at < 0 || at >= FONT_MAX_POINTS) {
      return
    }
    if (at < toI32(this.ends.length)) {
      this.ends[at] = end
    } else {
      this.ends.push(end)
    }
    this.contours = at + 1
  }
}

/** A font that was read. `parseFont` makes one. */
export class Font {
  // The file, and where its tables are. The bytes are the caller's array, not a
  // copy, so every read below is checked, whatever `parseFont` found.
  private readonly bytes: u8[]
  // Where each subtable with pairs is, and for `GPOS` the lookup it is of.
  private readonly pairs: i32[] = []
  private readonly lookups: i32[] = []

  /** How many font units make the font size. */
  unitsPerEm: i32 = 1000
  /** How far the font reaches above the baseline, in font units. */
  ascent: i32 = 0
  /** How far it reaches below, which is a negative number in most fonts. */
  descent: i32 = 0
  /** The space the font asks for between two lines, in font units. */
  lineGap: i32 = 0
  /** How many glyphs there are. */
  glyphCount: i32 = 0

  private hmtx: i32 = 0
  private wides: i32 = 0
  private loca: i32 = 0
  private glyf: i32 = 0
  private glyfEnd: i32 = 0
  private map: i32 = 0
  private isLong: boolean = false
  private isWideMap: boolean = false
  private isGpos: boolean = false

  /** @internal */
  constructor(bytes: u8[]) {
    this.bytes = bytes
  }

  /**
   * The glyph that shows a character.
   *
   * @param code - the code point.
   * @returns the glyph, or 0, the box a font shows for a character it has not got.
   */
  glyphOf(code: i32): i32 {
    if (code < 0 || code > 1114111) {
      return 0
    }
    const glyph = this.isWideMap ? this.wideGlyph(code) : this.narrowGlyph(code)
    return glyph > 0 && glyph < this.glyphCount ? glyph : 0
  }

  // A format 4 subtable: four arrays of `count` numbers, the ends of the segments,
  // their starts, what to add, and where the glyphs are when they are listed.
  private narrowGlyph(code: i32): i32 {
    const { bytes, map } = this
    if (code < 0 || code > 65535) {
      return 0
    }
    const count = readU16(bytes, firstPast(map, 6, 1)) >> 1
    const ends = firstPast(map, 14, 1)
    const i = firstFrom(bytes, ends, count, 2, toI64(code), false)
    const starts = firstPast(firstPast(ends, 2, 1), count, 2)
    const start = readU16(bytes, firstPast(starts, i, 2))
    if (i >= count || start < 0 || start > code) {
      return 0
    }
    const deltas = firstPast(starts, count, 2)
    const delta = readS16(bytes, firstPast(deltas, i, 2))
    const from = firstPast(firstPast(deltas, count, 2), i, 2)
    const offset = readU16(bytes, from)
    if (offset === 0) {
      return turned(code, delta)
    }
    const listed = readU16(bytes, firstPast(firstPast(from, offset, 1), code - start, 2))
    return listed <= 0 ? 0 : turned(listed, delta)
  }

  // A format 12 subtable: groups of a start, an end and the glyph of the start.
  private wideGlyph(code: i32): i32 {
    const { bytes, map } = this
    const count = readOffset(bytes, firstPast(map, 12, 1))
    const groups = firstPast(map, 16, 1)
    const i = firstFrom(bytes, firstPast(groups, 4, 1), count, 12, toI64(code), true)
    const group = firstPast(groups, i, 12)
    const start = readOffset(bytes, group)
    const glyph = readOffset(bytes, firstPast(group, 8, 1))
    if (i >= count || start < 0 || start > code || glyph < 0) {
      return 0
    }
    return firstPast(glyph, code - start, 1)
  }

  /**
   * How far a glyph moves the pen.
   *
   * @param glyph - the glyph.
   * @returns the font units, or 0 for a glyph there is not.
   */
  advance(glyph: i32): i32 {
    const { wides, glyphCount } = this
    if (glyph < 0 || glyph >= glyphCount || wides < 1) {
      return 0
    }
    // The glyphs after the last with a width of its own are as wide as that one.
    const at = glyph < wides ? glyph : wides - 1
    const wide = readU16(this.bytes, firstPast(this.hmtx, at, 4))
    return wide < 0 ? 0 : wide
  }

  /**
   * How a pair is kerned: what to add to the advance of its first glyph. It is the sum
   * of what each lookup or `kern` subtable says, of which 256 are read, so it can be
   * outside the 16 bits each of them has.
   *
   * @param left - the first glyph.
   * @param right - the glyph after it.
   * @returns the font units, negative to move the two together, and 0 for a pair
   *   the font does not name.
   */
  kern(left: i32, right: i32): i32 {
    const { pairs, lookups, bytes } = this
    if (left < 0 || left > 65535 || right < 0 || right > 65535) {
      return 0
    }
    let sum: i32 = 0
    // In a lookup, the first subtable that has the pair answers.
    let answered: i32 = -1
    for (let i: i32 = 0; i < toI32(pairs.length) && i < toI32(lookups.length); i++) {
      if (lookups[i] === answered) {
        continue
      }
      const at = pairs[i]
      const found = this.isGpos ? pairAt(bytes, at, left, right) : kernAt(bytes, at, left, right)
      if (found !== NO_PAIR) {
        sum = kerned(sum, found)
        answered = lookups[i]
      }
    }
    return sum
  }

  /**
   * Reads the outline of a glyph.
   *
   * @param glyph - the glyph.
   * @param out - what to read it into. What it held is gone.
   * @returns `true`, or an error for a glyph the font has not got, whose data is
   *   malformed, or which is over `FONT_MAX_POINTS`, `FONT_MAX_COMPONENTS` or
   *   `FONT_MAX_DEPTH`. A glyph that shows nothing, such as a space, has no points.
   */
  outline(glyph: i32, out: Outline): Result<boolean, string> {
    out.clear()
    const box = this.record(glyph)
    if (!this.part(glyph, 0, out)) {
      out.clear()
      return Err("font: malformed glyph")
    }
    // The left side bearing says where the outline starts, wherever its points are.
    const bearing = this.bearing(glyph)
    if (out.points > 0 && box >= 0 && bearing !== NO_PAIR) {
      const shift = toF64(bearing) - toF64(readS16(this.bytes, firstPast(box, 2, 1)))
      if (shift !== NONE) {
        for (let i: i32 = 0; i < out.points; i++) {
          out.place(i, out.x(i) + shift, out.y(i))
        }
      }
    }
    return Ok(true)
  }

  private bearing(glyph: i32): i32 {
    const { bytes, hmtx, wides } = this
    if (glyph < 0 || glyph > 65535 || wides < 0 || wides > 65535) {
      return NO_PAIR
    }
    const at =
      glyph < wides
        ? firstPast(firstPast(hmtx, glyph, 4), 2, 1)
        : firstPast(firstPast(hmtx, wides, 4), glyph - wides, 2)
    const v = readU16(bytes, at)
    return v < 0 ? NO_PAIR : signed(v)
  }

  // Where the data of a glyph is, -1 for a glyph without any, and -2 when it is
  // not inside the table.
  private record(glyph: i32): i32 {
    const { glyf, glyfEnd } = this
    const from = this.located(glyph)
    const to = this.located(firstPast(glyph, 1, 1))
    if (from < 0 || to < from || to > glyfEnd || from < glyf) {
      return -2
    }
    return from === to ? -1 : from
  }

  private located(glyph: i32): i32 {
    const { bytes, loca, glyf } = this
    if (glyph < 0 || glyph > this.glyphCount) {
      return -1
    }
    const at = this.isLong
      ? readOffset(bytes, firstPast(loca, glyph, 4))
      : readU16(bytes, firstPast(loca, glyph, 2))
    return at < 0 ? -1 : firstPast(glyf, at, this.isLong ? 1 : 2)
  }

  // Adds the outline of a glyph to `out`. `false` is a malformed one.
  private part(glyph: i32, depth: i32, out: Outline): boolean {
    const at = this.record(glyph)
    if (at < 0) {
      return at === -1
    }
    const end = this.located(firstPast(glyph, 1, 1))
    const count = readU16(this.bytes, at)
    // The number of contours, then the box of the outline.
    const data = firstPast(at, 10, 1)
    if (count < 0 || data > end) {
      return false
    }
    // A negative number of contours is a composite glyph.
    return count < 32768 ? this.simple(data, end, count, out) : this.composite(data, end, depth, out)
  }

  private simple(data: i32, end: i32, count: i32, out: Outline): boolean {
    const { bytes } = this
    const first = out.points
    if (count === 0) {
      return true
    }
    let last: i32 = -1
    for (let i: i32 = 0; i < count; i++) {
      const to = readU16(bytes, firstPast(data, i, 2))
      if (to <= last || to > 65535 || first < 0 || first > FONT_MAX_POINTS) {
        return false
      }
      last = to
      out.close(first + to + 1)
    }
    if (
      last < 0 ||
      last > 65535 ||
      first < 0 ||
      first > FONT_MAX_POINTS ||
      first + last + 1 > FONT_MAX_POINTS
    ) {
      return false
    }
    const total = first + last + 1
    const lengthAt = firstPast(data, count, 2)
    // The instructions are skipped.
    let at: i32 = firstPast(firstPast(lengthAt, 2, 1), readU16(bytes, lengthAt), 1)
    while (out.points < total) {
      if (at >= end) {
        return false
      }
      const flags = readU8(bytes, at)
      at = firstPast(at, 1, 1)
      out.point(flags)
      if ((flags & REPEAT) !== 0) {
        const again = readU8(bytes, at)
        at = firstPast(at, 1, 1)
        for (let i: i32 = 0; i < again && out.points < total; i++) {
          out.point(flags)
        }
      }
    }
    // Each number is the distance from the one before: a byte with its sign in the
    // flags, two bytes, or no bytes for none.
    let x: f64 = 0
    for (let i: i32 = first; i < total; i++) {
      const flags = out.flag(i)
      x += this.step(at, flags & X_SHORT, flags & X_SAME)
      at = firstPast(at, stepSize(flags & X_SHORT, flags & X_SAME), 1)
      out.place(i, x, NONE)
    }
    let y: f64 = 0
    for (let i: i32 = first; i < total; i++) {
      const flags = out.flag(i)
      y += this.step(at, flags & Y_SHORT, flags & Y_SAME)
      at = firstPast(at, stepSize(flags & Y_SHORT, flags & Y_SAME), 1)
      out.place(i, out.x(i), y)
    }
    return at <= end
  }

  private step(at: i32, short: i32, same: i32): f64 {
    const { bytes } = this
    if (short !== 0) {
      const v = toF64(readU8(bytes, at))
      return same !== 0 ? v : -v
    }
    return same !== 0 ? NONE : toF64(readS16(bytes, at))
  }

  private composite(data: i32, end: i32, depth: i32, out: Outline): boolean {
    const { bytes } = this
    const base = out.points
    let at: i32 = data
    let isMore = true
    while (isMore) {
      const flags = readU16(bytes, at)
      const glyph = readU16(bytes, firstPast(at, 2, 1))
      const args = firstPast(at, 4, 1)
      if (depth < 0 || depth >= FONT_MAX_DEPTH || flags < 0 || glyph < 0) {
        return false
      }
      // Every component counts, so that a few glyphs that hold each other cannot
      // ask for a number that doubles at each depth.
      const used = out.components
      if (used < 0 || used >= FONT_MAX_COMPONENTS) {
        return false
      }
      out.components = used + 1
      const isWords = (flags & ARGS_ARE_WORDS) !== 0
      const second = firstPast(args, isWords ? 2 : 1, 1)
      const form = firstPast(args, isWords ? 4 : 2, 1)
      let xx: f64 = WHOLE
      let xy: f64 = NONE
      let yx: f64 = NONE
      let yy: f64 = WHOLE
      let size: i32 = 0
      if ((flags & HAS_SCALE) !== 0) {
        xx = readScale(bytes, form)
        yy = xx
        size = 2
      } else if ((flags & HAS_X_AND_Y_SCALE) !== 0) {
        xx = readScale(bytes, form)
        yy = readScale(bytes, firstPast(form, 2, 1))
        size = 4
      } else if ((flags & HAS_TWO_BY_TWO) !== 0) {
        xx = readScale(bytes, form)
        xy = readScale(bytes, firstPast(form, 2, 1))
        yx = readScale(bytes, firstPast(form, 4, 1))
        yy = readScale(bytes, firstPast(form, 6, 1))
        size = 8
      }
      at = firstPast(form, size, 1)
      if (at > end) {
        return false
      }
      const from = out.points
      if (!this.part(glyph, depth + 1, out)) {
        return false
      }
      const to = out.points
      for (let i: i32 = from; i < to; i++) {
        const x = out.x(i)
        const y = out.y(i)
        out.place(i, x * xx + y * yx, x * xy + y * yy)
      }
      let dx: f64 = NONE
      let dy: f64 = NONE
      if ((flags & ARGS_ARE_XY) !== 0) {
        dx = toF64(isWords ? readS16(bytes, args) : tagByte(readU8(bytes, args)))
        dy = toF64(isWords ? readS16(bytes, second) : tagByte(readU8(bytes, second)))
        if ((flags & SCALED_OFFSET) !== 0) {
          dx *= Math.sqrt(xx * xx + xy * xy)
          dy *= Math.sqrt(yx * yx + yy * yy)
        }
      } else {
        // A point of what was added before, and the point of this one to put on it.
        const one = firstPast(base, isWords ? readU16(bytes, args) : readU8(bytes, args), 1)
        const other = firstPast(from, isWords ? readU16(bytes, second) : readU8(bytes, second), 1)
        if (one >= from || other >= to) {
          return false
        }
        dx = out.x(one) - out.x(other)
        dy = out.y(one) - out.y(other)
      }
      for (let i: i32 = from; i < to; i++) {
        out.place(i, out.x(i) + dx, out.y(i) + dy)
      }
      isMore = (flags & MORE_COMPONENTS) !== 0
    }
    return true
  }

  // Finds the tables and checks them. The text says what is wrong, and is empty
  // when nothing is.
  /** @internal */
  open(): string {
    const { bytes } = this
    const head = this.table("head", 54)
    const hhea = this.table("hhea", 36)
    const maxp = this.table("maxp", 6)
    if (head === null || hhea === null || maxp === null) {
      return "font: no usable head, hhea or maxp table"
    }
    this.unitsPerEm = readU16(bytes, firstPast(head.at, 18, 1))
    if (this.unitsPerEm < 16 || this.unitsPerEm > 16384) {
      return "font: bad unitsPerEm in head"
    }
    const format = readU16(bytes, firstPast(head.at, 50, 1))
    if (format !== 0 && format !== 1) {
      return "font: bad indexToLocFormat in head"
    }
    this.isLong = format === 1
    this.ascent = readS16(bytes, firstPast(hhea.at, 4, 1))
    this.descent = readS16(bytes, firstPast(hhea.at, 6, 1))
    this.lineGap = readS16(bytes, firstPast(hhea.at, 8, 1))
    this.wides = readU16(bytes, firstPast(hhea.at, 34, 1))
    this.glyphCount = readU16(bytes, firstPast(maxp.at, 4, 1))
    const { wides, glyphCount } = this
    if (glyphCount < 1 || wides < 1 || wides > glyphCount) {
      return "font: bad number of glyphs in maxp or hhea"
    }
    const hmtx = this.table("hmtx", firstPast(0, wides, 4))
    if (hmtx === null) {
      return "font: no usable hmtx table"
    }
    this.hmtx = hmtx.at
    const loca = this.table("loca", firstPast(0, firstPast(glyphCount, 1, 1), this.isLong ? 4 : 2))
    const glyf = this.table("glyf", 0)
    if (loca === null || glyf === null) {
      return "font: no usable loca or glyf table"
    }
    this.loca = loca.at
    this.glyf = glyf.at
    this.glyfEnd = firstPast(glyf.at, glyf.size, 1)
    if (!this.openMap()) {
      return "font: no usable cmap table"
    }
    if (!this.openGpos()) {
      return "font: malformed GPOS table"
    }
    if (!this.isGpos && !this.openKern()) {
      return "font: malformed kern table"
    }
    return ""
  }

  // A table that is inside the file and has `least` bytes.
  private table(tag: string, least: i32): Table | null {
    const { bytes } = this
    const entry = this.entry(tag)
    const at = readOffset(bytes, firstPast(entry, 8, 1))
    const size = readOffset(bytes, firstPast(entry, 12, 1))
    if (entry < 0 || at < 0 || size < 0 || size < least || firstPast(at, size, 1) > toI32(bytes.length)) {
      return null
    }
    return new Table(at, size)
  }

  private openMap(): boolean {
    const { bytes } = this
    const cmap = this.table("cmap", 4)
    if (cmap === null) {
      return false
    }
    const count = readU16(bytes, firstPast(cmap.at, 2, 1))
    const end = firstPast(cmap.at, cmap.size, 1)
    let best: i32 = 0
    for (let i: i32 = 0; i < count; i++) {
      const record = firstPast(firstPast(cmap.at, 4, 1), i, 8)
      const platform = readU16(bytes, record)
      const encoding = readU16(bytes, firstPast(record, 2, 1))
      // Unicode, or Windows with either of its Unicode encodings.
      if (platform !== 0 && !(platform === 3 && (encoding === 1 || encoding === 10))) {
        continue
      }
      const at = firstPast(cmap.at, readOffset(bytes, firstPast(record, 4, 1)), 1)
      const format = readU16(bytes, at)
      if (format === 12 && best < 2) {
        const groups = readOffset(bytes, firstPast(at, 12, 1))
        if (groups < 0 || firstPast(firstPast(at, 16, 1), groups, 12) > end) {
          return false
        }
        best = 2
        this.map = at
      } else if (format === 4 && best < 1) {
        const doubled = readU16(bytes, firstPast(at, 6, 1))
        if (doubled < 2 || (doubled & 1) !== 0 || firstPast(firstPast(at, 16, 1), doubled, 4) > end) {
          return false
        }
        best = 1
        this.map = at
      }
    }
    this.isWideMap = best === 2
    return best > 0
  }

  private openGpos(): boolean {
    const { bytes } = this
    if (this.entry("GPOS") < 0) {
      return true
    }
    const gpos = this.table("GPOS", 10)
    if (gpos === null || readU16(bytes, gpos.at) !== 1) {
      return false
    }
    const scripts = firstPast(gpos.at, readU16(bytes, firstPast(gpos.at, 4, 1)), 1)
    const features = firstPast(gpos.at, readU16(bytes, firstPast(gpos.at, 6, 1)), 1)
    const lookups = firstPast(gpos.at, readU16(bytes, firstPast(gpos.at, 8, 1)), 1)
    const language = this.language(scripts)
    if (language === 0) {
      return true
    }
    const count = readU16(bytes, firstPast(language, 4, 1))
    if (count < 0) {
      return false
    }
    let steps: i32 = 0
    for (let i: i32 = 0; i < count; i++) {
      const record = firstPast(
        firstPast(features, 2, 1),
        readU16(bytes, firstPast(firstPast(language, 6, 1), i, 2)),
        6
      )
      if (!isTagged(bytes, record, "kern")) {
        continue
      }
      const feature = firstPast(features, readU16(bytes, firstPast(record, 4, 1)), 1)
      const size = readU16(bytes, firstPast(feature, 2, 1))
      if (size < 0) {
        return false
      }
      for (let k: i32 = 0; k < size; k++) {
        if (steps < 0 || steps >= PAIR_STEPS) {
          return false
        }
        steps++
        const lookup = readU16(bytes, firstPast(firstPast(feature, 4, 1), k, 2))
        if (this.lookups.indexOf(lookup) >= 0) {
          continue
        }
        if (!this.openLookup(lookups, lookup)) {
          return false
        }
      }
    }
    return true
  }

  // The default language of the Latin script, or of the script for all the others.
  // 0 is a font that has neither.
  private language(scripts: i32): i32 {
    const { bytes } = this
    const count = readU16(bytes, scripts)
    let found: i32 = 0
    for (let i: i32 = 0; i < count; i++) {
      const record = firstPast(firstPast(scripts, 2, 1), i, 6)
      const isLatin = isTagged(bytes, record, "latn")
      if (!isLatin && !isTagged(bytes, record, "DFLT")) {
        continue
      }
      const script = firstPast(scripts, readU16(bytes, firstPast(record, 4, 1)), 1)
      const offset = readU16(bytes, script)
      if (offset > 0) {
        found = firstPast(script, offset, 1)
        if (isLatin) {
          return found
        }
      }
    }
    return found
  }

  private openLookup(list: i32, index: i32): boolean {
    const { bytes, pairs } = this
    const at = firstPast(list, readU16(bytes, firstPast(firstPast(list, 2, 1), index, 2)), 1)
    const kind = readU16(bytes, at)
    const count = readU16(bytes, firstPast(at, 4, 1))
    if (kind < 0 || count < 0) {
      return false
    }
    // Pairs, or an extension, whose subtables say what they are.
    if (kind !== 2 && kind !== 9) {
      return true
    }
    for (let i: i32 = 0; i < count; i++) {
      let sub: i32 = firstPast(at, readU16(bytes, firstPast(firstPast(at, 6, 1), i, 2)), 1)
      if (kind === 9) {
        if (readU16(bytes, firstPast(sub, 2, 1)) !== 2) {
          return readU16(bytes, sub) === 1
        }
        sub = firstPast(sub, readOffset(bytes, firstPast(sub, 4, 1)), 1)
      }
      if (!pairFits(bytes, sub) || toI32(pairs.length) >= PAIR_TABLES) {
        return false
      }
      pairs.push(sub)
      this.lookups.push(index)
      this.isGpos = true
    }
    return true
  }

  private openKern(): boolean {
    const { bytes, pairs } = this
    if (this.entry("kern") < 0) {
      return true
    }
    const kern = this.table("kern", 4)
    if (kern === null) {
      return false
    }
    // Version 1 is Apple's, with other headers. Its pairs are not read.
    if (readU16(bytes, kern.at) !== 0) {
      return true
    }
    const count = readU16(bytes, firstPast(kern.at, 2, 1))
    const end = firstPast(kern.at, kern.size, 1)
    let at: i32 = firstPast(kern.at, 4, 1)
    for (let i: i32 = 0; i < count; i++) {
      const size = readU16(bytes, firstPast(at, 2, 1))
      const coverage = readU16(bytes, firstPast(at, 4, 1))
      if (size < 6 || coverage < 0 || i >= PAIR_TABLES) {
        return false
      }
      // Format 0, horizontal, and neither a minimum nor across the line.
      if (coverage >> 8 === 0 && (coverage & 7) === 1) {
        const records = readU16(bytes, firstPast(at, 6, 1))
        if (records < 0 || firstPast(firstPast(at, 14, 1), records, 6) > end) {
          return false
        }
        pairs.push(at)
        this.lookups.push(i)
      }
      at = firstPast(at, size, 1)
    }
    return true
  }

  // Where the entry of a table is in the list of them, or -1.
  private entry(tag: string): i32 {
    const { bytes } = this
    const count = readU16(bytes, 4)
    for (let i: i32 = 0; i < count; i++) {
      const at = firstPast(12, i, 16)
      if (isTagged(bytes, at, tag)) {
        return at
      }
    }
    return -1
  }
}

// Where a table is in the file.
class Table {
  readonly at: i32
  readonly size: i32

  constructor(at: i32, size: i32) {
    this.at = at
    this.size = size
  }
}

// No value of 16 bits is this.
const NO_PAIR: i32 = 100000

const tagByte = (v: i32): i32 => (v >= 128 && v <= 255 ? v - 256 : v)

const isTagged = (b: u8[], at: i32, tag: string): boolean => {
  if (toI32(tag.length) !== 4) {
    return false
  }
  for (let i: i32 = 0; i < 4; i++) {
    if (readU8(b, firstPast(at, i, 1)) !== toI32(tag.charCodeAt(i))) {
      return false
    }
  }
  return true
}

// The bytes of the two value records that a subtable of pairs has for each pair.
const valuesSize = (b: u8[], at: i32): i32 =>
  firstPast(valueSize(readU16(b, firstPast(at, 4, 1))), valueSize(readU16(b, firstPast(at, 6, 1))), 1)

// Whether a subtable of pairs is one that `pairAt` reads, all its header is in
// the file, and so are the records that its counts name.
const pairFits = (b: u8[], at: i32): boolean => {
  const format = readU16(b, at)
  const values = valuesSize(b, at)
  const length = toI32(b.length)
  if (format === 1) {
    const sets = readU16(b, firstPast(at, 8, 1))
    return sets >= 0 && firstPast(firstPast(at, 10, 1), sets, 2) <= length
  }
  const rows = readU16(b, firstPast(at, 12, 1))
  const columns = readU16(b, firstPast(at, 14, 1))
  if (format !== 2 || rows < 0 || columns < 0) {
    return false
  }
  return firstPast(firstPast(at, 16, 1), rows, firstPast(0, columns, values)) <= length
}

// What a `GPOS` subtable adds to a pair, or `NO_PAIR`.
const pairAt = (b: u8[], at: i32, left: i32, right: i32): i32 => {
  const index = covered(b, firstPast(at, readU16(b, firstPast(at, 2, 1)), 1), left)
  if (index < 0) {
    return NO_PAIR
  }
  const format = readU16(b, firstPast(at, 4, 1))
  const values = valuesSize(b, at)
  if (readU16(b, at) === 1) {
    if (index >= readU16(b, firstPast(at, 8, 1))) {
      return NO_PAIR
    }
    const pairs = firstPast(at, readU16(b, firstPast(firstPast(at, 10, 1), index, 2)), 1)
    const count = readU16(b, pairs)
    const records = firstPast(pairs, 2, 1)
    const size = firstPast(values, 2, 1)
    const i = firstFrom(b, records, count, size, toI64(right), false)
    const record = firstPast(records, i, size)
    if (i >= count || readU16(b, record) !== right) {
      return NO_PAIR
    }
    return advanceIn(b, firstPast(record, 2, 1), format)
  }
  const row = classOf(b, firstPast(at, readU16(b, firstPast(at, 8, 1)), 1), left)
  const column = classOf(b, firstPast(at, readU16(b, firstPast(at, 10, 1)), 1), right)
  const columns = readU16(b, firstPast(at, 14, 1))
  if (row < 0 || row >= readU16(b, firstPast(at, 12, 1)) || column < 0 || column >= columns) {
    return NO_PAIR
  }
  const rowAt = firstPast(firstPast(at, 16, 1), row, firstPast(0, columns, values))
  return advanceIn(b, firstPast(rowAt, column, values), format)
}

// What a `kern` subtable adds to a pair, or `NO_PAIR`.
const kernAt = (b: u8[], at: i32, left: i32, right: i32): i32 => {
  if (left < 0 || left > 65535 || right < 0 || right > 65535) {
    return NO_PAIR
  }
  const count = readU16(b, firstPast(at, 6, 1))
  const records = firstPast(at, 14, 1)
  const key = toI64(left) * 65536 + toI64(right)
  const i = firstFrom(b, records, count, 6, key, true)
  const record = firstPast(records, i, 6)
  return i < count && readU32(b, record) === key ? readS16(b, firstPast(record, 4, 1)) : NO_PAIR
}

/**
 * Reads a font.
 *
 * @param bytes - the file. The font reads from this array as it is used, so the
 *   array must stay as it is for as long as the font is.
 * @returns the font, or an error that says what is wrong with the file.
 */
export const parseFont = (bytes: u8[]): Result<Font, string> => {
  if (toI32(bytes.length) > FONT_MAX_BYTES) {
    return Err("font: over FONT_MAX_BYTES")
  }
  if (isTagged(bytes, 0, "OTTO")) {
    return Err("font: OTTO, a font with CFF outlines, is not read: use a TrueType one")
  }
  if (isTagged(bytes, 0, "ttcf")) {
    return Err("font: a collection of fonts is not read: use a file with one font")
  }
  if (readU32(bytes, 0) !== 65536 && !isTagged(bytes, 0, "true")) {
    return Err("font: not a TrueType font")
  }
  const font = new Font(bytes)
  const wrong = font.open()
  return wrong === "" ? Ok(font) : Err(wrong)
}
