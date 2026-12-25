/**
 * `nish/ui/paint-cpu` — draws a `nish/ui/display-list` into a `nish/term-pixels`
 * `Framebuffer`, with no GPU. `UiApp` draws with it, and it is the reference that
 * a GPU painter is compared with.
 *
 *     import { DisplayList, opaque, Shape } from "nish/ui/display-list"
 *     import { CpuPainter } from "nish/ui/paint-cpu"
 *
 *     export const main = (): i32 => {
 *       const list = new DisplayList()
 *       list.fill(new Shape().place(1, 1, 6, 6), opaque(0x3366cc))
 *       const painter = new CpuPainter()
 *       if (!painter.resize(8, 8)) {
 *         return 1
 *       }
 *       painter.clear(0xffffff)
 *       painter.draw(list)
 *       return painter.pixel(4, 4) === 0x3366cc && painter.pixel(0, 0) === 0xffffff ? 0 : 1
 *     }
 *
 * **An edge is smoothed by distance.** The part of a pixel that a shape covers is
 * 0.5 less the distance from the pixel's centre to the shape's edge, held to 0 and
 * 1. So an edge on a whole pixel is sharp. A shape thinner than a pixel may come out
 * heavier than its area, and a gap that thin, as a sweep of 359.99 degrees leaves in
 * a ring, wider than it is. The distance to a round box follows Inigo Quilez's
 * published description, "2D distance functions", with each corner on its own so
 * that a radius may reach past the middle.
 *
 * **Colours mix as sRGB numbers**, as in a browser, and not as light.
 *
 * **A shadow is an approximation**, after Evan Wallace's published description,
 * "Fast Rounded Rectangle Shadows": exact across, and four samples down.
 */

import { Coverage } from "../font/raster"
import { Outline } from "../font/ttf"
import { rasterText } from "../raster"
import { Framebuffer, tryFramebuffer } from "../term-pixels"
import { ATLAS_SHIFTS, ATLAS_SIDE, drawGlyph, GlyphAtlas } from "./atlas"
import { DisplayList, EXTRA, GLYPH_BYTES, Op, OPS, STOPS } from "./display-list"
import { Paint } from "./paint"
import { Face } from "./text"

const NONE: f64 = 0
const HALF: f64 = 0.5
const FULL: f64 = 1
const BRIGHTEST: f64 = 255
const DEGREE: f64 = 0.017453292519943295
const TURN: f64 = 360
const NO_PIXEL: i32 = 0
// The parts of a pixel that the places of the glyphs of a run are in, and that a glyph is drawn at.
const PARTS: f64 = 64
const QUARTERS: f64 = toF64(ATLAS_SHIFTS)
// Further out than a glyph is that has a pixel in the picture.
const FARTHEST: i32 = 1000000
// The place of a glyph that no atlas has.
const NOWHERE: i32 = -1
const WHITE: i32 = 1
// More clips than memory holds, and few enough that their products fit.
const DEEPEST: i32 = 100000000
const LOWEST: i64 = -100000000

// The font is ASCII 32 to 126, in cells of 6 by 7 font pixels whose last column is blank.
const GLYPHS: string =
  " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~"
const GLYPH_COUNT: i32 = 95
const GLYPH_FIRST: i32 = 32
const GLYPH_UNKNOWN: i32 = 31
const GLYPH_ACROSS: i32 = 6
const GLYPH_DOWN: i32 = 7
const FONT_ACROSS: i32 = 570
const FONT_PIXELS: i32 = 3990

const least = (a: f64, b: f64): f64 => (a < b ? a : b)

const most = (a: f64, b: f64): f64 => (a > b ? a : b)

const size = (v: f64): f64 => (v < 0 ? -v : v)

const root = (v: f64): f64 => (v > 0 ? Math.sqrt(v) : NONE)

const unit = (v: f64): f64 => {
  if (v > 0) {
    return v < 1 ? v : FULL
  }
  return NONE
}

const covered = (distance: f64): f64 => unit(HALF - distance)

const channel = (colour: u32, shift: u32): f64 => toF64((colour >> shift) & 0xff)

// `v` as a whole number from `low` to `high`, rounded down.
const whole = (v: f64, low: i32, high: i32): i32 => {
  if (v > toF64(low)) {
    return v < toF64(high) ? toI32(Math.floor(v)) : high
  }
  return low
}

const larger = (a: i32, b: i32): i32 => (a > b ? a : b)

// The count after pushing one more, and the place of the last one, which is -1 when there is none.
const after = (count: i32): i32 => (count < DEEPEST ? count + 1 : count)

const before = (count: i32): i32 => (count > 0 ? count - 1 : -1)

const lesser = (a: i32, b: i32): i32 => (a < b ? a : b)

