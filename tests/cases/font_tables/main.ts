// The edges of the tables a font is searched by: a glyph or a character just past
// the last record, in a gap between two, or in a table of a format that is not read,
// with bytes after each that would answer if they were taken for a record.
import { Font, Outline, parseFont } from "nish/font/ttf"
import { Bytes, madeGlyphs, madeHead, madeHhea, Tables } from "../font_made/make"

const COUNT: i32 = 20
const CODES: readonly i32[] = [1, 2, 4, 9]
const PAIRED: readonly i32[] = [3, 4, 5, 6, 7, 9]

const words = (vs: i32[]): Bytes => new Bytes().u16s(vs)

/** A character map of one segment, 2 to 4 for glyphs 3 to 5. */
const segment = (delta: i32): Bytes => words([4, 24, 0, 2, 0, 0, 0, 4, 0, 2, delta, 0, 0, 0])

/** One group, 2 to 4, with a second that its count leaves out. */
const group = (glyph: i32): Bytes =>
  words([12, 0]).u32(28).u32(0).u32(1).u32(2).u32(4).u32(glyph).u32(0).u32(99).u32(1)

/** A `cmap` with each of the maps as one for Windows. */
const mapped = (maps: Bytes[]): Bytes => {
  const b = words([0, toI32(maps.length)])
  let at: i32 = toI32(maps.length) * 8 + 4
  for (const map of maps) {
    b.u16(3).u16(1).u32(at)
    at += map.size()
  }
  for (const map of maps) {
    b.add(map.out)
  }
  return b
}

/** A font of glyphs that show nothing. */
const plain = (map: Bytes): Tables => {
  const loca = new Bytes()
  const hmtx = words([500])
  for (let i: i32 = 0; i <= COUNT; i++) {
    loca.u32(0)
    hmtx.u16(0)
  }
  return (
    new Tables()
      .add("head", madeHead(true))
      .add("hhea", madeHhea(1))
      .add("maxp", new Bytes().u32(65536).u16(COUNT))
      .add("hmtx", hmtx)
      .add("cmap", map)
      .add("loca", loca)
      // Taken for one more offset, its first number makes a glyph of the bytes here.
      .add("glyf", new Bytes().u32(16).u32(0).u32(0).u32(0))
  )
}

const shown = (title: string, bytes: u8[], show: (font: Font) => string): void => {
  const parsed = parseFont(bytes)
  if (parsed.isErr()) {
    console.log(`${title}: ${parsed.error}`)
    return
  }
  console.log(`${title}: ${show(parsed.value)}`)
}

const showCodes = (font: Font): string =>
  CODES.map((code: i32): string => `${code}=${font.glyphOf(code)}`).join(" ")

/** Subtables after a header, with where each starts at the `offsets` words of it. */
const joined = (head: i32[], offsets: i32[], parts: Bytes[]): Bytes => {
  const all: i32[] = head.map((v: i32): i32 => v)
  let at: i32 = toI32(head.length) * 2
  for (let i: i32 = 0; i < toI32(parts.length); i++) {
    const place: i32 = i < toI32(offsets.length) ? offsets[i] : -1
    if (place >= 0 && place < toI32(all.length)) {
      all[place] = at
    }
    at += parts[i].size()
  }
  const b = words(all)
  for (const part of parts) {
    b.add(part.out)
  }
  return b
}

/**
 * A `GPOS` table in which each script has a `kern` feature with a lookup of its own,
 * whose subtables of pairs are the list for it.
 */
const gpos = (scripts: string[], lookups: Bytes[][]): Bytes => {
  const count = toI32(scripts.length)
  const list = words([count])
  const features = words([count])
  const languages = new Bytes()
  const bodies = new Bytes()
  for (let i: i32 = 0; i < count && i < toI32(scripts.length); i++) {
    list.tag(scripts[i]).u16(count * 6 + i * 12 + 2)
    languages.u16s([4, 0, 0, 65535, 1, i])
    features.tag("kern").u16(count * 6 + i * 6 + 2)
    bodies.u16s([0, 1, i])
  }
  list.add(languages.out)
  features.add(bodies.out)
  const tables: Bytes[] = []
  const starts: i32[] = []
  const offsets: i32[] = [count]
  for (let i: i32 = 0; i < count && i < toI32(lookups.length); i++) {
    const subs = lookups[i]
    const head: i32[] = [2, 0, toI32(subs.length)]
    const places: i32[] = []
    for (let k: i32 = 0; k < toI32(subs.length); k++) {
      head.push(0)
      places.push(3 + k)
    }
    tables.push(joined(head, places, subs))
    starts.push(1 + i)
    offsets.push(0)
  }
  return joined([1, 0, 0, 0, 0], [2, 3, 4], [list, features, joined(offsets, starts, tables)])
}

const one = (sub: Bytes): Bytes => gpos(["latn"], [[sub]])

const covers = (glyph: i32): Bytes => words([1, 1, glyph])

/** The pair of the glyphs moves by `by`. */
const pair = (left: i32, right: i32, by: i32): Bytes =>
  joined([1, 0, 4, 0, 1, 0], [5, 1], [words([1, right, by]), covers(left)])

