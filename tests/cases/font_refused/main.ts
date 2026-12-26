// One line for each way a font or a glyph is refused. Each spoils one number of a
// font that is otherwise good, so that a guard that is gone changes its line.
import { FONT_MAX_BYTES, FONT_MAX_COMPONENTS, FONT_MAX_DEPTH, FONT_MAX_POINTS, Outline, parseFont } from "nish/font/ttf"
import {
  Bytes,
  compositeGlyph,
  entryOf,
  GLYPH_PACKED,
  GLYPH_PAIR,
  GLYPH_PINNED,
  GLYPH_SQUARE,
  GLYPH_WIDE_PIN,
  madeFont,
  madeGpos,
  madeHead,
  madeHhea,
  madeMap,
  madeTables,
  read32,
  simpleGlyph,
  Tables,
  tableAt,
  write16,
} from "../font_made/make"

const line = (title: string, bytes: u8[]): void => {
  const parsed = parseFont(bytes)
  if (parsed.isErr()) {
    console.log(`${title}: ${parsed.error}`)
    return
  }
  console.log(`${title}: read, kern ${parsed.value.kern(1, 2)}`)
}

// The font with one number of a table changed.
const spoil = (title: string, tag: string, at: i32, v: i32): void => {
  const font = madeFont(false, false)
  write16(font, tableAt(font, tag) + at, v)
  line(`${title} ${tag}+${at}=${v}`, font)
}

const spoilWide = (title: string, at: i32, v: i32): void => {
  const font = madeFont(true, false)
  write16(font, tableAt(font, "cmap") + at, v)
  line(`${title} cmap+${at}=${v}`, font)
}

const spoilGpos = (title: string, at: i32, v: i32): void => {
  const font = madeTables(false, false).add("GPOS", madeGpos()).file()
  write16(font, tableAt(font, "GPOS") + at, v)
  line(`${title} GPOS+${at}=${v}`, font)
}

// The font without a table, with a table that is one byte too short, and with one
// that starts after the end of the file.
const without = (tag: string, least: i32): void => {
  const gone = madeFont(false, false)
  gone[entryOf(gone, tag)] = toU8(33)
  line(`no ${tag}`, gone)
  const short = madeFont(false, false)
  const size = entryOf(short, tag) + 12
  write16(short, size, 0)
  write16(short, size + 2, least - 1)
  line(`${tag} of ${least - 1} bytes`, short)
  const past = madeFont(false, false)
  const entry = entryOf(past, tag)
  write16(past, entry + 10, toI32(past.length) - read32(past, entry + 12) + 1)
  line(`${tag} one byte past the end`, past)
}

// Reads one glyph after a number of its data was changed.
const glyph = (title: string, which: i32, at: i32, v: i32): void => {
  const font = madeFont(false, false)
  const loca = tableAt(font, "loca") + which * 2
  const from = ((toI32(font[loca]) << 8) | toI32(font[loca + 1])) * 2
  write16(font, tableAt(font, "glyf") + from + at, v)
  outline(title, font, which)
}

const outline = (title: string, bytes: u8[], which: i32): void => {
  const parsed = parseFont(bytes)
  if (parsed.isErr()) {
    console.log(`${title}: ${parsed.error}`)
    return
  }
  const out = new Outline()
  const read = parsed.value.outline(which, out)
  console.log(`${title}: ${read.isErr() ? read.error : `${out.points} points, ${out.contours} contours`}`)
}

// A font of these glyphs alone.
const fontOf = (glyphs: Bytes[]): u8[] => {
  const glyf = new Bytes()
  const loca = new Bytes().u32(0)
  const hmtx = new Bytes().u16s([0, 0])
  for (const one of glyphs) {
    glyf.add(one.out)
    loca.u32(glyf.size())
    hmtx.u16(0)
  }
  return new Tables()
    .add("head", madeHead(true))
    .add("hhea", madeHhea(1))
    .add("maxp", new Bytes().u32(65536).u16(toI32(glyphs.length)))
    .add("hmtx", hmtx)
    .add("cmap", madeMap(false))
    .add("loca", loca)
    .add("glyf", glyf)
    .file()
}

// A composite with this many of the glyph before it, and nothing else.
const many = (which: i32, count: i32): Bytes => {
  const b = compositeGlyph()
  for (let i: i32 = 0; i < count; i++) {
    b.u16(i + 1 < count ? 0x22 : 2)
      .u16(which)
      .u16(0)
  }
  return b
}

const square = (): Bytes => simpleGlyph([3], [0, 0, 1, 0, 9, 1, 9, 9, 1, 9, 0, 1])

// A glyph of this many points, all of them at the origin and one flag repeated.
const points = (count: i32): Bytes => {
  const b = new Bytes()
    .u16(1)
    .u16s([0, 0, 0, 0])
    .u16(count - 1)
    .u16(0)
  for (let left: i32 = count; left > 0; left -= 256) {
    b.u8(0x39).u8(left > 256 ? 255 : left - 1)
  }
  return b
}

