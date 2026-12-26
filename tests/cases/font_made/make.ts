/**
 * Builds small TrueType fonts for the tests, a table at a time, so that a case
 * can have a `cmap` of format 12, a `kern` table or a composite that Roboto has
 * not got, and can spoil one number of a font that is otherwise good.
 */

/** Bytes that are added to, big end first as a font has them. */
export class Bytes {
  readonly out: u8[] = []

  u8(v: i32): Bytes {
    this.out.push(toU8(v & 255))
    return this
  }

  u16(v: i32): Bytes {
    return this.u8(v >> 8).u8(v)
  }

  u16s(vs: i32[]): Bytes {
    for (const v of vs) {
      this.u16(v)
    }
    return this
  }

  u8s(vs: i32[]): Bytes {
    for (const v of vs) {
      this.u8(v)
    }
    return this
  }

  u32(v: i32): Bytes {
    return this.u16(v >> 16).u16(v)
  }

  tag(s: string): Bytes {
    for (let i: i32 = 0; i < toI32(s.length); i++) {
      this.u8(toI32(s.charCodeAt(i)))
    }
    return this
  }

  add(bytes: u8[]): Bytes {
    for (const b of bytes) {
      this.out.push(b)
    }
    return this
  }

  size(): i32 {
    return toI32(this.out.length)
  }
}

class Part {
  readonly tag: string
  readonly bytes: u8[]

  constructor(tag: string, bytes: u8[]) {
    this.tag = tag
    this.bytes = bytes
  }
}

/** The tables of a font, in the order they are added. */
export class Tables {
  private readonly parts: Part[] = []

  add(tag: string, bytes: Bytes): Tables {
    this.parts.push(new Part(tag, bytes.out))
    return this
  }

  /** The font: the directory, then each table from a multiple of 4. */
  file(): u8[] {
    const { parts } = this
    const count = toI32(parts.length)
    const head = new Bytes().u32(65536).u16(count).u16(0).u16(0).u16(0)
    const body = new Bytes()
    const start = DIRECTORY + count * 16
    for (const part of parts) {
      head
        .tag(part.tag)
        .u32(0)
        .u32(start + body.size())
        .u32(toI32(part.bytes.length))
      body.add(part.bytes)
      while (body.size() % 4 !== 0) {
        body.u8(0)
      }
    }
    return head.add(body.out).out
  }
}

/** A glyph of closed contours. `points` has x, y and 1 for on the curve, each point. */
export const simpleGlyph = (ends: i32[], points: i32[]): Bytes => {
  const b = new Bytes().u16(toI32(ends.length)).u16s([0, 0, 0, 0]).u16s(ends).u16(0)
  const count = toI32(points.length) / 3
  for (let i: i32 = 0; i < count; i++) {
    b.u8(points[i * 3 + 2])
  }
  for (let axis: i32 = 0; axis < 2; axis++) {
    let from: i32 = 0
    for (let i: i32 = 0; i < count; i++) {
      const to = points[i * 3 + axis]
      b.u16(to - from)
      from = to
    }
  }
  return b
}

/** The start of a composite glyph; the components follow. */
export const compositeGlyph = (): Bytes => new Bytes().u16(-1).u16s([0, 0, 0, 0])

// The bytes before the records of the tables.
const DIRECTORY: i32 = 12

// The glyphs of `madeFont`, by what they are for. 6 is a scaled component, 7 a turned
// one and 9 a glyph of composites: no test names these.
/** A box with a hole in it. */
export const GLYPH_SQUARE: i32 = 1
export const GLYPH_ROUND: i32 = 2
export const GLYPH_PACKED: i32 = 3
export const GLYPH_EMPTY: i32 = 4
export const GLYPH_PAIR: i32 = 5
export const GLYPH_PINNED: i32 = 8
export const GLYPH_LOOP: i32 = 10
export const GLYPH_WIDE_PIN: i32 = 11
export const GLYPHS: i32 = 12

