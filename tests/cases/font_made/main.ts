// The tables Roboto has not got: a character map of format 12 and a listed segment
// of format 4, `kern`, offsets of both sizes, and each way a composite places a part.
import { Font, Outline, parseFont } from "nish/font/ttf"
import { GLYPH_LOOP, GLYPHS, madeFont } from "./make"

const show = (font: Font, out: Outline, glyph: i32): void => {
  const row = [`glyph ${glyph}`, `${font.advance(glyph)}`]
  const read = font.outline(glyph, out)
  if (read.isErr()) {
    row.push(read.error)
  } else {
    for (let i: i32 = 0; i < out.contours; i++) {
      row.push(`end ${out.end(i)}`)
    }
    for (let i: i32 = 0; i < out.points; i++) {
      row.push(`${out.x(i)},${out.y(i)}${out.isOn(i) ? "" : "~"}`)
    }
  }
  console.log(row.join(" "))
}

const read = (title: string, bytes: u8[]): void => {
  const parsed = parseFont(bytes)
  if (parsed.isErr()) {
    console.log(`${title}: ${parsed.error}`)
    return
  }
  const font = parsed.value
  console.log(`${title}: ${font.unitsPerEm} ${font.ascent} ${font.descent} ${font.lineGap} ${font.glyphCount}`)
  const codes: i32[] = [-1, 0, 64, 65, 66, 67, 68, 69, 70, 65535, 65536, 0x1f600, 0x1f601, 0x1f602, 1114112]
  console.log(codes.map((code: i32): string => `${code}=${font.glyphOf(code)}`).join(" "))
  const out = new Outline()
  for (let g: i32 = -1; g <= GLYPHS; g++) {
    show(font, out, g)
  }
  // The outline that is reused is the same as a new one, and a refused one is empty.
  show(font, out, 1)
  const refused = font.outline(GLYPH_LOOP, out).isErr()
  console.log(`${refused} ${out.points} ${out.contours} ${out.x(0)} ${out.y(0)} ${out.isOn(0)} ${out.end(0)}`)
  console.log(
    `kern ${font.kern(1, 2)} ${font.kern(2, 1)} ${font.kern(1, 1)} ${font.kern(-1, 2)} ${font.kern(1, 65536)}`
  )
}

export const main = (): i32 => {
  read("narrow, short", madeFont(false, false))
  read("wide, long", madeFont(true, true))
  return 0
}