/** Two classes for each side: 11 and 12 after the first class of the left, then 21 and 22. */
const classes = (coverage: Bytes, left: Bytes, right: Bytes): Bytes =>
  joined([2, 0, 4, 0, 0, 0, 2, 2, 11, 12, 21, 22], [1, 4, 5], [coverage, left, right])

/** Glyphs 4 to 6 are of the class, and a range that the count leaves out has the others. */
const ranged = (value: i32): Bytes => words([2, 1, 4, 6, value, 1, 99, 1])

const none = (): Bytes => words([1, 0, 0])

const showPairs = (font: Font): string => {
  const row: string[] = []
  for (const g of PAIRED) {
    row.push(`${font.kern(g, 1)}/${font.kern(1, g)}`)
  }
  return row.join(" ")
}

const kerned = (title: string, table: Bytes): void => {
  shown(title, plain(mapped([segment(1)])).add("GPOS", table).file(), showPairs)
}

/** Every glyph from 1 to 9 is covered. */
const allCovered = (): Bytes => words([2, 1, 1, 9, 0])

const maps = (): void => {
  shown("past the last segment", plain(mapped([segment(1)])).file(), showCodes)
  shown("past the last group", plain(mapped([group(1)])).file(), showCodes)
  shown("the first of two wide maps", plain(mapped([group(1), group(7)])).file(), showCodes)
  shown("the first of two narrow maps", plain(mapped([segment(1), segment(7)])).file(), showCodes)
  shown("a narrow map after a wide one", plain(mapped([group(7), segment(1)])).file(), showCodes)
  shown("a wide map after a narrow one", plain(mapped([segment(1), group(7)])).file(), showCodes)
}

const pairs = (): void => {
  kerned("coverage of ranges", one(classes(ranged(1), none(), none())))
  kerned("coverage of format 3", one(classes(words([3, 1, 4, 6, 1]), none(), none())))
  kerned("a glyph that is not covered", one(classes(covers(5), none(), none())))
  kerned("classes by glyph", one(classes(allCovered(), words([1, 5, 2, 1, 1, 1]), words([1, 5, 2, 1, 1, 1]))))
  kerned("classes by range", one(classes(allCovered(), ranged(1), ranged(1))))
  kerned("classes of format 3", one(classes(allCovered(), words([3, 1, 4, 6, 1]), words([3, 1, 4, 6, 1]))))
  kerned("a class there is no row or column for", one(classes(allCovered(), ranged(2), ranged(2))))
  // The set has 12 pairs and starts at 12, so its count reads as the place of a second.
  const long: i32[] = [12]
  for (let right: i32 = 1; right <= 12; right++) {
    long.push(right)
    long.push(right * 10)
  }
  kerned("more covered than there are sets", one(joined([1, 0, 4, 0, 1, 0], [5, 1], [words(long), words([1, 2, 1, 4])])))
  kerned("past the last pair", one(joined([1, 0, 4, 0, 1, 0], [5, 1], [words([1, 5, 50, 7, 70]), covers(1)])))
  kerned("the first subtable that has the pair", gpos(["latn"], [[pair(1, 4, 40), pair(1, 4, 400), pair(1, 5, 50)]]))
  kerned("a script that is not read", gpos(["cyrl"], [[pair(1, 4, 40)]]))
  kerned("the script for the others", gpos(["DFLT"], [[pair(1, 4, 40)]]))
  kerned("Latin before the others", gpos(["latn", "DFLT"], [[pair(1, 4, 40)], [pair(1, 4, 400)]]))
  kerned("Latin after the others", gpos(["DFLT", "latn"], [[pair(1, 4, 400)], [pair(1, 4, 40)]]))
  // One pair in a subtable that says it is a byte shorter than its header.
  const short = (): Bytes => words([0, 1, 0, 5, 1, 1, 0, 0, 0, 1, 4, 40])
  shown("a kern table that is too short", plain(mapped([segment(1)])).add("kern", short()).file(), showPairs)
  const both = plain(mapped([segment(1)]))
    .add("kern", short())
    .add("GPOS", one(pair(1, 4, 40)))
  shown("kern beside GPOS", both.file(), showPairs)
}

const outlines = (): void => {
  const out = new Outline()
  const read = (font: Font, glyph: i32): string => {
    const drawn = font.outline(glyph, out)
    return drawn.isErr() ? drawn.error : `${out.points} from ${out.x(0)}`
  }
  shown("the glyph after the last", plain(mapped([segment(1)])).file(), (font: Font): string => read(font, COUNT))
  // Only the first glyph has a bearing, and the file ends where the others would be.
  const square = madeGlyphs()[1]
  const cut = new Tables()
    .add("head", madeHead(true))
    .add("hhea", madeHhea(1))
    .add("maxp", new Bytes().u32(65536).u16(2))
    .add("cmap", mapped([segment(1)]))
    .add("loca", new Bytes().u32(0).u32(0).u32(square.size()))
    .add("glyf", square)
    .add("hmtx", words([500, 0]))
  shown("no bearing", cut.file(), (font: Font): string => read(font, 1))
}

export const main = (): i32 => {
  maps()
  pairs()
  outlines()
  return 0
}