const files = (): void => {
  line("the font", madeFont(false, false))
  line("nothing", [])
  line("a letter", [toU8(65)])
  const magic = (title: string, v: i32, w: i32): void => {
    const font = madeFont(false, false)
    write16(font, 0, v)
    write16(font, 2, w)
    line(title, font)
  }
  magic("OTTO", 0x4f54, 0x544f)
  magic("ttcf", 0x7474, 0x6366)
  magic("true", 0x7472, 0x7565)
  magic("version 2", 2, 0)
  line("the most bytes", new Array<u8>(FONT_MAX_BYTES))
  line("a byte more", new Array<u8>(FONT_MAX_BYTES + 1))
  without("head", 54)
  without("hhea", 36)
  without("maxp", 6)
  without("hmtx", 16)
  without("loca", 26)
  without("glyf", 1)
  // Offsets of 4 bytes, for 12 glyphs and the end of the last.
  const long = madeFont(false, true)
  line("long offsets", long)
  write16(long, entryOf(long, "loca") + 14, 51)
  line("long offsets of 51 bytes", long)
  without("cmap", 4)
  without("kern", 4)
}

const tables = (): void => {
  spoil("em", "head", 18, 15)
  spoil("em", "head", 18, 16)
  spoil("em", "head", 18, 16384)
  spoil("em", "head", 18, 16385)
  spoil("offsets", "head", 50, 2)
  spoil("no glyphs", "maxp", 4, 0)
  spoil("no widths", "hhea", 34, 0)
  spoil("more widths than glyphs", "hhea", 34, 13)
  spoil("platform", "cmap", 4, 1)
  spoil("symbols", "cmap", 6, 0)
  spoil("Unicode", "cmap", 4, 0)
  spoil("format", "cmap", 12, 6)
  spoil("no segments", "cmap", 18, 0)
  spoil("odd segments", "cmap", 18, 7)
  spoil("segments past the end", "cmap", 18, 14)
  spoilWide("no Unicode but format 4", 20, 1)
  spoilWide("groups past the end", 90, 3)
  spoilWide("more groups than bytes", 88, 32768)
}

const kerns = (): void => {
  spoil("version", "kern", 0, 1)
  spoil("subtables past the end", "kern", 2, 4)
  spoil("size", "kern", 6, 5)
  spoil("pairs past the end", "kern", 30, 6)
  spoil("format 2", "kern", 28, 513)
  spoil("across the line", "kern", 28, 5)
  const tables = new Bytes().u16(0).u16(300)
  for (let i: i32 = 0; i < 300; i++) {
    tables.u16(0).u16(6).u16(0)
  }
  const full = new Tables()
    .add("head", madeHead(false))
    .add("hhea", madeHhea(1))
    .add("maxp", new Bytes().u32(65536).u16(1))
    .add("hmtx", new Bytes().u32(0))
    .add("cmap", madeMap(false))
    .add("loca", new Bytes().u32(0))
    .add("glyf", new Bytes())
    .add("kern", tables)
    .file()
  line("300 subtables", full)
  write16(full, tableAt(full, "kern") + 2, 256)
  line("256 subtables", full)
}

const lookups = (): void => {
  spoilGpos("the table", 2, 0)
  spoilGpos("version", 0, 2)
  spoilGpos("no scripts", 10, 0)
  spoilGpos("scripts past the end", 4, 60000)
  spoilGpos("no default language", 18, 0)
  spoilGpos("another feature", 32, 0)
  spoilGpos("language past the end", 18, 60000)
  spoilGpos("feature past the end", 36, 60000)
  spoilGpos("two lookups", 40, 2)
  spoilGpos("lookups past the end", 8, 60000)
  spoilGpos("a lookup that is not there", 42, 60000)
  spoilGpos("lookup of another kind", 48, 4)
  spoilGpos("subtables past the end", 52, 2)
  spoilGpos("extension of another kind", 58, 4)
  spoilGpos("extension that is not there", 54, 60000)
  spoilGpos("extension past the end", 62, 60000)
  spoilGpos("pairs of format 3", 64, 3)
  spoilGpos("sets past the end", 72, 60000)
  spoilGpos("coverage past the end", 66, 60000)
  spoilGpos("set past the end", 74, 60000)
  spoilGpos("more pairs than bytes", 76, 60000)
}

// A font whose `GPOS` has one lookup with this many subtables, all of them the same
// one, and whose feature, listed twice, names that lookup this many times.
const gposOf = (subtables: i32, names: i32): u8[] => {
  const kind: i32 = subtables > 0 ? 2 : 4
  const b = new Bytes()
    .u16s([1, 0, 10, subtables * 2 + 60, 32])
    .u16(1)
    .tag("latn")
    .u16s([8, 4, 0, 0, 65535, 2, 0, 0])
    .u16s([1, 4])
    .u16s([kind, 0, subtables])
  for (let i: i32 = 0; i < subtables; i++) {
    b.u16(subtables * 2 + 6)
  }
  b.u16s([2, 0, 0, 0, 0, 0, 0, 0, 0])
    .u16(1)
    .tag("kern")
    .u16s([8, 0, names])
  for (let i: i32 = 0; i < names; i++) {
    b.u16(0)
  }
  return madeTables(false, false).add("GPOS", b).file()
}

