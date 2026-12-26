// What `nish/font/ttf` reads from a font that people use: the metrics, a glyph for
// each character, its width and outline, and the kerning of `GPOS`. The numbers are
// the ones that fontTools reads from the same file.
import { Font, Outline, parseFont } from "nish/font/ttf"

const kerned = (font: Font, text: string): void => {
  const row = [text]
  for (let i: i32 = 1; i < toI32(text.length); i++) {
    const left = font.glyphOf(toI32(text.charCodeAt(i - 1)))
    row.push(`${font.kern(left, font.glyphOf(toI32(text.charCodeAt(i))))}`)
  }
  console.log(row.join(" "))
}

export const main = (): i32 => {
  const read = readBytesSync("tests/fonts/roboto-subset.ttf")
  if (read.isErr()) {
    console.log("tests/fonts/roboto-subset.ttf is not there")
    return 1
  }
  const parsed = parseFont(read.value)
  if (parsed.isErr()) {
    console.log(parsed.error)
    return 1
  }
  const font = parsed.value
  console.log(`${font.unitsPerEm} ${font.ascent} ${font.descent} ${font.lineGap} ${font.glyphCount}`)
  const out = new Outline()
  for (let code: i32 = 0; code < 8300; code++) {
    const glyph = font.glyphOf(code)
    if (glyph === 0) {
      continue
    }
    if (font.outline(glyph, out).isErr()) {
      console.log(`${code}: malformed`)
      return 1
    }
    let left: f64 = 100000
    let low: f64 = 100000
    let right: f64 = -100000
    let high: f64 = -100000
    let on: i32 = 0
    for (let i: i32 = 0; i < out.points; i++) {
      left = Math.min(left, out.x(i))
      right = Math.max(right, out.x(i))
      low = Math.min(low, out.y(i))
      high = Math.max(high, out.y(i))
      on += out.isOn(i) ? 1 : 0
    }
    const box = out.points > 0 ? `${left} ${low} ${right} ${high}` : "empty"
    console.log(`${code}: ${glyph} ${font.advance(glyph)} ${out.contours} ${on}/${out.points} ${box}`)
  }
  for (const text of ["AVATAR", "To. Ty, We", "LT\"r,", "fox", "11"]) {
    kerned(font, text)
  }
  return 0
}