/** The glyphs, one after another. */
export const madeGlyphs = (): Bytes[] => [
  simpleGlyph([3, 7], [0, 0, 1, 0, 700, 1, 400, 700, 1, 400, 0, 1, 50, 50, 1, 350, 50, 1, 350, 650, 1, 50, 650, 1]),
  simpleGlyph([3], [100, 0, 1, 100, 400, 1, 500, 400, 1, 500, 0, 1]),
  // No point of it is on the curve.
  simpleGlyph([3], [0, 0, 0, 0, 600, 0, 600, 600, 0, 600, 0, 0]),
  // Instructions, a repeated flag, and distances of one byte with either sign, or none.
  new Bytes()
    .u16(1)
    .u16s([0, 0, 0, 0])
    .u16(3)
    .u16(2)
    .u8s([9, 9])
    // On, x short and positive, y none; then twice: on, x short, y short, both positive.
    .u8s([51, 63, 1, 35])
    .u8s([100, 200, 200, 100])
    .u8s([200, 200]),
  new Bytes(),
  // Two squares: one as it is, one of half the size moved by words.
  compositeGlyph().u16(0x22).u16(1).u8(0).u8(0).u16(0x0b).u16(1).u16(600).u16(-20).u16(8192),
  // Bytes for the distance, scaled with the glyph, and a scale for each axis.
  compositeGlyph().u16(0x842).u16(1).u8(10).u8(-10).u16(8192).u16(-32768),
  // A quarter turn.
  compositeGlyph().u16(0x82).u16(1).u8(0).u8(0).u16(0).u16(16384).u16(-16384).u16(0),
  // Point 0 of the second square on point 2 of the first.
  compositeGlyph().u16(0x22).u16(1).u8(0).u8(0).u16(0).u16(1).u8(2).u8(0),
  // A composite of a composite.
  compositeGlyph().u16(2).u16(5).u8(1).u8(2),
  // One that holds itself.
  compositeGlyph().u16(2).u16(10).u8(0).u8(0),
  // The same as glyph 8, with words for the points.
  compositeGlyph().u16(0x22).u16(1).u8(0).u8(0).u16(1).u16(1).u16(2).u16(0),
]

export const madeHead = (isLong: boolean): Bytes => {
  const b = new Bytes().u32(65536).u32(65536).u32(0).u32(1594834165).u16(0).u16(1000)
  while (b.size() < 50) {
    b.u16(0)
  }
  return b.u16(isLong ? 1 : 0).u16(0)
}

export const madeHhea = (wides: i32): Bytes => {
  const b = new Bytes().u32(65536).u16(800).u16(-200).u16(90)
  while (b.size() < 34) {
    b.u16(0)
  }
  return b.u16(wides)
}

/** A `cmap` of format 4 for A to C, a listed D and E, and the segment that ends it. */
const narrowMap = (): Bytes =>
  new Bytes()
    .u16s([4, 48, 0, 6, 0, 0, 0])
    .u16s([67, 69, 65535])
    .u16(0)
    .u16s([65, 68, 65535])
    // A to C are glyphs 1 to 3; D and E are listed, less 1, and E is missing; the last one is glyph 0.
    .u16s([-64, -1, 1])
    .u16s([0, 4, 0])
    .u16s([6, 0, 0, 0])

/** A `cmap` of format 12: A to E, and one character outside the first 65536. */
const wideMap = (): Bytes =>
  new Bytes().u16(12).u16(0).u32(40).u32(0).u32(2).u32(65).u32(69).u32(1).u32(0x1f600).u32(0x1f601).u32(8)

/** A `cmap` table with both, or the first of them. */
export const madeMap = (isWide: boolean): Bytes => {
  const narrow = narrowMap()
  if (!isWide) {
    return new Bytes().u16(0).u16(1).u16(3).u16(1).u32(12).add(narrow.out)
  }
  const b = new Bytes().u16(0).u16(3)
  // The first is of a platform that is not read.
  b.u16(1)
    .u16(0)
    .u32(28)
    .u16(3)
    .u16(1)
    .u32(28)
    .u16(3)
    .u16(10)
    .u32(28 + narrow.size())
  return b.add(narrow.out).add(wideMap().out)
}