// The font with this for one of its tables, at the end of the file.
const madeWith = (tag: string, bytes: Bytes): u8[] => {
  const font = madeTables(false, false).add(tag, bytes).file()
  const old = entryOf(font, "kern")
  if (tag === "kern") {
    font[old] = toU8(33)
  }
  return font
}

const lookupLimits = (): void => {
  line("256 subtables of pairs", gposOf(256, 1))
  line("257 subtables of pairs", gposOf(257, 1))
  line("65536 names of lookups", gposOf(0, 32768))
  line("65538 names of lookups", gposOf(0, 32769))
}

// A script with no default language, whose own bytes would read as a language with the
// first feature. The font is read, and its `kern` table is what kerns it.
const noLanguage = (): void => {
  const font = madeTables(false, false).add("GPOS", madeGpos()).file()
  const script = tableAt(font, "GPOS") + 18
  write16(font, script, 0)
  write16(font, script + 4, 1)
  write16(font, script + 6, 0)
  line("a script that reads as a language", font)
}

// Fonts whose bytes end in the middle of a number that is read.
const cuts = (): void => {
  // The subtable says it has 8 bytes, and the file ends after 4 of them.
  line("kern cut before its coverage", madeWith("kern", new Bytes().u16s([0, 1, 0, 8])))
  // The lookup is of pairs, and the file ends before the number of its subtables.
  const lookup = new Bytes()
    .u16s([1, 0, 10, 30, 44])
    .u16(1)
    .tag("latn")
    .u16s([8, 4, 0, 0, 65535, 1, 0])
    .u16(1)
    .tag("kern")
    .u16s([8, 0, 1, 0])
    .u16s([1, 4])
    .u16s([2, 0])
  line("GPOS cut before its subtables", madeWith("GPOS", lookup))
  // A directory of 4096 tables, the last of them `glyf`. The file ends after the first
  // half of its size, 1, which with nothing after it must not be read as 65535.
  const long = madeFont(false, false)
  long[entryOf(long, "glyf")] = toU8(33)
  write16(long, 4, 4096)
  const last: i32 = 65532 // 12 bytes, then 4095 records of 16 bytes
  while (toI32(long.length) < last) {
    long.push(toU8(0))
  }
  for (const b of new Bytes().tag("glyf").u32(0).u32(0).u16(1).out) {
    long.push(b)
  }
  line("a table size cut in half", long)
}

const glyphs = (): void => {
  glyph("the square", GLYPH_SQUARE, 0, 1)
  glyph("contours", GLYPH_SQUARE, 0, 32767)
  glyph("instructions past the end", GLYPH_SQUARE, 12, 60000)
  glyph("one point more", GLYPH_SQUARE, 10, 4)
  glyph("all the points", GLYPH_SQUARE, 10, 65535)
  glyph("contour ends that go down", 0, 12, 3)
  glyph("a longer packed one", GLYPH_PACKED, 10, 5)
  glyph("a part that is not there", GLYPH_PAIR, 12, 12)
  glyph("a third part", GLYPH_PAIR, 16, 0x2b)
  glyph("a point to put on past the end", GLYPH_PINNED, 20, 0x0400)
  glyph("a point to put past the end", GLYPH_PINNED, 20, 0x0204)
  glyph("the same with words", GLYPH_WIDE_PIN, 20, 4)
  glyph("the other with words", GLYPH_WIDE_PIN, 22, 4)
  // The end of glyph 1, and so the start of glyph 2.
  const outside = madeFont(false, false)
  write16(outside, tableAt(outside, "loca") + 4, 60000)
  outline("the end of a glyph past the table", outside, GLYPH_SQUARE)
  outline("a glyph that ends before it starts", outside, 2)
  const small = fontOf([new Bytes().u16s([0, 0, 0, 0, 0]), new Bytes().u16s([0, 0, 0, 0]), points(1)])
  outline("no contours", small, 0)
  outline("a header of 8 bytes", small, 1)
  outline("one point", small, 2)
}

const glyphLimits = (): void => {
  const limits = fontOf([points(FONT_MAX_POINTS), square(), many(0, 1), many(1, 1)])
  outline("the most points", limits, 0)
  outline("the most points in a part", limits, 2)
  const over = fontOf([points(FONT_MAX_POINTS), square(), many(0, 2)])
  outline("twice the most points", over, 2)
  const parts = fontOf([square(), many(0, FONT_MAX_COMPONENTS), many(0, FONT_MAX_COMPONENTS + 1), many(3, 0)])
  outline("the most parts", parts, 1)
  outline("a part more", parts, 2)
  const deep = [square()]
  for (let i: i32 = 0; i <= FONT_MAX_DEPTH; i++) {
    deep.push(many(i, 1))
  }
  const nested = fontOf(deep)
  outline("the most depth", nested, FONT_MAX_DEPTH)
  outline("one deeper", nested, FONT_MAX_DEPTH + 1)
}

export const main = (): i32 => {
  files()
  tables()
  kerns()
  lookups()
  noLanguage()
  lookupLimits()
  cuts()
  glyphs()
  glyphLimits()
  return 0
}