// The sum and the difference of two places that are in the picture or near it, which no other is asked for.
const near = (v: i64): i32 => (v > LOWEST && v < toI64(DEEPEST) ? toI32(v) : 0)

const plus = (a: i32, b: i32): i32 => near(toI64(a) + toI64(b))

const less = (a: i32, b: i32): i32 => near(toI64(a) - toI64(b))

// Two bytes of a glyph run, the lowest first.
const pair = (list: DisplayList, at: i32): i32 =>
  at < OPS ? toI32(list.byte(at)) | (toI32(list.byte(at + 1)) << 8) : 0

// Abramowitz and Stegun, 7.1.27, which is within 0.0005: an eighth of a level.
const erf = (x: f64): f64 => {
  const a = size(x)
  const p = 1 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)))
  const q = p * p
  const v = 1 - 1 / (q * q)
  return x < 0 ? -v : v
}

const bell = (x: f64, sigma: f64): f64 =>
  Math.exp((-x * x) / (2 * sigma * sigma)) / (2.5066282746310002 * sigma)

/** A box with four corners, ready to ask how much of a pixel it covers. */
class Round {
  left: f64 = 0
  top: f64 = 0
  right: f64 = 0
  bottom: f64 = 0
  topLeft: f64 = 0
  topRight: f64 = 0
  bottomRight: f64 = 0
  bottomLeft: f64 = 0
  // The columns `span` found.
  from: i32 = 0
  to: i32 = 0

  load(list: DisplayList, op: i32): void {
    this.left = list.num(op, 0)
    this.top = list.num(op, 1)
    this.right = this.left + list.num(op, 2)
    this.bottom = this.top + list.num(op, 3)
    this.topLeft = list.num(op, 4)
    this.topRight = list.num(op, 5)
    this.bottomRight = list.num(op, 6)
    this.bottomLeft = list.num(op, 7)
  }

  // Takes the inner edge of a border whose outer edge is `outer`.
  inside(outer: Round, left: f64, top: f64, right: f64, bottom: f64): void {
    this.left = outer.left + left
    this.top = outer.top + top
    this.right = outer.right - right
    this.bottom = outer.bottom - bottom
    this.topLeft = most(outer.topLeft - most(left, top), NONE)
    this.topRight = most(outer.topRight - most(right, top), NONE)
    this.bottomRight = most(outer.bottomRight - most(right, bottom), NONE)
    this.bottomLeft = most(outer.bottomLeft - most(left, bottom), NONE)
  }

  isEmpty(): boolean {
    return this.right <= this.left || this.bottom <= this.top
  }

  // Whether its edges fall between pixels and its corners are square, so that a whole pixel is in or out.
  isSharp(): boolean {
    return (
      this.topLeft === 0 &&
      this.topRight === 0 &&
      this.bottomRight === 0 &&
      this.bottomLeft === 0 &&
      Math.floor(this.left) === this.left &&
      Math.floor(this.top) === this.top &&
      Math.floor(this.right) === this.right &&
      Math.floor(this.bottom) === this.bottom
    )
  }

  coverage(x: f64, y: f64): f64 {
    if (this.isEmpty()) {
      return NONE
    }
    const left = x - this.left
    const top = y - this.top
    const right = this.right - x
    const bottom = this.bottom - y
    const across = -least(left, right)
    const down = -least(top, bottom)
    let d = across > 0 && down > 0 ? root(across * across + down * down) : most(across, down)
    d = most(d, corner(left, top, this.topLeft))
    d = most(d, corner(right, top, this.topRight))
    d = most(d, corner(right, bottom, this.bottomRight))
    d = most(d, corner(left, bottom, this.bottomLeft))
    return covered(d)
  }

  // Finds the columns of a row that are covered whole, from `low` to `high`.
  span(y: f64, low: i32, high: i32): void {
    this.from = low
    this.to = low
    const top = y - this.top
    const bottom = this.bottom - y
    if (top < HALF || bottom < HALF) {
      return
    }
    const left = most(
      top < this.topLeft ? this.topLeft : NONE,
      bottom < this.bottomLeft ? this.bottomLeft : NONE
    )
    const right = most(
      top < this.topRight ? this.topRight : NONE,
      bottom < this.bottomRight ? this.bottomRight : NONE
    )
    // A column's centre is half a pixel in, and it is whole from half a pixel past the edge.
    const from = whole(Math.ceil(this.left + most(left, HALF) - HALF), low, high)
    const to = whole(this.right - most(right, HALF) + HALF, low, high)
    if (to > from) {
      this.from = from
      this.to = to
    }
  }

  // How far in from the left side the edge is at a height, and from the right side.
  leftAt(y: f64): f64 {
    return this.left + most(bend(y - this.top, this.topLeft), bend(this.bottom - y, this.bottomLeft))
  }

  rightAt(y: f64): f64 {
    return this.right - most(bend(y - this.top, this.topRight), bend(this.bottom - y, this.bottomRight))
  }
}

