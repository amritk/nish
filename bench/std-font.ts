// The font reader and the rasterizer (std/font/ttf.ts and std/font/raster.ts) under
// an instruction count. The font is tests/fonts/roboto-subset.ttf, which bench/run.mjs
// places beside the binary. A round measures a line of 32 characters with its
// kerning and draws one of the 95 printable ASCII glyphs at one of four sizes and
// quarters of a pixel, and one round in 32 reads the font again. It prints a sum
// over the widths and over the pixels.
import { Coverage, coverGlyph } from "nish/font/raster"
import { Font, Outline, parseFont } from "nish/font/ttf"

const FILE: string = "font.ttf"

/** What the characters `from` to `from + 31` measure, in font units. */
const measure = (font: Font, from: i32): i32 => {
  let wide: i32 = 0
  let left: i32 = 0
  for (let i: i32 = 0; i < 32; i++) {
    const glyph = font.glyphOf(((from * 7 + i * 5) & 63) + 32)
    wide = (wide + font.advance(glyph) + font.kern(left, glyph)) & 16777215
    left = glyph
  }
  return wide
}

/** The pixels of a bitmap, added up. */
const ink = (c: Coverage): i32 => {
  let sum: i32 = 0
  for (let y: i32 = 0; y < c.height; y++) {
    for (let x: i32 = 0; x < c.width; x++) {
      sum = (sum + c.at(x, y)) & 16777215
    }
  }
  return sum
}

export const main = (): i32 => {
  const n: i32 = 3000 // bench:n
  const read = readBytesSync(FILE)
  if (read.isErr()) {
    console.log("std-font: font.ttf is not there")
    return 1
  }
  const bytes = read.value
  const outline = new Outline()
  const bitmap = new Coverage()
  let sum: i32 = 0
  const first = parseFont(bytes)
  if (first.isErr()) {
    console.log(first.error)
    return 1
  }
  let font = first.value
  for (let k: i32 = 0; k < n; k++) {
    if ((k & 31) === 31) {
      const again = parseFont(bytes)
      if (again.isErr()) {
        console.log(again.error)
        return 1
      }
      font = again.value
    }
    if (font.outline(font.glyphOf((k % 95) + 32), outline).isErr()) {
      console.log("std-font: a glyph was refused")
      return 1
    }
    const size: f64 = 12 + toF64((k >> 2) & 3) * 6
    coverGlyph(outline, size / toF64(font.unitsPerEm), toF64(k & 3) / 4, bitmap)
    sum = (sum + measure(font, k) + ink(bitmap)) & 16777215
  }
  console.log(`${sum}`)
  return 0
}
