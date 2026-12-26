// The edges of the tables a font is searched by: a glyph or a character just past
// the last record, in a gap between two, or in a table of a format that is not read,
// with bytes after each that would answer if they were taken for a record.
import { Font, Outline, parseFont } from "nish/font/ttf"
import { Bytes, compositeGlyph, madeGlyphs, madeHead, madeHhea, Tables, write16 } from "../font_made/make"

const COUNT: i32 = 20
const CODES: readonly i32[] = [1, 2, 4, 9]
const FAR_GLYPH: i32 = 60000
const PAIRED: readonly i32[] = [3, 4, 5, 6, 7, 9]

const words = (vs: i32[]): Bytes => new Bytes().u16s(vs)

/** A character map of one segment, 2 to 4 for glyphs 3 to 5. */
const segment = (delta: i32): Bytes => words([4, 24, 0, 2, 0, 0, 0, 4, 0, 2, delta, 0, 0, 0])

/** A character map of one character, whose glyph is `delta` more. */
const lone = (code: i32, delta: i32): Bytes => words([4, 24, 0, 2, 0, 0, 0, code, 0, code, delta, 0])

/** A character map of one segment, 2 to 4, whose glyphs are listed 1 too low, 3 as missing. */
const listed = (): Bytes => words([4, 30, 0, 2, 0, 0, 0, 4, 0, 2, 1, 2, 5, 0, 6])

/** One group, 2 to 4, with a second that its count leaves out. */
const group = (glyph: i32): Bytes =>
  words([12, 0]).u32(28).u32(0).u32(1).u32(2).u32(4).u32(glyph).u32(0).u32(99).u32(1)

/** One group, of a character after the last there is. */
const beyond = (): Bytes => words([12, 0]).u32(28).u32(0).u32(1).u32(0x110000).u32(0x110000).u32(5)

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

/** A font whose last bytes are this coverage, of a subtable that moves every pair by 11. */
const cutAfter = (coverage: Bytes): u8[] => {
  const table = (gap: i32[]): Bytes =>
    one(joined([2, 0, 4, 0, 0, 0, 1, 1, 11], [4, 5, 2, 1], [none(), none(), words(gap), coverage]))
  // A table is filled up to a multiple of 4, and the gap leaves nothing to fill.
  const whole = table([])
  return plain(mapped([segment(1)]))
    .add("GPOS", whole.size() % 4 === 0 ? whole : table([0]))
    .file()
}

/** The glyphs of 2, 3 and 4. */
const showThree = (font: Font): string => `${font.glyphOf(2)} ${font.glyphOf(3)} ${font.glyphOf(4)}`

/** A subtable of pairs of a `kern` table: how far the second glyph is from the first. */
const kernTable = (left: i32, right: i32, by: i32): Bytes => words([0, 20, 1, 1, 0, 0, 0, left, right, by])

const maps = (): void => {
  shown("past the last segment", plain(mapped([segment(1)])).file(), showCodes)
  shown("past the last group", plain(mapped([group(1)])).file(), showCodes)
  shown("the first of two wide maps", plain(mapped([group(1), group(7)])).file(), showCodes)
  shown("the first of two narrow maps", plain(mapped([segment(1), segment(7)])).file(), showCodes)
  shown("a narrow map after a wide one", plain(mapped([group(7), segment(1)])).file(), showCodes)
  shown("a wide map after a narrow one", plain(mapped([segment(1), group(7)])).file(), showCodes)
  // 40000 and 25539 are 65539, which goes around to 3.
  shown("a glyph past 65535", plain(mapped([lone(40000, 25539)])).file(), (font: Font): string =>
    `${font.glyphOf(40000)}`
  )
  shown("a listed glyph that is missing", plain(mapped([listed()])).file(), showThree)
  // 2 is the last glyph of the font, and the others are after it.
  shown("glyphs the font has not got", plain(mapped([segment(COUNT - 3)])).file(), showThree)
  shown("a character after the last there is", plain(mapped([beyond()])).file(), (font: Font): string =>
    `${font.glyphOf(0x110000)}`
  )
  shown("glyphs of a wide map it has not got", plain(mapped([group(COUNT - 1)])).file(), showThree)
}

