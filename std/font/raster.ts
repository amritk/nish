/**
 * nish/font/raster — draws the outline of a glyph as a bitmap of how much of each
 * pixel it covers.
 *
 * ```ts
 * import { Outline, parseFont } from "nish/font/ttf"
 * import { Coverage, coverGlyph } from "nish/font/raster"
 *
 * export const main = (): i32 => {
 *   const read = readBytesSync("Roboto-Regular.ttf")
 *   if (read.isErr()) {
 *     return 1
 *   }
 *   const parsed = parseFont(read.value)
 *   if (parsed.isErr()) {
 *     return 1
 *   }
 *   const font = parsed.value
 *   const outline = new Outline()
 *   if (font.outline(font.glyphOf(65), outline).isErr()) {
 *     return 1
 *   }
 *   // An "A" of 16 pixels.
 *   const bitmap = new Coverage()
 *   coverGlyph(outline, 16 / toF64(font.unitsPerEm), 0, bitmap)
 *   for (let y: i32 = 0; y < bitmap.height; y++) {
 *     const row: string[] = []
 *     for (let x: i32 = 0; x < bitmap.width; x++) {
 *       row.push(bitmap.at(x, y) > 127 ? "#" : ".")
 *     }
 *     console.log(row.join(""))
 *   }
 *   return 0
 * }
 * ```
 *
 * The coverage is exact for the straight lines the curves are cut into. They stay
 * within a fortieth of a pixel of the curve, unless it bends so far that the 128
 * lines a curve may have are too few, as one across most of the largest bitmap can.
 * Nothing is hinted, so a stem is as soft as the pixels it falls between. Where two
 * contours overlap, the coverage is that of the two together, up to a whole pixel.
 *
 * An outline comes from an untrusted font, so a bitmap has at most
 * `COVERAGE_MAX_SIDE` pixels a side, and an outline that crosses more pixels than
 * `COVERAGE_MAX_STEPS` is refused. Nothing here can panic.
 *
 * The method, signed areas in each row that are then added up from left to right, is
 * that of font-rs (https://github.com/raphlinus/font-rs, `src/raster.rs`) and of the
 * smooth rasterizer of FreeType. The code is written here and not taken from either.
 */
import { FONT_MAX_POINTS, Outline } from "nish/font/ttf"

/** The most pixels a bitmap may have on a side. */
export const COVERAGE_MAX_SIDE: i32 = 2048
/** The most pixels that all the lines of an outline may cross. */
export const COVERAGE_MAX_STEPS: i32 = 1048576

// The most lines one curve is cut into, and the most cells there are.
const MAX_LINES: i32 = 128
const MAX_CELLS: i32 = 4198400
// Four times the distance a line may be from its curve, in pixels.
const BEND: f64 = 0.1

const NONE: f64 = 0
const HALF: f64 = 0.5
const WHOLE: f64 = 1
const LEVELS: f64 = 255

const lesser = (a: f64, b: f64): f64 => (a < b ? a : b)

const larger = (a: f64, b: f64): f64 => (a > b ? a : b)

const magnitude = (v: f64): f64 => (v < 0 ? -v : v)

// `v` rounded down, and from `low` to `high`.
/** @internal */
export const floored = (v: f64, low: i32, high: i32): i32 => {
  if (v > toF64(low)) {
    return v < toF64(high) ? toI32(Math.floor(v)) : high
  }
  return low
}

/**
 * A bitmap of coverage. One can be lent to `coverGlyph` again and again: it keeps
 * its room.
 */
export class Coverage {
  // The cover of each pixel, a row after the other, and while a glyph is drawn how
  // much it changes from the pixel on the left: a row has a cell more than it has
  // pixels, for what changes after the last one.
  private readonly cells: f64[] = []
  /** @internal */
  readonly alpha: u8[] = []
  /** How far the first column is to the right of the origin of the glyph, in pixels. */
  left: i32 = 0
  /** How far the first row is below the baseline: a negative number above it. */
  top: i32 = 0
  /** How many pixels a row has. */
  width: i32 = 0
  /** How many rows there are. */
  height: i32 = 0
  // What the lines may still cross.
  private steps: f64 = 0

  /**
   * How much of a pixel is covered.
   *
   * @param x - the column, from 0 on the left.
   * @param y - the row, from 0 at the top.
   * @returns 0 for none of it to 255 for all, and 0 outside the bitmap.
   */
  at(x: i32, y: i32): i32 {
    const { alpha, width, height } = this
    if (x < 0 || x >= width || y < 0 || y >= height) {
      return 0
    }
    if (width < 1 || x >= COVERAGE_MAX_SIDE || y >= COVERAGE_MAX_SIDE || width > COVERAGE_MAX_SIDE) {
      return 0
    }
    const i = y * width + x
    return i >= 0 && i < toI32(alpha.length) ? toI32(alpha[i]) : 0
  }