// The distance to a corner's circle, for a point as far in from its two sides; -1 where the sides are what is near.
const corner = (across: f64, down: f64, radius: f64): f64 => {
  const x = radius - across
  const y = radius - down
  return x > 0 && y > 0 ? root(x * x + y * y) - radius : -FULL - radius
}

const bend = (down: f64, radius: f64): f64 => {
  const y = radius - down
  return y > 0 ? radius - root(radius * radius - y * y) : NONE
}

/** Draws display lists into a framebuffer it keeps. */
export class CpuPainter {
  /** The pixels, `0xRRGGBB`. It has none until `resize`. */
  frame: Framebuffer | null = null

  private width: i32 = 0
  private height: i32 = 0
  private readonly font: Int32Array = new Int32Array(FONT_PIXELS)

  // What `limit` set.
  private left: i32 = 0
  private top: i32 = 0
  private right: i32 = 0
  private bottom: i32 = 0

  // The clips there are, and for each the four edges of what is inside it and all before it.
  private readonly clips: Round[] = []
  private readonly edges: i32[] = []
  private clipCount: i32 = 0
  // How many of them cut through pixels.
  private softCount: i32 = 0
  private readonly opacities: f64[] = []
  private opacityCount: i32 = 0
  // The number of the picture, for the atlases.
  private painted: i32 = 0
  private opacity: f64 = 1

  // The pixels the op may touch.
  private x0: i32 = 0
  private y0: i32 = 0
  private x1: i32 = 0
  private y1: i32 = 0

  // The colour being drawn, each channel already multiplied by the alpha.
  private red: f64 = 0
  private green: f64 = 0
  private blue: f64 = 0
  private alpha: f64 = 0

  // Where a glyph goes that has no room in an atlas.
  private readonly outline: Outline = new Outline()
  private readonly drawn: Coverage = new Coverage()

  private readonly outer: Round = new Round()
  private readonly inner: Round = new Round()

  /** Starts with no picture: call `resize` before anything is drawn. */
  constructor() {
    rasterText(this.font, FONT_ACROSS, GLYPH_DOWN, NO_PIXEL, NO_PIXEL, WHITE, GLYPHS, WHITE)
  }

  /**
   * Sets the size of the picture. The pixels are kept when it has that size
   * already, and what they are is not promised when it has not.
   *
   * @param width - the pixels across.
   * @param height - the pixels down.
   * @returns `false`, with the picture as it was, for a size that `tryFramebuffer` refuses.
   */
  resize(width: i32, height: i32): boolean {
    const { frame } = this
    if (frame === null) {
      const made = tryFramebuffer(width, height)
      if (made.isErr()) {
        return false
      }
      this.frame = made.value
    } else if (width !== this.width || height !== this.height) {
      if (frame.tryResize(width, height).isErr()) {
        return false
      }
    }
    this.width = width
    this.height = height
    this.limit(NO_PIXEL, NO_PIXEL, width, height)
    return true
  }

  /**
   * One pixel of the picture.
   *
   * @param x - the column.
   * @param y - the row.
   * @returns the colour, `0xRRGGBB`, or 0 outside the picture.
   */
  pixel(x: i32, y: i32): i32 {
    const { frame } = this
    return frame === null ? NO_PIXEL : frame.get(x, y)
  }

  /**
   * Keeps `clear` and `draw` to a part of the picture, until the next `limit` or `resize`.
   *
   * @param left - the first column.
   * @param top - the first row.
   * @param right - the column after the last.
   * @param bottom - the row after the last.
   */
  limit(left: i32, top: i32, right: i32, bottom: i32): void {
    this.left = larger(left, NO_PIXEL)
    this.top = larger(top, NO_PIXEL)
    this.right = lesser(right, this.width)
    this.bottom = lesser(bottom, this.height)
    this.unwind()
  }

  /**
   * Fills the picture with a colour.
   *
   * @param rgb - the colour, `0xRRGGBB`.
   */
  clear(rgb: i32): void {
    this.dye((toU32(rgb) & 0xffffff) | 0xff000000)
    for (let y = this.top; y < this.bottom; y++) {
      this.solid(this.left, this.right, y)
    }
  }

  /**
   * Draws a list over the picture. A clip or an opacity it leaves open ends with it.
   *
   * @param list - the list.
   */
  draw(list: DisplayList): void {
    this.begin()
    this.unwind()
    this.run(list, NO_PIXEL, list.length)
    this.unwind()
  }

