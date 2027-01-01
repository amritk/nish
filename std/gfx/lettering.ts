/**
 * `nish/gfx/lettering` — text in any TrueType font, for a picture that the program
 * paints with `nish/gfx/drawing`.
 *
 *     import { Face } from "nish/ui/text"
 *     import { GfxDrawing } from "nish/gfx/drawing"
 *     import { GfxLettering, LETTERING_MIDDLE } from "nish/gfx/lettering"
 *     import { parseFont } from "nish/font/ttf"
 *
 *     // `bytes` is a TrueType file.
 *     export const letteringIn = (bytes: u8[]): GfxLettering | null => {
 *       const font = parseFont(bytes)
 *       return font.isOk() ? new GfxLettering(new Face(font.value)) : null
 *     }
 *
 *     // Writes a word in the middle of a sign, as large as the sign lets it be.
 *     export const writeSign = (words: GfxLettering, sign: GfxDrawing, word: string): boolean => {
 *       const size = words.sizeToFit(word, 64, 220)
 *       sign.begin()
 *       return words.add(sign, word, 128, 64 + words.drop(size), size, LETTERING_MIDDLE) && sign.fill()
 *     }
 *
 * The letters are outlines on the path of the drawing. They can be filled, stroked,
 * erased, clipped to or given a gradient as any other path, and `at` places them.
 *
 * A text is one line, and as wide as `TextLines` of `nish/ui/text` makes it, kerning
 * and all. A line feed in it counts as a space.
 *
 * A `GfxLettering` keeps the room that it needed for one text for the next one, and the
 * outlines of the letters that it added, up to several hundred. Make one for each font,
 * and not one for each text. To paint a text again at the same size then takes no more
 * memory when all of its letters are kept. A new letter, a larger size or a longer text
 * can take more.
 */

import { FONT_MAX_POINTS, Outline } from "../font/ttf"
import { Face, TextLines } from "../ui/text"
import { GfxDrawing } from "./drawing"

/** For `add`: the text starts at the place it is given. */
export const LETTERING_LEFT: i32 = 0

/** For `add`: the middle of the text is at the place it is given. */
export const LETTERING_MIDDLE: i32 = 1

/** For `add`: the text ends at the place it is given. */
export const LETTERING_RIGHT: i32 = 2

/** The largest size of a text, in pixels. */
export const LETTERING_MAX_SIZE: f64 = 1024

const LINE_FEED: i32 = 10
const SPACE: i32 = 32
// Wider than any text, so that it stays on one line.
const ANY_ROOM: f64 = 1e18
// What a size that came out too large by rounding is multiplied by: 1 - 2^-50. The
// size and the width it gives are a few roundings of 2^-53 each.
const A_BIT_LESS: f64 = 1 - 1 / 1125899906842624

// How many points the kept outlines can have room for when a `GfxLettering` keeps one
// more, and how many each outline counts for besides its own. A point takes about 35
// bytes, with the smaller arrays that its arrays have outgrown. A small file can have
// thousands of glyphs of `FONT_MAX_POINTS` each, and to keep them all would take
// gigabytes.
const KEPT_POINTS: f64 = 131072
const OUTLINE_COST: f64 = 128

const isSize = (size: f64): boolean => size > 0 && size <= LETTERING_MAX_SIZE

// Adds the contours of a glyph to the path, with the origin of the glyph at a point.
const trace = (drawing: GfxDrawing, outline: Outline, scale: f64, dx: f64, dy: f64): void => {
  let first: i32 = 0
  for (let c: i32 = 0; c < outline.contours; c++) {
    const end = outline.end(c)
    // `Outline` keeps to these. The test is what tells the compiler.
    if (first < 0 || first >= FONT_MAX_POINTS || end < 1 || end > FONT_MAX_POINTS) {
      return
    }
    const last = end - 1
    const sx = dx + outline.x(first) * scale
    const sy = dy - outline.y(first) * scale
    const ex = dx + outline.x(last) * scale
    const ey = dy - outline.y(last) * scale
    const isOn = outline.isOn(first)
    // A contour can start at a control point. The curve then starts at the last point,
    // or halfway to it when that is a control point too.
    const isLastOn = outline.isOn(last)
    let x0 = sx
    let y0 = sy
    if (!isOn) {
      x0 = isLastOn ? ex : (sx + ex) / 2
      y0 = isLastOn ? ey : (sy + ey) / 2
    }
    drawing.moveTo(x0, y0)
    let cx = x0
    let cy = y0
    let isBent = false
    for (let i: i32 = isOn ? first + 1 : first; i < end; i++) {
      const x = dx + outline.x(i) * scale
      const y = dy - outline.y(i) * scale
      const isPoint = outline.isOn(i)
      if (isPoint && isBent) {
        drawing.quadTo(cx, cy, x, y)
      } else if (isPoint) {
        drawing.lineTo(x, y)
      } else if (isBent) {
        drawing.quadTo(cx, cy, (cx + x) / 2, (cy + y) / 2)
      }
      isBent = !isPoint
      cx = x
      cy = y
    }
    if (isBent) {
      drawing.quadTo(cx, cy, x0, y0)
    }
    drawing.close()
    first = end
  }
}