const pairs = (): void => {
  kerned("coverage of ranges", one(classes(ranged(1), none(), none())))
  kerned("coverage of format 3", one(classes(words([3, 1, 4, 6, 1]), none(), none())))
  kerned("a glyph that is not covered", one(classes(covers(5), none(), none())))
  // The word after the one glyph of it is 9, which the count leaves out.
  kerned("past the last glyph covered", one(classes(words([1, 1, 5, 9]), none(), none())))
  kerned("classes by glyph", one(classes(allCovered(), words([1, 5, 2, 1, 1, 1]), words([1, 5, 2, 1, 1, 1]))))
  // Taken for a glyph, each of these would be of class 0, which moves by 11.
  shown(
    "numbers that no glyph has",
    plain(mapped([segment(1)]))
      .add("GPOS", one(classes(allCovered(), none(), none())))
      .file(),
    (font: Font): string => `${font.kern(1, 1)} ${font.kern(1, -1)} ${font.kern(1, 65536)}`
  )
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
  // The values of a pair: x, y and the advance; x alone; and one for each of the two glyphs.
  kerned("values in front of the advance", one(joined([1, 0, 7, 0, 1, 0], [5, 1], [words([1, 4, 1, 2, 40]), covers(1)])))
  kerned("values with no advance", one(joined([1, 0, 1, 0, 1, 0], [5, 1], [words([2, 4, 9, 5, 9]), covers(1)])))
  kerned(
    "values for the second glyph",
    one(joined([1, 0, 4, 1, 1, 0], [5, 1], [words([2, 4, 40, 1, 5, 50, 2]), covers(1)]))
  )
  kerned(
    "classes with values for the second glyph",
    one(
      joined(
        [2, 0, 4, 1, 0, 0, 2, 2, 11, 1, 12, 2, 21, 3, 22, 4],
        [1, 4, 5],
        [allCovered(), ranged(1), ranged(1)]
      )
    )
  )
  kerned(
    "a set for each glyph of a range",
    one(
      joined(
        [1, 0, 4, 0, 3, 0, 0, 0],
        [5, 6, 7, 1],
        [words([1, 1, 40]), words([1, 1, 50]), words([1, 1, 60]), words([2, 1, 4, 6, 0])]
      )
    )
  )
  kerned("the first subtable that has the pair", gpos(["latn"], [[pair(1, 4, 40), pair(1, 4, 400), pair(1, 5, 50)]]))
  // The class of glyph 60000 is outside the file, so the first subtable has no answer.
  const far = (): Bytes => words([1, 1, 65535, 0])
  const wide = (): Bytes => words([2, 1, 1, 65535, 0])
  const cutLeft = gpos(["latn"], [[classes(wide(), far(), none()), pair(FAR_GLYPH, 1, 40)]])
  const cutRight = gpos(["latn"], [[classes(wide(), none(), far()), pair(1, FAR_GLYPH, 50)]])
  const showFar = (font: Font): string => `${font.kern(FAR_GLYPH, 1)}/${font.kern(1, FAR_GLYPH)}`
  shown("a class of the left that is cut", plain(mapped([segment(1)])).add("GPOS", cutLeft).file(), showFar)
  shown("a class of the right that is cut", plain(mapped([segment(1)])).add("GPOS", cutRight).file(), showFar)
  // The number of the first glyph covered would be next, and the file ends.
  shown("a coverage range that is cut", cutAfter(words([2, 1, 4, 6])), showPairs)
  // The glyph would be next. A read past the end is -1, which must not be glyph -1.
  shown("a covered glyph that is cut", cutAfter(words([1, 1])), (font: Font): string =>
    `${font.kern(-1, 1)} ${font.kern(1, 1)}`
  )
  // One row of 32769 columns of 2 bytes, all in the file: a row has at most 65536 bytes.
  const row = new Bytes()
  while (row.size() < 65538) {
    row.u16(0)
  }
  kerned(
    "a row that is too long",
    one(joined([2, 0, 4, 0, 0, 0, 1, 32769], [1, 4, 5], [allCovered(), none(), none(), row]))
  )
  kerned("a script that is not read", gpos(["cyrl"], [[pair(1, 4, 40)]]))
  kerned("the script for the others", gpos(["DFLT"], [[pair(1, 4, 40)]]))
  kerned("Latin before the others", gpos(["latn", "DFLT"], [[pair(1, 4, 40)], [pair(1, 4, 400)]]))
  kerned("Latin after the others", gpos(["DFLT", "latn"], [[pair(1, 4, 400)], [pair(1, 4, 40)]]))
  // One pair in a subtable that says it is a byte shorter than its header.
  const short = (): Bytes => words([0, 1, 0, 5, 1, 1, 0, 0, 0, 1, 4, 40])
  shown("a kern table that is too short", plain(mapped([segment(1)])).add("kern", short()).file(), showPairs)
  // One pair, and after it another that the count leaves out.
  const spare = words([0, 1]).add(kernTable(1, 4, 40).out).u16s([1, 5, 50])
  shown("past the last pair of a kern table", plain(mapped([segment(1)])).add("kern", spare).file(), showPairs)
  // Subtables add up, and the sum is not held to the 16 bits of each.
  const twice = words([0, 2]).add(kernTable(1, 4, 29768).out).add(kernTable(1, 4, 29768).out)
  shown("two kern tables", plain(mapped([segment(1)])).add("kern", twice).file(), showPairs)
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
  const square = madeGlyphs()[1]
  // Only the first glyph has a bearing, and the file ends where the others would be. The
  // box says 100 for the left, so a bearing taken for 0 would move the outline.
  const boxed = new Bytes().add(square.out)
  write16(boxed.out, 2, 100)
  const cut = new Tables()
    .add("head", madeHead(true))
    .add("hhea", madeHhea(1))
    .add("maxp", new Bytes().u32(65536).u16(2))
    .add("cmap", mapped([segment(1)]))
    .add("loca", new Bytes().u32(0).u32(0).u32(boxed.size()))
    .add("glyf", boxed)
    .add("hmtx", words([500, 0]))
  shown("no bearing", cut.file(), (font: Font): string => read(font, 1))
  // The square, 100 to 500 and 0 to 400. Then point 0 of it on point 2 of one before it.
  // Then the square 10 up and right, and those two after it: their points are numbered
  // from the first of the two.
  const two = compositeGlyph().u16(0x22).u16(1).u8(0).u8(0).u16(0).u16(1).u8(2).u8(0)
  const three = compositeGlyph().u16(0x22).u16(1).u8(10).u8(10).u16(2).u16(2).u8(0).u8(0)
  const inside = new Tables()
    .add("head", madeHead(true))
    .add("hhea", madeHhea(1))
    .add("maxp", new Bytes().u32(65536).u16(4))
    .add("cmap", mapped([segment(1)]))
    .add(
      "loca",
      new Bytes()
        .u32(0)
        .u32(0)
        .u32(square.size())
        .u32(square.size() + two.size())
        .u32(square.size() + two.size() + three.size())
    )
    .add("glyf", new Bytes().add(square.out).add(two.out).add(three.out))
    .add("hmtx", words([500, 0, 0, 0, 0]))
  shown("a point of a composite in a composite", inside.file(), (font: Font): string =>
    `${read(font, 3)}: ${out.x(8)},${out.y(8)}`
  )
  // The outline keeps its room, so what the glyph before had is still behind these.
  const place = (i: i32): string => `${out.x(i)},${out.y(i)} ${out.isOn(i)}`
  shown("past the points of a glyph after a larger one", inside.file(), (font: Font): string =>
    `${read(font, 1)}: ${place(8)}, ${place(-1)}, ends ${out.end(0)} ${out.end(1)} ${out.end(-1)}`
  )
  // 4 points and one flag, on the curve and 0 from the one before, said to be 11 of them.
  const again = words([1, 0, 0, 0, 0, 3, 0]).u8(0x39).u8(10)
  const repeated = new Tables()
    .add("head", madeHead(true))
    .add("hhea", madeHhea(1))
    .add("maxp", new Bytes().u32(65536).u16(1))
    .add("cmap", mapped([segment(1)]))
    .add("loca", new Bytes().u32(0).u32(again.size()))
    .add("glyf", again)
    .add("hmtx", words([500, 0]))
  shown("a flag for more points than there are", repeated.file(), (font: Font): string => read(font, 0))
}

export const main = (): i32 => {
  maps()
  pairs()
  outlines()
  return 0
}