  /**
   * Draws what changed in a tree since `paint.update` was called before. It
   * takes off any `limit` that was set, before it draws and after.
   *
   * @param paint - the tree's paint, after `update`.
   */
  repaint(paint: Paint): void {
    this.begin()
    for (let i: i32 = 0; i < paint.damageCount; i++) {
      this.limit(paint.damageLeft(i), paint.damageTop(i), paint.damageRight(i), paint.damageBottom(i))
      this.clear(paint.backdrop)
      paint.walk(i)
      for (let k: i32 = 0; k < paint.spanCount; k++) {
        this.run(paint.list, paint.spanStart(k), paint.spanLength(k))
      }
    }
    this.limit(NO_PIXEL, NO_PIXEL, this.width, this.height)
  }

  private unwind(): void {
    this.clipCount = 0
    this.softCount = 0
    this.opacityCount = 0
    this.opacity = 1
  }

  private run(list: DisplayList, from: i32, count: i32): void {
    for (let k: i32 = 0; k < count; k++) {
      if (from >= 0 && from < OPS && k < OPS) {
        this.op(list, from + k)
      }
    }
  }

  private op(list: DisplayList, op: i32): void {
    switch (list.kind(op)) {
      case Op.Rect:
      case Op.Rounded:
        this.drawFill(list, op)
        break
      case Op.Border:
        this.drawBorder(list, op)
        break
      case Op.Gradient:
        this.drawGradient(list, op)
        break
      case Op.Shadow:
        this.drawShadow(list, op)
        break
      case Op.Arc:
        this.drawArc(list, op)
        break
      case Op.Glyphs:
        this.drawGlyphs(list, op)
        break
      case Op.Image:
        this.drawImage(list, op)
        break
      case Op.ClipPush:
        this.pushClip(list, op)
        break
      case Op.ClipPop:
        this.popClip()
        break
      case Op.OpacityPush:
        this.pushOpacity(list.num(op, 0))
        break
      case Op.OpacityPop:
        this.popOpacity()
        break
    }
  }

  private pushClip(list: DisplayList, op: i32): void {
    const at = this.clipCount
    if (at < 0 || at >= DEEPEST) {
      return
    }
    if (at >= toI32(this.clips.length)) {
      this.clips.push(new Round())
      for (let i: i32 = 0; i < 4; i++) {
        this.edges.push(NO_PIXEL)
      }
    }
    const { clips, edges } = this
    if (at >= toI32(clips.length)) {
      return
    }
    const clip = clips[at]
    clip.load(list, op)
    this.box(clip, NONE)
    const first = at * 4
    if (first + 3 < toI32(edges.length)) {
      edges[first] = this.x0
      edges[first + 1] = this.y0
      edges[first + 2] = this.x1
      edges[first + 3] = this.y1
    }
    this.clipCount = at + 1
    if (!clip.isSharp()) {
      this.softCount = after(this.softCount)
    }
  }

  private popClip(): void {
    const at = before(this.clipCount)
    const { clips } = this
    if (at < 0 || at >= toI32(clips.length)) {
      return
    }
    if (!clips[at].isSharp()) {
      this.softCount = larger(before(this.softCount), NO_PIXEL)
    }
    this.clipCount = at
  }

  private pushOpacity(v: f64): void {
    const at = this.opacityCount
    const { opacities } = this
    if (at < 0 || at >= DEEPEST) {
      return
    }
    if (at < toI32(opacities.length)) {
      opacities[at] = this.opacity
    } else {
      opacities.push(this.opacity)
    }
    this.opacityCount = at + 1
    this.opacity = this.opacity * v
  }

  private popOpacity(): void {
    const at = before(this.opacityCount)
    const { opacities } = this
    if (at >= 0 && at < toI32(opacities.length)) {
      this.opacity = opacities[at]
      this.opacityCount = at
    }
  }

  private dye(colour: u32): void {
    const a = channel(colour, 24) / BRIGHTEST
    this.alpha = a
    this.red = channel(colour, 16) * a
    this.green = channel(colour, 8) * a
    this.blue = channel(colour, 0) * a
  }

  // Finds the pixels that a box with these sides may touch, inside the limit and the clips.
  private bounds(left: f64, top: f64, right: f64, bottom: f64): void {
    let x0 = this.left
    let y0 = this.top
    let x1 = this.right
    let y1 = this.bottom
    const at = before(this.clipCount)
    const { edges } = this
    if (at >= 0 && at < DEEPEST) {
      const first = at * 4
      if (first + 3 < toI32(edges.length)) {
        x0 = edges[first]
        y0 = edges[first + 1]
        x1 = edges[first + 2]
        y1 = edges[first + 3]
      }
    }
    x1 = larger(x0, x1)
    y1 = larger(y0, y1)
    this.x0 = whole(left, x0, x1)
    this.y0 = whole(top, y0, y1)
    this.x1 = whole(Math.ceil(right), x0, x1)
    this.y1 = whole(Math.ceil(bottom), y0, y1)
  }

  // The same for a box grown by `more`.
  private box(b: Round, more: f64): void {
    this.bounds(b.left - more, b.top - more, b.right + more, b.bottom + more)
  }

