// The bitmaps of `nish/font/raster`: shapes whose cover is known to the pixel,
// Roboto at small sizes and at each quarter of a pixel, and what is refused.
import { Coverage, coverGlyph } from "nish/font/raster"
import { Outline, parseFont } from "nish/font/ttf"
import { GLYPH_EMPTY, GLYPH_PAIR, GLYPH_ROUND, GLYPH_SQUARE, madeFont } from "../font_made/make"

// The most pixels a side and the most edges across them are written out, not read
// from the module, so that a cap that is raised fails here (docs/security/font.md, FONT-1).
const LARGEST: i32 = 2048
const DIGITS: string = "0123456789abcdef"

const two = (v: i32): string => {
  const high = v >> 4
  const low = v & 15
  return high >= 0 && high < 16 ? DIGITS.slice(high, high + 1) + DIGITS.slice(low, low + 1) : "??"
}

const show = (title: string, c: Coverage): void => {
  console.log(`${title}: ${c.width}x${c.height} at ${c.left},${c.top}`)
  for (let y: i32 = 0; y < c.height; y++) {
    const row: string[] = []
    for (let x: i32 = 0; x < c.width; x++) {
      row.push(two(c.at(x, y)))
    }
    console.log(row.join(""))
  }
}

const made = (): i32 => {
  const parsed = parseFont(madeFont(true, true))
  if (parsed.isErr()) {
    return 1
  }
  const font = parsed.value
  const out = new Outline()
  const c = new Coverage()
  const draw = (title: string, glyph: i32, scale: f64, shift: f64): void => {
    const isRead = font.outline(glyph, out).isOk()
    const isDrawn = coverGlyph(out, scale, shift, c)
    if (c.width > 40) {
      console.log(`${title}: ${isRead} ${isDrawn} ${c.width}x${c.height}`)
    } else {
      show(`${title}: ${isRead} ${isDrawn}`, c)
    }
  }
  const nought: f64 = 0
  const none = nought / nought
  // The square is 400 units, 200 from the left and on the baseline.
  draw("4 pixels", GLYPH_SQUARE, 0.01, 0)
  draw("a quarter to the right", GLYPH_SQUARE, 0.01, 0.25)
  draw("half a pixel to the right", GLYPH_SQUARE, 0.01, 0.5)
  draw("3 pixels and a half", GLYPH_SQUARE, 0.00875, 0)
  draw("a tenth of a pixel", GLYPH_SQUARE, 0.00025, 0)
  draw("a hole", 0, 0.01, 0)
  draw("no point on the curve", GLYPH_ROUND, 0.012, 0)
  draw("two parts", GLYPH_PAIR, 0.01, 0)
  draw("nothing", GLYPH_EMPTY, 0.01, 0)
  draw("nothing at no scale", GLYPH_EMPTY, 0, 0)
  draw("nothing at a scale below none", GLYPH_EMPTY, -0.01, 0)
  draw("no scale", GLYPH_SQUARE, 0, 0)
  draw("a scale below none", GLYPH_SQUARE, -0.01, 0)
  draw("a scale that is no number", GLYPH_SQUARE, none, 0)
  draw("a shift that is no number", GLYPH_SQUARE, 0.01, none)
  draw("the largest side", GLYPH_SQUARE, toF64(LARGEST) / 400, 0)
  draw("a side that is larger", GLYPH_SQUARE, toF64(LARGEST + 1) / 400, 0)
  // Every pixel of this one is covered, so a row read past its end shows the next.
  draw("covered to each side", GLYPH_SQUARE, 0.01, 0)
  console.log(`outside: ${c.at(-1, 1)} ${c.at(1, -1)} ${c.at(c.width, 0)} ${c.at(1, c.height)}`)
  return 0
}

// An edge costs its width, its height and 1, so 255 edges from corner to corner of
// the largest bitmap fit in the 1,048,576 steps there are, and 256 do not.
const steps = (): void => {
  const out = new Outline()
  const c = new Coverage()
  const side = toF64(LARGEST)
  for (let edges: i32 = 254; edges <= 256; edges += 2) {
    out.clear()
    for (let i: i32 = 0; i < edges; i++) {
      const to: f64 = i % 2 === 0 ? 0 : side
      out.point(1)
      out.place(i, to, to)
    }
    out.close(edges)
    const isDrawn = coverGlyph(out, 1, 0, c)
    console.log(`${edges} edges: ${isDrawn} ${c.width}x${c.height}`)
  }
}