  // Makes room for a bitmap with nothing in it. `false` is one that is too large.
  /** @internal */
  open(left: f64, top: f64, right: f64, bottom: f64): boolean {
    const { cells, alpha } = this
    this.width = 0
    this.height = 0
    const across = right - left
    const down = bottom - top
    if (
      !(across >= 0 && across <= toF64(COVERAGE_MAX_SIDE) && down >= 0 && down <= toF64(COVERAGE_MAX_SIDE))
    ) {
      return false
    }
    const width = floored(across, 0, COVERAGE_MAX_SIDE)
    const height = floored(down, 0, COVERAGE_MAX_SIDE)
    this.left = floored(left, -MAX_CELLS, MAX_CELLS)
    this.top = floored(top, -MAX_CELLS, MAX_CELLS)
    this.width = width
    this.height = height
    this.steps = toF64(COVERAGE_MAX_STEPS)
    if (width < 0 || width > COVERAGE_MAX_SIDE || height < 0 || height > COVERAGE_MAX_SIDE) {
      return false
    }
    const count = (width + 1) * height
    const had = toI32(cells.length)
    for (let i: i32 = 0; i < count && i < had; i++) {
      cells[i] = NONE
    }
    for (let i: i32 = had; i < count; i++) {
      cells.push(NONE)
    }
    const pixels = width * height
    for (let i: i32 = toI32(alpha.length); i < pixels; i++) {
      alpha.push(toU8(0))
    }
    return true
  }

  // Adds the edge from one point to another, in pixels from the corner of the
  // bitmap. An edge changes the cover of every pixel on its right by the height it
  // has in the row, with the sign of its direction, so only the pixels it crosses
  // are written: what is on the left of the edge in a pixel is taken from that one
  // and given to the next. `false` is an edge past what an outline may cross.
  /** @internal */
  line(x0: f64, y0: f64, x1: f64, y1: f64): boolean {
    const { width, height } = this
    this.steps -= magnitude(x1 - x0) + magnitude(y1 - y0) + WHOLE
    if (!(this.steps > 0)) {
      return false
    }
    if (y0 === y1) {
      return true
    }
    const sign: f64 = y0 < y1 ? WHOLE : -WHOLE
    const top = lesser(y0, y1)
    const bottom = larger(y0, y1)
    const from = y0 < y1 ? x0 : x1
    const slope = (x1 - x0) / (y1 - y0)
    const end = floored(Math.ceil(bottom), 0, height)
    for (let row: i32 = floored(top, 0, height); row < end; row++) {
      const upper = larger(top, toF64(row))
      const lower = lesser(bottom, toF64(row) + 1)
      const a = from + (upper - top) * slope
      const b = from + (lower - top) * slope
      this.span(row, lesser(a, b), larger(a, b), (lower - upper) * sign, width)
    }
    return true
  }

  // One row of an edge: `cover` of it, spread evenly from `x0` to `x1`.
  private span(row: i32, x0: f64, x1: f64, cover: f64, width: i32): void {
    const { cells } = this
    if (row < 0 || row >= COVERAGE_MAX_SIDE || width < 1 || width > COVERAGE_MAX_SIDE) {
      return
    }
    const start = row * (width + 1)
    const across = x1 - x0
    // An edge that stands on the line between two pixels ends before it starts, and
    // is still one the pixel on its right begins with.
    const first = floored(x0, 0, width - 1)
    const last = floored(Math.ceil(x1) - 1, first, width - 1)
    let done = NONE
    for (let column: i32 = first; column <= last; column++) {
      if (column < 0 || column >= COVERAGE_MAX_SIDE) {
        return
      }
      const left = larger(x0, toF64(column))
      const right = lesser(x1, toF64(column) + 1)
      // The last pixel takes what is left, so that rounding cannot leave a trail.
      const part = column === last || !(across > 0) ? cover - done : (cover * (right - left)) / across
      const beside = (left + right) * HALF - toF64(column)
      const i = start + column
      if (i >= 0 && i + 1 < toI32(cells.length)) {
        cells[i] += part * (WHOLE - beside)
        cells[i + 1] += part * beside
      }
      done += part
    }
  }

  // Adds the changes up to the cover, and rounds it.
  /** @internal */
  close(): void {
    const { cells, alpha, width, height } = this
    let i: i32 = 0
    let to: i32 = 0
    const count = toI32(cells.length)
    for (let y: i32 = 0; y < height; y++) {
      let sum = NONE
      for (let x: i32 = 0; x < width; x++) {
        if (i < 0 || i >= toI32(cells.length) || to < 0 || to >= toI32(alpha.length)) {
          return
        }
        sum += cells[i]
        const level = floored(magnitude(sum) * LEVELS + HALF, 0, 255)
        alpha[to] = toU8(level)
        i++
        to++
      }
      if (i < count) {
        i++
      }
    }
  }
}