  // How much of a pixel the clips let through.
  private through(x: f64, y: f64): f64 {
    let k = FULL
    if (this.softCount > 0) {
      const { clips } = this
      for (let i: i32 = 0; i < this.clipCount && i < toI32(clips.length); i++) {
        k *= clips[i].coverage(x, y)
      }
    }
    return k
  }

  // Draws the colour over a pixel, `k` of it.
  private blend(x: i32, y: i32, k: f64): void {
    const { frame } = this
    const part = k * this.opacity
    if (frame === null || part <= 0) {
      return
    }
    const data = frame.pixelData()
    const at = this.place(x, y)
    if (at < 0 || at >= toI32(data.length)) {
      return
    }
    const under = toU32(data[at])
    const rest = 1 - this.alpha * part
    const r = channel(under, 16) * rest + this.red * part
    const g = channel(under, 8) * rest + this.green * part
    const b = channel(under, 0) * rest + this.blue * part
    data[at] = toI32((level(r) << 16) | (level(g) << 8) | level(b))
  }

  // Where a pixel is in the framebuffer, which has at most 2^31 - 1 of them.
  private place(x: i32, y: i32): i32 {
    const at = toI64(y) * toI64(this.width) + toI64(x)
    return at >= toI64(0) && at < toI64(2147483647) ? toI32(at) : -1
  }

  // Draws the colour over whole pixels of a row.
  private solid(from: i32, to: i32, y: i32): void {
    const { frame } = this
    if (frame === null) {
      return
    }
    if (this.alpha * this.opacity < 1) {
      for (let x = from; x < to; x++) {
        this.blend(x, y, FULL)
      }
      return
    }
    const data = frame.pixelData()
    const colour = toI32((level(this.red) << 16) | (level(this.green) << 8) | level(this.blue))
    for (let x = from; x < to; x++) {
      const at = this.place(x, y)
      if (at >= 0 && at < toI32(data.length)) {
        data[at] = colour
      }
    }
  }

  private drawFill(list: DisplayList, op: i32): void {
    const { outer } = this
    outer.load(list, op)
    if (outer.isEmpty()) {
      return
    }
    this.box(outer, NONE)
    this.dye(list.colour(op, 0))
    this.fillOuter()
  }

  private fillOuter(): void {
    const { outer } = this
    for (let y = this.y0; y < this.y1; y++) {
      const cy = toF64(y) + HALF
      if (this.softCount > 0) {
        this.edge(this.x0, this.x1, y)
      } else {
        outer.span(cy, this.x0, this.x1)
        const { from, to } = outer
        this.edge(this.x0, from, y)
        this.solid(from, to, y)
        this.edge(to, this.x1, y)
      }
    }
  }

  private edge(from: i32, to: i32, y: i32): void {
    const cy = toF64(y) + HALF
    for (let x = from; x < to; x++) {
      const cx = toF64(x) + HALF
      this.blend(x, y, this.outer.coverage(cx, cy) * this.through(cx, cy))
    }
  }

  private drawBorder(list: DisplayList, op: i32): void {
    const { outer, inner } = this
    outer.load(list, op)
    inner.inside(outer, list.num(op, 8), list.num(op, 9), list.num(op, 10), list.num(op, 11))
    this.box(outer, NONE)
    this.dye(list.colour(op, 0))
    for (let y = this.y0; y < this.y1; y++) {
      // The middle is covered by both edges, so it is skipped.
      inner.from = this.x0
      inner.to = this.x0
      if (!inner.isEmpty()) {
        inner.span(toF64(y) + HALF, this.x0, this.x1)
      }
      const { from, to } = inner
      this.side(this.x0, from, y)
      this.side(to, this.x1, y)
    }
  }

  private side(from: i32, to: i32, y: i32): void {
    const cy = toF64(y) + HALF
    for (let x = from; x < to; x++) {
      const cx = toF64(x) + HALF
      // The difference, and not the lesser of the two distances: a side of no width then leaves nothing.
      this.blend(x, y, (this.outer.coverage(cx, cy) - this.inner.coverage(cx, cy)) * this.through(cx, cy))
    }
  }

  private drawGradient(list: DisplayList, op: i32): void {
    const { outer } = this
    const count = toI32(list.num(op, EXTRA + 1))
    outer.load(list, op)
    if (count < 1 || count > STOPS || outer.isEmpty()) {
      return
    }
    this.box(outer, NONE)
    const angle = list.num(op, EXTRA) * DEGREE
    const dx = Math.sin(angle)
    const dy = -Math.cos(angle)
    // CSS Images 3, "Linear Gradients": the line on which the end colours just reach a corner.
    const line = list.num(op, 2) * size(dx) + list.num(op, 3) * size(dy)
    const mx = (outer.left + outer.right) / 2
    const my = (outer.top + outer.bottom) / 2
    for (let y = this.y0; y < this.y1; y++) {
      const cy = toF64(y) + HALF
      for (let x = this.x0; x < this.x1; x++) {
        const cx = toF64(x) + HALF
        const k = outer.coverage(cx, cy) * this.through(cx, cy)
        if (k > 0) {
          this.between(list, op, count, HALF + ((cx - mx) * dx + (cy - my) * dy) / line)
          this.blend(x, y, k)
        }
      }
    }
  }