/** Adds a box to an outline, by its corners. */
const box = (out: Outline, left: f64, bottom: f64, right: f64, top: f64): void => {
  const at = out.points
  for (let i: i32 = 0; i < 4; i++) {
    out.point(1)
  }
  out.place(at, left, bottom)
  out.place(at + 1, left, top)
  out.place(at + 2, right, top)
  out.place(at + 3, right, bottom)
  out.close(at + 4)
}

// Each side has the cap for itself: these are over it one way, and small the other way.
const sides = (): void => {
  const out = new Outline()
  const c = new Coverage()
  const over = toF64(LARGEST) + 1
  const draw = (title: string, right: f64, top: f64): void => {
    out.clear()
    box(out, 0, 0, right, top)
    const isDrawn = coverGlyph(out, 1, 0, c)
    console.log(`${title}: ${isDrawn} ${c.width}x${c.height}`)
  }
  draw("the widest", toF64(LARGEST), 10)
  draw("a pixel too wide", over, 10)
  draw("the highest", 10, toF64(LARGEST))
  draw("a pixel too high", 10, over)
}

// Edges that stand on the line between two pixels, in the middle of the bitmap.
const columns = (): void => {
  const out = new Outline()
  const c = new Coverage()
  box(out, 0, 0, 1, 1)
  box(out, 2, 0, 3, 1)
  coverGlyph(out, 1, 0, c)
  show("two bars a pixel apart", c)
  out.clear()
  // A stem of 2 pixels, and an arm that starts on its right side and is half a pixel high.
  box(out, 0, 0, 2, 3)
  box(out, 2, 1, 5, 1.5)
  coverGlyph(out, 1, 0, c)
  show("an arm on a stem", c)
}

// A contour whose first point is off the curve starts at its last one, or halfway to
// it when that is off the curve too.
const starts = (): void => {
  const out = new Outline()
  const c = new Coverage()
  for (let last: i32 = 1; last >= 0; last--) {
    out.clear()
    out.point(0)
    out.point(1)
    out.point(last)
    out.place(0, 0, 10)
    out.place(1, 10, 10)
    out.place(2, 10, 0)
    out.close(3)
    coverGlyph(out, 1, 0, c)
    show(last === 1 ? "a start on the last point" : "a start halfway to the last point", c)
  }
}

// A glyph far from its origin is placed as far as a bitmap can be.
const far = (): void => {
  const out = new Outline()
  const c = new Coverage()
  out.point(1)
  out.place(0, 32767, 0)
  out.close(1)
  const isDrawn = coverGlyph(out, 1000, 0, c)
  console.log(`far to the right: ${isDrawn} ${c.width}x${c.height} at ${c.left},${c.top}`)
}

const roboto = (): i32 => {
  const read = readBytesSync("tests/fonts/roboto-subset.ttf")
  if (read.isErr()) {
    console.log("tests/fonts/roboto-subset.ttf is not there")
    return 1
  }
  const parsed = parseFont(read.value)
  if (parsed.isErr()) {
    return 1
  }
  const font = parsed.value
  const out = new Outline()
  const c = new Coverage()
  const text = "ag&@"
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    if (font.outline(font.glyphOf(toI32(text.charCodeAt(i))), out).isErr()) {
      return 1
    }
    coverGlyph(out, 14 / toF64(font.unitsPerEm), 0, c)
    show(`${text.slice(i, i + 1)} at 14`, c)
  }
  if (font.outline(font.glyphOf(82), out).isErr()) {
    return 1
  }
  for (let quarter: i32 = 0; quarter < 4; quarter++) {
    coverGlyph(out, 12 / toF64(font.unitsPerEm), toF64(quarter) / 4, c)
    show(`R at 12 and ${quarter} quarters`, c)
  }
  return 0
}

export const main = (): i32 => {
  steps()
  sides()
  columns()
  starts()
  far()
  return made() + roboto()
}