// Draws the edges of a glyph.
class Pen {
  private readonly out: Coverage
  private x: f64 = 0
  private y: f64 = 0

  constructor(out: Coverage, x: f64, y: f64) {
    this.out = out
    this.x = x
    this.y = y
  }

  line(x: f64, y: f64): boolean {
    const fits = this.out.line(this.x, this.y, x, y)
    this.x = x
    this.y = y
    return fits
  }

  // The curve from where the pen is, cut into lines of the same share of it.
  curve(cx: f64, cy: f64, x: f64, y: f64): boolean {
    const { x: x0, y: y0 } = this
    const bendX = x0 - 2 * cx + x
    const bendY = y0 - 2 * cy + y
    const bend = Math.sqrt(bendX * bendX + bendY * bendY) / BEND
    const count = floored(Math.ceil(Math.sqrt(bend)), 1, MAX_LINES)
    for (let i: i32 = 1; i < count; i++) {
      const t = toF64(i) / toF64(count)
      const u = WHOLE - t
      if (!this.line(u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y)) {
        return false
      }
    }
    return this.line(x, y)
  }
}

/**
 * Draws a glyph.
 *
 * @param outline - its outline.
 * @param scale - the pixels a font unit has: the font size over `unitsPerEm`.
 * @param shift - how far to the right of a whole pixel the origin of the glyph is,
 *   in pixels.
 * @param out - what to draw into. What it held is gone.
 * @returns `true`, or `false` with an empty bitmap for a glyph over
 *   `COVERAGE_MAX_SIDE` or `COVERAGE_MAX_STEPS`, or a `scale` that is not above 0.
 *   An outline without points has an empty bitmap and is `true`.
 */
export const coverGlyph = (outline: Outline, scale: f64, shift: f64, out: Coverage): boolean => {
  if (outline.points === 0) {
    return out.open(0, 0, 0, 0)
  }
  // The control points are in the box too, which the curves can stay inside of.
  let left = outline.x(0)
  let right = left
  let low = outline.y(0)
  let high = low
  for (let i: i32 = 1; i < outline.points; i++) {
    left = lesser(left, outline.x(i))
    right = larger(right, outline.x(i))
    low = lesser(low, outline.y(i))
    high = larger(high, outline.y(i))
  }
  const x = Math.floor(left * scale + shift)
  const y = Math.floor(-high * scale)
  const isOpen = out.open(x, y, Math.ceil(right * scale + shift), Math.ceil(-low * scale))
  if (!isOpen || !(scale > 0) || !drawContours(outline, scale, shift - x, -y, out)) {
    out.open(0, 0, 0, 0)
    return false
  }
  out.close()
  return true
}

// Draws every contour, with the origin of the glyph at a point of the bitmap.
const drawContours = (outline: Outline, scale: f64, dx: f64, dy: f64, out: Coverage): boolean => {
  let first: i32 = 0
  for (let c: i32 = 0; c < outline.contours; c++) {
    const end = outline.end(c)
    if (first < 0 || first >= FONT_MAX_POINTS || end > FONT_MAX_POINTS || end < 1) {
      return false
    }
    const last = end - 1
    // A contour can start between two control points, or at one whose last point is
    // on the curve.
    const sx = outline.x(first) * scale + dx
    const sy = dy - outline.y(first) * scale
    const ex = outline.x(last) * scale + dx
    const ey = dy - outline.y(last) * scale
    const isOn = outline.isOn(first)
    // Between two points off the curve, one halfway is on it.
    const midX = outline.isOn(last) ? ex : (sx + ex) * HALF
    const midY = outline.isOn(last) ? ey : (sy + ey) * HALF
    const x0 = isOn ? sx : midX
    const y0 = isOn ? sy : midY
    const pen = new Pen(out, x0, y0)
    let cx = NONE
    let cy = NONE
    let isBent = false
    for (let i: i32 = isOn ? first + 1 : first; i < end; i++) {
      const x = outline.x(i) * scale + dx
      const y = dy - outline.y(i) * scale
      const isPoint = outline.isOn(i)
      let fits = true
      if (isPoint) {
        fits = isBent ? pen.curve(cx, cy, x, y) : pen.line(x, y)
      } else if (isBent) {
        fits = pen.curve(cx, cy, (cx + x) * HALF, (cy + y) * HALF)
      }
      if (!fits) {
        return false
      }
      isBent = !isPoint
      cx = x
      cy = y
    }
    if (!(isBent ? pen.curve(cx, cy, x0, y0) : pen.line(x0, y0))) {
      return false
    }
    first = end
  }
  return true
}