  // Takes the colour of a gradient at `t` along its line.
  private between(list: DisplayList, op: i32, count: i32, t: f64): void {
    let last: i32 = 0
    for (let i: i32 = 1; i < count && i < STOPS; i++) {
      if (t >= list.num(op, EXTRA + 2 + i)) {
        last = i
      }
    }
    if (last < 0 || last >= STOPS) {
      return
    }
    this.dye(list.colour(op, last))
    const from = list.num(op, EXTRA + 2 + last)
    const to = list.num(op, EXTRA + 3 + last)
    if (last + 1 >= count || t <= from || to <= from) {
      return
    }
    const k = (t - from) / (to - from)
    const { red, green, blue, alpha } = this
    this.dye(list.colour(op, last + 1))
    this.red = red + (this.red - red) * k
    this.green = green + (this.green - green) * k
    this.blue = blue + (this.blue - blue) * k
    this.alpha = alpha + (this.alpha - alpha) * k
  }

  private drawShadow(list: DisplayList, op: i32): void {
    const { outer } = this
    const blur = list.num(op, EXTRA)
    outer.load(list, op)
    if (outer.isEmpty()) {
      return
    }
    this.dye(list.colour(op, 0))
    if (blur < 1) {
      // Too sharp for four samples, and no softer than an edge is anyway.
      this.box(outer, NONE)
      this.fillOuter()
      return
    }
    // CSS Backgrounds and Borders 3: the blur is twice the standard deviation.
    const sigma = blur / 2
    this.box(outer, 3 * sigma)
    for (let y = this.y0; y < this.y1; y++) {
      const cy = toF64(y) + HALF
      for (let x = this.x0; x < this.x1; x++) {
        const cx = toF64(x) + HALF
        this.blend(x, y, blurred(outer, cx, cy, sigma) * this.through(cx, cy))
      }
    }
  }

  private drawArc(list: DisplayList, op: i32): void {
    const mx = list.num(op, 0)
    const my = list.num(op, 1)
    const outer = list.num(op, 2)
    const inner = list.num(op, 3)
    const sweep = list.num(op, 5)
    if (outer <= inner || sweep <= 0) {
      return
    }
    this.bounds(mx - outer, my - outer, mx + outer, my + outer)
    this.dye(list.colour(op, 0))
    const half = (sweep * DEGREE) / 2
    const middle = list.num(op, 4) * DEGREE + half
    const dx = Math.sin(middle)
    const dy = -Math.cos(middle)
    const cos = Math.cos(half)
    const sin = Math.sin(half)
    for (let y = this.y0; y < this.y1; y++) {
      const cy = toF64(y) + HALF
      for (let x = this.x0; x < this.x1; x++) {
        const cx = toF64(x) + HALF
        const px = cx - mx
        const py = cy - my
        const away = root(px * px + py * py)
        let d = away - outer
        if (inner > 0) {
          d = most(d, inner - away)
        }
        if (sweep < TURN) {
          // The two straight sides are mirror images in the line down the middle, so one stands for both.
          const along = px * dx + py * dy
          const aside = size(px * dy - py * dx)
          const line = aside * cos - along * sin
          if (along * cos + aside * sin > 0) {
            d = most(d, line)
          } else {
            // Behind the centre, which is the nearest point of the side.
            d = most(d, line > 0 ? away : -away)
          }
        }
        this.blend(x, y, covered(d) * this.through(cx, cy))
      }
    }
  }

  // Starts another picture, which is how an atlas knows the glyphs that nothing uses any more.
  private begin(): void {
    const { painted } = this
    this.painted = painted < OPS ? painted + 1 : painted
  }