/** A `kern` table with a subtable of minimums, which is not read, and two that add up. */
const madeKern = (): Bytes =>
  new Bytes()
    .u16s([0, 3])
    .u16s([0, 20, 3, 1, 0, 0, 0, 1, 2, 500])
    .u16s([0, 26, 1, 2, 0, 0, 0, 1, 2, -70, 2, 1, 30])
    .u16s([0, 20, 1, 1, 0, 0, 0, 1, 2, -7])

/**
 * A `GPOS` table that moves glyph 2 by -33 after glyph 1, from an extension lookup.
 * Its script list is at 10, features at 30, lookups at 44, the lookup at 48, the
 * extension at 56 and the pairs at 64.
 */
export const madeGpos = (): Bytes =>
  new Bytes()
    .u16s([1, 0, 10, 30, 44])
    .u16(1)
    .tag("latn")
    .u16s([8, 4, 0, 0, 65535, 1, 0])
    .u16(1)
    .tag("kern")
    .u16s([8, 0, 1, 0])
    .u16s([1, 4])
    .u16s([9, 0, 1, 8])
    .u16s([1, 2, 0, 8])
    .u16s([1, 18, 4, 0, 1, 12])
    .u16s([1, 2, -33])
    .u16s([1, 1, 1])

/** The font, with every table that is read but `GPOS`. */
export const madeFont = (isWide: boolean, isLong: boolean): u8[] => madeTables(isWide, isLong).file()

/** The tables of that font. A table added to them comes last. */
export const madeTables = (isWide: boolean, isLong: boolean): Tables => {
  const glyf = new Bytes()
  const loca = new Bytes()
  const glyphs = madeGlyphs()
  for (const glyph of glyphs) {
    if (isLong) {
      loca.u32(glyf.size())
    } else {
      loca.u16(glyf.size() / 2)
    }
    glyf.add(glyph.out)
    if (glyf.size() % 2 !== 0) {
      glyf.u8(0)
    }
  }
  if (isLong) {
    loca.u32(glyf.size())
  } else {
    loca.u16(glyf.size() / 2)
  }
  // Four glyphs with a width of their own, and a bearing for each of the others.
  const hmtx = new Bytes().u16s([450, 0, 600, 100, 620, 100, 600, 100])
  for (let i: i32 = 4; i < GLYPHS; i++) {
    hmtx.u16(0)
  }
  return new Tables()
    .add("head", madeHead(isLong))
    .add("hhea", madeHhea(4))
    .add("maxp", new Bytes().u32(65536).u16(GLYPHS))
    .add("hmtx", hmtx)
    .add("cmap", madeMap(isWide))
    .add("loca", loca)
    .add("glyf", glyf)
    .add("kern", madeKern())
}

/** Where a table starts in a font, or -1. */
export const tableAt = (font: u8[], tag: string): i32 => {
  const entry = entryOf(font, tag)
  return entry < 0 ? -1 : read32(font, entry + 8)
}

/** Where the record of a table is in the directory of a font, or -1. */
export const entryOf = (font: u8[], tag: string): i32 => {
  const count = toI32(font[5])
  for (let i: i32 = 0; i < count; i++) {
    const at = DIRECTORY + i * 16
    let same: i32 = 0
    for (let k: i32 = 0; k < toI32(tag.length); k++) {
      if (toI32(font[at + k]) === toI32(tag.charCodeAt(k))) {
        same++
      }
    }
    if (same === toI32(tag.length)) {
      return at
    }
  }
  return -1
}

export const read32 = (font: u8[], at: i32): i32 =>
  (toI32(font[at]) << 24) | (toI32(font[at + 1]) << 16) | (toI32(font[at + 2]) << 8) | toI32(font[at + 3])

/** Writes a number of 16 bits. */
export const write16 = (font: u8[], at: i32, v: i32): void => {
  font[at] = toU8((v >> 8) & 255)
  font[at + 1] = toU8(v & 255)
}
