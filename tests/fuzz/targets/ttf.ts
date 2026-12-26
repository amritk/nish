// The TrueType reader (`nish/font/ttf`) and the rasterizer (`nish/font/raster`)
// over a file's bytes, as a libFuzzer target: `fuzzOne` takes one input and keeps
// nothing past it, and a refusal is an `Err`, so a panic here is a finding
// (docs/security/font.md).
//
// The whole input is one font file, with no framing: a seed is a font. A font that
// is read is held to what the reader promises, for a few characters, the first and
// last glyphs and the pairs of them: every glyph a character has is one of the
// font's, an advance is inside its 16 bits, a pair is kerned by no more than the sum of
// the tables that are read, an outline's contours rise to its last point, reading a glyph
// a second time gives the same outline, and a bitmap is inside its caps with every pixel
// readable.
import { Font, Outline, FONT_MAX_POINTS, parseFont } from "nish/font/ttf"
import { Coverage, COVERAGE_MAX_SIDE, coverGlyph } from "nish/font/raster"

// "A", "V", "f", "g", an e with an acute accent, an ellipsis and two that need
// `cmap` format 12.
const CODES: readonly i32[] = [65, 86, 102, 103, 233, 8230, 65536, 1114111, 0, -1]
// Pixels an em, which is the size small fonts are read at.
const SIZE: f64 = 24
// The least and the most that 256 numbers of 16 bits add up to: a pair is looked up in
// that many tables, and each that has it adds its own.
const KERN_LEAST: i32 = -8388608
const KERN_MOST: i32 = 8388352
// The pixels an input is drawn for.
const PIXELS: i32 = 8388608

/** Panics unless `out` is an outline that the rasterizer may be handed. */
const checkOutline = (out: Outline): void => {
  if (out.points > FONT_MAX_POINTS) {
    panic("ttf: more points than FONT_MAX_POINTS")
  }
  let last: i32 = 0
  for (let i: i32 = 0; i < out.contours; i++) {
    const end = out.end(i)
    if (end < last) {
      panic("ttf: a contour that ends before the one in front of it")
    }
    last = end
  }
  if (last !== out.points) {
    panic("ttf: contours that do not end at the last point")
  }
  for (let i: i32 = 0; i < out.points; i++) {
    const far = out.x(i) + out.y(i)
    // An infinity or a NaN less itself is not 0.
    if (far - far !== 0) {
      panic("ttf: a point that is nowhere")
    }
  }
}

/** Panics unless `a` and `b` are the same outline. */
const checkSame = (a: Outline, b: Outline): void => {
  if (a.points !== b.points || a.contours !== b.contours) {
    panic("ttf: a second reading of a glyph has another shape")
  }
  for (let i: i32 = 0; i < a.points; i++) {
    if (a.x(i) !== b.x(i) || a.y(i) !== b.y(i) || a.isOn(i) !== b.isOn(i)) {
      panic("ttf: a second reading of a glyph has another point")
    }
  }
}

/** Reads and draws one glyph, and answers how many pixels its bitmap has. */
const probe = (font: Font, glyph: i32, out: Outline, again: Outline, bitmap: Coverage): i32 => {
  const width = font.advance(glyph)
  if (width < 0 || width > 65535) {
    panic("ttf: an advance outside 16 bits")
  }
  if (font.outline(glyph, out).isErr()) {
    if (font.outline(glyph, again).isOk()) {
      panic("ttf: a refused glyph that a second reading takes")
    }
    return 0
  }
  checkOutline(out)
  if (font.outline(glyph, again).isErr()) {
    panic("ttf: a glyph that a second reading refuses")
  }
  checkSame(out, again)
  const drawn = coverGlyph(out, SIZE / toF64(font.unitsPerEm), 0.25, bitmap)
  if (bitmap.width > COVERAGE_MAX_SIDE || bitmap.height > COVERAGE_MAX_SIDE) {
    panic("ttf: a bitmap over COVERAGE_MAX_SIDE")
  }
  if (!drawn && bitmap.width + bitmap.height !== 0) {
    panic("ttf: a refused bitmap that is not empty")
  }
  if (bitmap.width > 0 && bitmap.at(bitmap.width, 0) !== 0) {
    panic("ttf: a pixel outside the bitmap")
  }
  return bitmap.width * bitmap.height
}

/** One font, read whole and then asked for a few of its glyphs. */
export const fuzzOne = (data: u8[]): void => {
  const parsed = parseFont(data)
  if (parsed.isErr()) {
    if (!parsed.error.startsWith("font: ")) {
      panic("ttf: a refusal that does not say font")
    }
    return
  }
  const font = parsed.value
  const count = font.glyphCount
  if (count < 1 || count > 65535 || font.unitsPerEm < 16 || font.unitsPerEm > 16384) {
    panic("ttf: a font without an em or a glyph")
  }
  const glyphs: i32[] = [0, count - 1, count]
  for (const code of CODES) {
    const glyph = font.glyphOf(code)
    if (glyph < 0 || glyph >= count) {
      panic("ttf: a character with a glyph that is not in the font")
    }
    glyphs.push(glyph)
  }
  for (let glyph: i32 = 1; glyph < 12; glyph++) {
    glyphs.push(glyph)
  }
  const out = new Outline()
  const again = new Outline()
  const bitmap = new Coverage()
  let before: i32 = 0
  // An input has a second. A font of nothing but the largest glyphs would spend it
  // on their pixels.
  let pixels: i32 = PIXELS
  for (const glyph of glyphs) {
    const kern = font.kern(before, glyph)
    if (kern < KERN_LEAST || kern > KERN_MOST) {
      panic("ttf: a kerning over what its tables add up to")
    }
    pixels -= probe(font, glyph, out, again, bitmap)
    if (pixels < 0) {
      return
    }
    before = glyph
  }
}