  // A line of text in a font of its own.
  private drawRun(list: DisplayList, op: i32, face: Face): void {
    const left = list.num(op, 0)
    const height = list.num(op, 2)
    const first = toI32(list.num(op, 3))
    const count = toI32(list.num(op, 4)) / GLYPH_BYTES
    if (height <= 0 || first < 0 || first >= OPS) {
      return
    }
    const boxX = list.num(op, 5)
    const boxY = list.num(op, 6)
    this.bounds(boxX, boxY, boxX + list.num(op, 7), boxY + list.num(op, 8))
    if (this.x0 >= this.x1 || this.y0 >= this.y1) {
      return
    }
    this.dye(list.colour(op, 0))
    const atlas = face.atlas(height, this.painted)
    const row = whole(list.num(op, 1) + HALF, -FARTHEST, FARTHEST)
    const { drawn, outline } = this
    for (let i: i32 = 0; i < count && i < OPS; i++) {
      const at = first + i * GLYPH_BYTES
      const glyph = pair(list, at)
      const across = pair(list, at + 2) | (pair(list, at + 4) << 16)
      // The nearest quarter of a pixel, which is what the glyph was drawn for.
      const x = Math.round((left + toF64(across) / PARTS) * QUARTERS) / QUARTERS
      const column = Math.floor(x)
      const quarter = toI32((x - column) * QUARTERS)
      const start = whole(column, -FARTHEST, FARTHEST)
      const place = atlas === null ? NOWHERE : atlas.find(glyph, quarter, this.painted)
      if (atlas !== null && place >= 0) {
        this.stamp(atlas, place, start, row)
      } else if (atlas !== null) {
        this.cover(atlas.drawn, start, row)
      } else {
        drawGlyph(face.font, glyph, height, quarter, outline, drawn)
        this.cover(drawn, start, row)
      }
    }
  }

  // Draws a glyph that is in an atlas, with its origin at a pixel.
  private stamp(atlas: GlyphAtlas, place: i32, column: i32, row: i32): void {
    const left = plus(column, atlas.left(place))
    const top = plus(row, atlas.top(place))
    const fromX = atlas.x(place)
    const fromY = atlas.y(place)
    const { alpha } = atlas
    const right = lesser(plus(left, atlas.width(place)), this.x1)
    const bottom = lesser(plus(top, atlas.height(place)), this.y1)
    for (let py = larger(top, this.y0); py < bottom; py++) {
      const y = plus(fromY, less(py, top))
      for (let px = larger(left, this.x0); px < right; px++) {
        const x = plus(fromX, less(px, left))
        if (x < 0 || x >= ATLAS_SIDE || y < 0 || y >= ATLAS_SIDE) {
          return
        }
        const at = y * ATLAS_SIDE + x
        if (at < toI32(alpha.length)) {
          this.ink(px, py, toI32(alpha[at]))
        }
      }
    }
  }

  // Draws a glyph that is in no atlas, with its origin at a pixel.
  private cover(glyph: Coverage, column: i32, row: i32): void {
    const left = plus(column, glyph.left)
    const top = plus(row, glyph.top)
    const right = lesser(plus(left, glyph.width), this.x1)
    const bottom = lesser(plus(top, glyph.height), this.y1)
    for (let py = larger(top, this.y0); py < bottom; py++) {
      for (let px = larger(left, this.x0); px < right; px++) {
        this.ink(px, py, glyph.at(less(px, left), less(py, top)))
      }
    }
  }

  // Blends a pixel of a glyph, of which 0 to 255 is covered.
  private ink(px: i32, py: i32, amount: i32): void {
    if (amount > 0) {
      const k = toF64(amount) / BRIGHTEST
      this.blend(px, py, k * this.through(toF64(px) + HALF, toF64(py) + HALF))
    }
  }

  private drawGlyphs(list: DisplayList, op: i32): void {
    const face = list.face(op)
    if (face !== null) {
      this.drawRun(list, op, face)
      return
    }
    const left = list.num(op, 0)
    const top = list.num(op, 1)
    const scale = list.num(op, 2)
    const first = toI32(list.num(op, 3))
    const count = toI32(list.num(op, 4))
    if (scale <= 0 || first < 0 || first >= OPS) {
      return
    }
    const advance = scale * toF64(GLYPH_ACROSS)
    this.bounds(left, top, left + advance * toF64(count), top + scale * toF64(GLYPH_DOWN))
    if (this.x0 >= this.x1 || this.y0 >= this.y1) {
      return
    }
    this.dye(list.colour(op, 0))
    // Only the glyphs in sight, so a long line costs what shows of it.
    const from = whole((toF64(this.x0) - left) / advance, NO_PIXEL, count)
    const to = whole(Math.ceil((toF64(this.x1) - left) / advance), NO_PIXEL, count)
    const { x0, x1 } = this
    for (let i = from; i < to; i++) {
      if (i < 0 || i >= OPS) {
        return
      }
      const x = left + advance * toF64(i)
      const code = toI32(list.byte(first + i)) - GLYPH_FIRST
      const start = whole(x, x0, x1)
      const end = whole(Math.ceil(x + advance), x0, x1)
      for (let py = this.y0; py < this.y1; py++) {
        for (let px = start; px < end; px++) {
          const k = this.inkIn(
            code >= 0 && code < GLYPH_COUNT ? code : GLYPH_UNKNOWN,
            (toF64(px) - x) / scale,
            (toF64(py) - top) / scale,
            1 / scale
          )
          if (k > 0) {
            this.blend(px, py, k * this.through(toF64(px) + HALF, toF64(py) + HALF))
          }
        }
      }
    }
  }

