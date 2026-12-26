// The lines of a text, spelled from the glyphs that show, for the `ui_text_*` programs.
import { Font, parseFont } from 'nish/font/ttf'
import { TextLines } from 'nish/ui/text'

/** The fixture font, or `null` when it cannot be read. */
export const fixture = (): Font | null => {
  const read = readBytesSync('tests/fonts/roboto-subset.ttf')
  if (read.isErr()) {
    return null
  }
  const font = parseFont(read.value)
  return font.isErr() ? null : font.value
}

// The other characters a test writes, in the order of `letters`.
const CODES: readonly i32[] = [0xe9, 0xfc, 0x2013, 0x2019, 0x2026, 0x1f600]
const LETTERS: i32 = 6

const letter = (font: Font, glyph: i32): string => {
  if (glyph === 0) {
    return '#'
  }
  for (let code: i32 = 33; code < 127; code++) {
    if (font.glyphOf(code) === glyph) {
      return String.fromCharCode(code)
    }
  }
  const letters = ['é', 'ü', '–', '’', '…', '😀']
  for (let i: i32 = 0; i < LETTERS && i < toI32(letters.length); i++) {
    if (font.glyphOf(CODES[i]) === glyph) {
      return letters[i]
    }
  }
  return '?'
}

/** The lines, with `|` between them and `#` for a glyph the font lacks. Spaces do not show. */
export const spell = (font: Font, lines: TextLines): string => {
  const rows: string[] = []
  for (let line: i32 = 0; line < lines.count(); line++) {
    const row: string[] = []
    for (let i = lines.start(line); i < lines.start(line + 1); i++) {
      row.push(letter(font, lines.glyph(i)))
    }
    rows.push(row.join(''))
  }
  return rows.join('|')
}