/** Writes text in one font on the drawings it is given. */
export class GfxLettering {
  /** The font of the letters. */
  readonly face: Face
  private readonly line: TextLines = new TextLines()
  // Each glyph that was added, and its outline. `Font.outline` allocates its answer, so
  // a text that is painted again and again must not ask for it again.
  private readonly glyphs: i32[] = []
  private readonly outlines: Outline[] = []
  // What `outlines` counts for, in points.
  private points: f64 = 0
  // Where a glyph goes that is not kept.
  private readonly spare: Outline = new Outline()

  /**
   * Lettering in a font.
   *
   * @param face - the font. It stays the caller's, and can be used for other things.
   */
  constructor(face: Face) {
    this.face = face
  }

  /**
   * Adds the outlines of a line of text to the path of a drawing. A glyph that the font
   * cannot give is left out.
   *
   * @param drawing - the drawing.
   * @param text - the text, in UTF-8.
   * @param x - how far right the text is. `side` says what of the text is there.
   * @param y - how far down the line is that the letters stand on.
   * @param size - the size of the font in pixels, above 0 and up to `LETTERING_MAX_SIZE`.
   * @param side - `LETTERING_LEFT`, `LETTERING_MIDDLE` or `LETTERING_RIGHT`.
   * @returns `true`, or `false` when it refused, and then the path is as it was: the size
   *   or the side is not one there is, the outlines do not fit the path or land on a
   *   point that is not a place, or the path was refused already.
   */
  add(drawing: GfxDrawing, text: string, x: f64, y: f64, size: f64, side: i32): boolean {
    if (!isSize(size) || side < LETTERING_LEFT || side > LETTERING_RIGHT || !drawing.holdPath()) {
      return false
    }
    const { line } = this
    this.set(text, size)
    const left = x - (line.width * toF64(side)) / 2
    const scale = size / toF64(this.face.font.unitsPerEm)
    const end = line.start(1)
    for (let i: i32 = 0; i < end; i++) {
      trace(drawing, this.outline(line.glyph(i)), scale, left + line.x(i), y)
      if (!drawing.keepPath()) {
        return false
      }
    }
    return true
  }

  /**
   * How wide a text is. Spaces at its end do not count.
   *
   * @param text - the text, in UTF-8.
   * @param size - the size of the font, in pixels.
   * @returns the width in pixels, or 0 for a size that `add` refuses.
   */
  width(text: string, size: f64): f64 {
    if (!isSize(size)) {
      return 0
    }
    this.set(text, size)
    return this.line.width
  }

  /**
   * The largest size at which a text is no wider than some room.
   *
   * @param text - the text, in UTF-8.
   * @param size - the size that it has when there is room enough, in pixels. Above
   *   `LETTERING_MAX_SIZE` it counts as that.
   * @param room - how wide the text can be, in pixels.
   * @returns the size in pixels, or 0 when the size or the room is not above 0.
   */
  sizeToFit(text: string, size: f64, room: f64): f64 {
    if (!(size > 0) || !(room > 0)) {
      return 0
    }
    const most = size < LETTERING_MAX_SIZE ? size : LETTERING_MAX_SIZE
    const wide = this.width(text, most)
    if (wide <= room) {
      return most
    }
    const less = (most * room) / wide
    // The line still holds the text.
    this.line.fit(less, ANY_ROOM, 1)
    return this.line.width <= room ? less : less * A_BIT_LESS
  }

  /**
   * How far below the middle of a line its letters stand, from the height that the font
   * says it has above and below them. Add it to the middle of a sign for the `y` of
   * `add`.
   *
   * @param size - the size of the font, in pixels.
   * @returns the distance in pixels, or 0 for a size that `add` refuses.
   */
  drop(size: f64): f64 {
    const { ascent, descent, unitsPerEm } = this.face.font
    return isSize(size) ? ((toF64(ascent) + toF64(descent)) / 2) * (size / toF64(unitsPerEm)) : 0
  }

  // The outline of a glyph, which is empty for one that the font cannot give. It holds
  // until the next call.
  private outline(glyph: i32): Outline {
    const { glyphs, outlines } = this
    for (let i: i32 = 0; i < toI32(glyphs.length) && i < toI32(outlines.length); i++) {
      if (glyphs[i] === glyph) {
        return outlines[i]
      }
    }
    const isKept = this.points < KEPT_POINTS
    const made = isKept ? new Outline() : this.spare
    this.face.font.outline(glyph, made).isOk()
    if (isKept) {
      glyphs.push(glyph)
      outlines.push(made)
      // The arrays, because a glyph that the font refuses part of the way has no points
      // and still the room that they took.
      this.points += OUTLINE_COST + toF64(made.xs.length) + toF64(made.ends.length)
    }
    return made
  }

  // Puts a text on the line. A line feed goes in as a space, which would take a second
  // string with `read`.
  private set(text: string, size: f64): void {
    const { line } = this
    line.open(this.face)
    for (let i: i32 = 0; i < toI32(text.length); i++) {
      const byte = toI32(text.charCodeAt(i))
      line.byte(byte === LINE_FEED ? SPACE : byte)
    }
    line.close()
    line.fit(size, ANY_ROOM, 1)
  }
}