  // How much of a square is ink, with its place and its side in font pixels.
  private inkIn(glyph: i32, left: f64, top: f64, side: f64): f64 {
    const { font } = this
    const right = left + side
    const bottom = top + side
    const x1 = whole(Math.ceil(right), NO_PIXEL, GLYPH_ACROSS)
    const y1 = whole(Math.ceil(bottom), NO_PIXEL, GLYPH_DOWN)
    let ink = NONE
    for (let y = whole(top, NO_PIXEL, GLYPH_DOWN); y < y1; y++) {
      const down = least(bottom, toF64(y) + 1) - most(top, toF64(y))
      for (let x = whole(left, NO_PIXEL, GLYPH_ACROSS); x < x1; x++) {
        if (y < 0 || y >= GLYPH_DOWN || glyph < 0 || glyph >= GLYPH_COUNT || x < 0 || x >= GLYPH_ACROSS) {
          continue
        }
        const at = y * FONT_ACROSS + glyph * GLYPH_ACROSS + x
        if (at < toI32(font.length) && font[at] !== 0) {
          ink += down * (least(right, toF64(x) + 1) - most(left, toF64(x)))
        }
      }
    }
    return unit(ink / (side * side))
  }

  private drawImage(list: DisplayList, op: i32): void {
    const { outer } = this
    const picture = list.picture(op)
    outer.load(list, op)
    if (picture === null || outer.isEmpty() || picture.width < 1 || picture.height < 1) {
      return
    }
    this.box(outer, NONE)
    const across = toF64(picture.width) / list.num(op, 2)
    const down = toF64(picture.height) / list.num(op, 3)
    for (let y = this.y0; y < this.y1; y++) {
      const cy = toF64(y) + HALF
      // Between the centres of the image's pixels, which are half a pixel in.
      const v = held((cy - outer.top) * down - HALF, picture.height)
      for (let x = this.x0; x < this.x1; x++) {
        const cx = toF64(x) + HALF
        const k = outer.coverage(cx, cy) * this.through(cx, cy)
        if (k > 0) {
          const u = held((cx - outer.left) * across - HALF, picture.width)
          this.sample(picture.pixels, picture.width, u, v)
          this.blend(x, y, k)
        }
      }
    }
  }

  // Takes the colour of an image between four of its pixels.
  private sample(pixels: u32[], width: i32, u: f64, v: f64): void {
    const x = Math.floor(u)
    const y = Math.floor(v)
    this.red = 0
    this.green = 0
    this.blue = 0
    this.alpha = 0
    this.take(pixels, width, x, y, (1 - (u - x)) * (1 - (v - y)))
    this.take(pixels, width, x + 1, y, (u - x) * (1 - (v - y)))
    this.take(pixels, width, x, y + 1, (1 - (u - x)) * (v - y))
    this.take(pixels, width, x + 1, y + 1, (u - x) * (v - y))
  }

  private take(pixels: u32[], width: i32, x: f64, y: f64, k: f64): void {
    // On the last column or row there is no next one, and `k` is 0.
    const at = y * toF64(width) + x
    if (k <= 0 || !(at >= 0 && at < 2147483647)) {
      return
    }
    const i = toI32(at)
    if (i < 0 || i >= toI32(pixels.length)) {
      return
    }
    const colour = pixels[i]
    const a = (channel(colour, 24) / BRIGHTEST) * k
    this.alpha = this.alpha + a
    this.red = this.red + channel(colour, 16) * a
    this.green = this.green + channel(colour, 8) * a
    this.blue = this.blue + channel(colour, 0) * a
  }
}

// `v` as a pixel of an image that has `count` of them, so that the edge ones go on outside.
const held = (v: f64, count: i32): f64 => most(NONE, least(v, toF64(count) - 1))

const level = (v: f64): u32 => {
  const n = toI32(Math.floor(v + HALF))
  if (n < 0) {
    return 0
  }
  return n > 255 ? 255 : toU32(n)
}

// How dark the shadow of a box is at a point.
const blurred = (b: Round, x: f64, y: f64, sigma: f64): f64 => {
  const reach = 3 * sigma
  const from = most(b.top, y - reach)
  const to = least(b.bottom, y + reach)
  if (to <= from) {
    return NONE
  }
  const step = (to - from) / 4
  // The root of a half, over sigma.
  const k = 0.7071067811865476 / sigma
  let sum = NONE
  for (let i: i32 = 0; i < 4; i++) {
    const at = from + step * (toF64(i) + HALF)
    const across = HALF * (erf((x - b.leftAt(at)) * k) - erf((x - b.rightAt(at)) * k))
    sum += across * bell(at - y, sigma) * step
  }
  return unit(sum)
}
