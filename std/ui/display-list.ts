/**
 * `nish/ui/display-list` — what to draw, as a list of ops in flat arrays. A
 * painter reads it from the first op to the last and draws each one over what is
 * there. `nish/ui/paint` fills one from a tree, and `nish/ui/paint-cpu` draws it.
 *
 *     import { DisplayList, opaque, Shape } from "nish/ui/display-list"
 *     import { CpuPainter } from "nish/ui/paint-cpu"
 *
 *     export const main = (): i32 => {
 *       const list = new DisplayList()
 *       const card = new Shape().place(4, 4, 56, 24).round(8)
 *       list.shadow(card, 6, 0x60000000)
 *       list.fill(card, opaque(0xffffff))
 *       list.glyphs(12, 12, 1, opaque(0x202020), "Inbox")
 *       const painter = new CpuPainter()
 *       if (!painter.resize(64, 32)) {
 *         return 1
 *       }
 *       painter.clear(0xe0e0e0)
 *       painter.draw(list)
 *       return painter.pixel(32, 24) === 0xffffff ? 0 : 1
 *     }
 *
 * **Lengths are in device pixels**, with x to the right and y down, and an edge
 * may be between two pixels. A length that is NaN counts as 0, and none counts as
 * further out than 1e9.
 *
 * **A colour is `0xAARRGGBB`**, with an alpha of 255 for opaque. `opaque` makes
 * one from the `0xRRGGBB` a node has.
 *
 * **The arrays are what a painter reads.** Op `i` is `kinds[i]`, the `OP_NUMS`
 * numbers from `nums[i * OP_NUMS]`, the `OP_COLOURS` colours from
 * `colours[i * OP_COLOURS]`, `pictures[i]` and `faces[i]`. `clear` keeps their room, so a
 * list that is filled again allocates only when it grows past its longest.
 */

import { Face, TextLines } from "./text"

/** What one op draws. The numbers of each are named beside it, in order. */
export enum Op {
  /** One colour: x, y, w, h. */
  Rect,
  /** One colour, with round corners: x, y, w, h, then the radius of the top left, top right, bottom right and bottom left. */
  Rounded,
  /** The inside edge of a box: as `Rounded`, then the width of the left, top, right and bottom side. */
  Border,
  /** Up to four colours along a line: as `Rounded`, then the angle, the number of stops, and the offset of each of the four. */
  Gradient,
  /** A blurred box: as `Rounded`, then the blur. */
  Shadow,
  /** A part of a ring: the centre's x and y, the outer and inner radius, then the start and the sweep in degrees. */
  Arc,
  /**
   * A line of text. In `nish/raster`'s font, when `faces[i]` is `null`: x, y, the size of
   * a font pixel, then the first byte and the number of bytes in `bytes`, which are the
   * text. In the font `faces[i]`: x, the y of the baseline, the size, the first byte and
   * the number of bytes, then the x, y, w and h of the box that nothing is drawn outside
   * of. Its bytes are `GLYPH_BYTES` for each glyph, the lowest byte first: two for the
   * number the font has for it, and four, as an `i32`, for how far right of x it is, in
   * 64ths of a pixel.
   */
  Glyphs,
  /** `pictures[i]`, stretched over a box: as `Rounded`. */
  Image,
  /** Keeps what follows inside a box, until the matching pop: as `Rounded`. */
  ClipPush,
  /** Ends the last clip. */
  ClipPop,
  /** Makes what follows fainter, until the matching pop: the opacity. */
  OpacityPush,
  /** Ends the last opacity. */
  OpacityPop,
}

/** The numbers of one op in `DisplayList.nums`. */
export const OP_NUMS: i32 = 14
/** The colours of one op in `DisplayList.colours`. */
export const OP_COLOURS: i32 = 4
/** The most stops a gradient has. */
export const STOPS: i32 = 4
/** The bytes of one glyph in `DisplayList.bytes`, in a run that has a `Face`. */
export const GLYPH_BYTES: i32 = 6

// Where the numbers after the box and its four radii start.
/** @internal */
export const EXTRA: i32 = 8

// Where a glyph run keeps its first byte.
const FIRST_BYTE: i32 = 3

/**
 * More ops than memory holds, and few enough that their products fit.
 *
 * @internal
 */
export const OPS: i32 = 100000000

const NONE: f64 = 0
const FULL: f64 = 1
const PARTS: f64 = 64
const FAR: f64 = 1000000000
const BLANK: u32 = 0

const nearer = (v: f64): f64 => {
  if (v > FAR) {
    return FAR
  }
  if (v < -FAR) {
    return -FAR
  }
  // A NaN fails every comparison, this one included.
  return v >= -FAR ? v : NONE
}

const length = (v: f64): f64 => (v > 0 ? nearer(v) : NONE)

const smaller = (a: f64, b: f64): f64 => (a < b ? a : b)

/**
 * Makes an opaque colour for an op.
 *
 * @param rgb - the colour, `0xRRGGBB`. Higher bits are ignored.
 * @returns the colour as `0xffRRGGBB`.
 */
export const opaque = (rgb: i32): u32 => (toU32(rgb) & 0xffffff) | 0xff000000

/** The pixels of an image. */
export class Picture {
  /** The colours, `0xAARRGGBB`, row by row from the top. */
  readonly pixels: u32[]
  /** The pixels across. */
  readonly width: i32
  /** The pixels down. */
  readonly height: i32
  /**
   * Where the painter of `nish/ui/paint-gpu` last had it, which spares it a search.
   *
   * @internal
   */
  slot: i32 = -1

  /**
   * Holds the pixels it is given, without a copy. Make another picture to show other
   * pixels: a painter may keep those it has drawn.
   *
   * @param pixels - `width * height` colours. A painter draws nothing for one that is missing.
   * @param width - the pixels across.
   * @param height - the pixels down.
   */
  constructor(pixels: u32[], width: i32, height: i32) {
    this.pixels = pixels
    this.width = width
    this.height = height
  }
}

/** A box with four corners, to hand to an op. The op copies it, so one can be used again. */
export class Shape {
  /** The left edge. */
  x: f64 = 0
  /** The top edge. */
  y: f64 = 0
  /** The width. */
  w: f64 = 0
  /** The height. */
  h: f64 = 0
  /** The radius of the top left corner. */
  topLeft: f64 = 0
  /** The radius of the top right corner. */
  topRight: f64 = 0
  /** The radius of the bottom right corner. */
  bottomRight: f64 = 0
  /** The radius of the bottom left corner. */
  bottomLeft: f64 = 0

  /**
   * Sets where the box is, and leaves the corners alone.
   *
   * @param x - the left edge.
   * @param y - the top edge.
   * @param w - the width. A negative one counts as 0.
   * @param h - the height. A negative one counts as 0.
   * @returns the shape.
   */
  place(x: f64, y: f64, w: f64, h: f64): Shape {
    this.x = x
    this.y = y
    this.w = w
    this.h = h
    return this
  }

  /**
   * Gives the four corners one radius.
   *
   * @param radius - the radius. Radii that do not fit the box shrink together until they do, as in CSS.
   * @returns the shape.
   */
  round(radius: f64): Shape {
    return this.corners(radius, radius, radius, radius)
  }

  /**
   * Gives each corner its radius.
   *
   * @param topLeft - the radius of the top left corner.
   * @param topRight - the radius of the top right corner.
   * @param bottomRight - the radius of the bottom right corner.
   * @param bottomLeft - the radius of the bottom left corner.
   * @returns the shape.
   */
  corners(topLeft: f64, topRight: f64, bottomRight: f64, bottomLeft: f64): Shape {
    this.topLeft = topLeft
    this.topRight = topRight
    this.bottomRight = bottomRight
    this.bottomLeft = bottomLeft
    return this
  }
}

/** Ops in the order they are drawn. */
export class DisplayList {
  /** What each op is. Only the first `length` count. */
  readonly kinds: Op[] = []
  /** The numbers of the ops, `OP_NUMS` for each. */
  readonly nums: f64[] = []
  /** The colours of the ops, `OP_COLOURS` for each. */
  readonly colours: u32[] = []
  /** The image of each op, or `null` for one that is not an `Op.Image`. */
  readonly pictures: (Picture | null)[] = []
  /** The font of each op, or `null` for one that is not an `Op.Glyphs`, or is in `nish/raster`'s font. */
  readonly faces: (Face | null)[] = []
  /** The text of the glyph runs. Only the first `byteLength` count. */
  readonly bytes: u8[] = []
  /** The number of ops. */
  length: i32 = 0
  /** The number of bytes of text. */
  byteLength: i32 = 0

  /** Takes every op out, and keeps the room they had. */
  clear(): void {
    this.length = 0
    this.byteLength = 0
  }

  /**
   * One number of an op.
   *
   * @param op - the op, from 0.
   * @param i - which of its numbers, from 0.
   * @returns the number, or 0 when there is no such op or number.
   */
  num(op: i32, i: i32): f64 {
    const { nums } = this
    if (op < 0 || op >= this.length || op >= OPS || i < 0 || i >= OP_NUMS) {
      return NONE
    }
    const at = op * OP_NUMS + i
    return at < toI32(nums.length) ? nums[at] : NONE
  }

  /**
   * One colour of an op.
   *
   * @param op - the op, from 0.
   * @param i - which of its colours, from 0.
   * @returns the colour, or 0 when there is no such op or colour.
   */
  colour(op: i32, i: i32): u32 {
    const { colours } = this
    if (op < 0 || op >= this.length || op >= OPS || i < 0 || i >= OP_COLOURS) {
      return BLANK
    }
    const at = op * OP_COLOURS + i
    return at < toI32(colours.length) ? colours[at] : BLANK
  }

  /**
   * What an op is.
   *
   * @param op - the op, from 0.
   * @returns its kind, or `Op.ClipPop` when there is no such op.
   */
  kind(op: i32): Op {
    const { kinds } = this
    return op >= 0 && op < this.length && op < toI32(kinds.length) ? kinds[op] : Op.ClipPop
  }

  /**
   * The image of an op.
   *
   * @param op - the op, from 0.
   * @returns the image, or `null` when the op has none.
   */
  picture(op: i32): Picture | null {
    const { pictures } = this
    return op >= 0 && op < this.length && op < toI32(pictures.length) ? pictures[op] : null
  }

  /**
   * The font of an op.
   *
   * @param op - the op, from 0.
   * @returns the font, or `null` when the op has none.
   */
  face(op: i32): Face | null {
    const { faces } = this
    return op >= 0 && op < this.length && op < toI32(faces.length) ? faces[op] : null
  }

  /**
   * One byte of the text.
   *
   * @param i - which, from 0.
   * @returns the byte, or 0 when there is none.
   */
  byte(i: i32): u8 {
    const { bytes } = this
    return i >= 0 && i < this.byteLength && i < toI32(bytes.length) ? bytes[i] : 0
  }

  /**
   * Fills a shape with one colour.
   *
   * @param s - the shape.
   * @param colour - the colour.
   */
  fill(s: Shape, colour: u32): void {
    const op = this.shape(Op.Rounded, s)
    this.dye(op, 0, colour)
    // Told apart here, so that a painter can take the shorter way for most boxes.
    if (this.num(op, 4) === 0 && this.num(op, 5) === 0 && this.num(op, 6) === 0 && this.num(op, 7) === 0) {
      this.retype(op, Op.Rect)
    }
  }

  /**
   * Draws the sides of a box, inside its edge.
   *
   * @param s - the shape of the outer edge. A corner of the inner edge is as much
   *   less round as the wider of the two sides that meet there.
   * @param left - the width of the left side.
   * @param top - the width of the top side.
   * @param right - the width of the right side.
   * @param bottom - the width of the bottom side.
   * @param colour - the colour.
   */
  border(s: Shape, left: f64, top: f64, right: f64, bottom: f64, colour: u32): void {
    const op = this.shape(Op.Border, s)
    this.put(op, 8, length(left))
    this.put(op, 9, length(top))
    this.put(op, 10, length(right))
    this.put(op, 11, length(bottom))
    this.dye(op, 0, colour)
  }

  /**
   * Fills a shape with colours along a line. Call `stop` for each of them next: it
   * draws nothing without one.
   *
   * @param s - the shape.
   * @param angle - where the line points, in degrees clockwise from up, as in CSS.
   *   It is as long as it takes for the first and the last colour to reach a corner.
   */
  gradient(s: Shape, angle: f64): void {
    const op = this.shape(Op.Gradient, s)
    this.put(op, 8, nearer(angle))
  }

  /**
   * Adds a colour to the gradient that was the last op.
   *
   * @param offset - how far along the line, from 0 to 1. One before the stop there is counts as the same place.
   * @param colour - the colour.
   * @returns `false`, and does nothing, after `STOPS` of them or when the last op is not a gradient.
   */
  stop(offset: f64, colour: u32): boolean {
    const ops = this.length
    if (ops <= 0) {
      return false
    }
    const op = ops - 1
    const count = toI32(this.num(op, 9))
    if (this.kind(op) !== Op.Gradient || count < 0 || count >= STOPS) {
      return false
    }
    const before = count > 0 ? this.num(op, 9 + count) : NONE
    const at = smaller(length(offset), FULL)
    this.put(op, 10 + count, Math.max(at, before))
    this.put(op, 9, toF64(count + 1))
    this.dye(op, count, colour)
    return true
  }

  /**
   * Draws the shadow of a shape, under it as well as around it.
   *
   * @param s - the shape, already moved and grown by the offset and the spread of the shadow.
   * @param blur - how wide the soft edge is, half of it on each side, as in CSS.
   * @param colour - the colour.
   */
  shadow(s: Shape, blur: f64, colour: u32): void {
    const op = this.shape(Op.Shadow, s)
    this.put(op, 8, length(blur))
    this.dye(op, 0, colour)
  }

  /**
   * Draws a part of a ring, or of a disc.
   *
   * @param x - the centre.
   * @param y - the centre.
   * @param outer - the radius of the outer edge.
   * @param inner - the radius of the inner edge, or 0 for a slice of a disc.
   * @param start - where it starts, in degrees clockwise from the top.
   * @param sweep - how far it goes, in degrees clockwise. 360 or more is all of it, and 0 or less is nothing.
   * @param colour - the colour.
   */
  arc(x: f64, y: f64, outer: f64, inner: f64, start: f64, sweep: f64, colour: u32): void {
    const op = this.add(Op.Arc)
    this.put(op, 0, nearer(x))
    this.put(op, 1, nearer(y))
    this.put(op, 2, length(outer))
    this.put(op, 3, length(inner))
    this.put(op, 4, nearer(start))
    this.put(op, 5, length(sweep))
    this.dye(op, 0, colour)
  }

  /**
   * Draws a line of text in `nish/raster`'s font, whose glyphs are 5 by 7 font pixels and 6 apart.
   *
   * @param x - the left edge of the first glyph.
   * @param y - the top of the glyphs.
   * @param size - the device pixels for each font pixel.
   * @param colour - the colour.
   * @param text - the text. Each byte that is not printable ASCII shows as `?`.
   */
  glyphs(x: f64, y: f64, size: f64, colour: u32, text: string): void {
    this.run(x, y, size, colour)
    for (let i: i32 = 0; i < toI32(text.length); i++) {
      this.glyph(toU8(text.charCodeAt(i)))
    }
  }

  /**
   * Draws a text in a font of its own, with an op for each of its lines. What a glyph
   * has further than half the size of the font outside of its line is not drawn.
   *
   * @param x - the left edge of the text.
   * @param y - the top of the first line.
   * @param scale - the device pixels for each pixel of the text.
   * @param colour - the colour.
   * @param text - the text, broken into lines.
   */
  typeset(x: f64, y: f64, scale: f64, colour: u32, text: TextLines): void {
    const { face, lineHeight } = text
    const size = length(text.size * scale)
    if (face === null || size <= 0) {
      return
    }
    const past = text.overhang() * scale
    for (let line: i32 = 0; line < text.count() && line < OPS; line++) {
      const top = y + toF64(line) * lineHeight * scale
      const op = this.length
      this.run(x, top + text.baseline * scale, size, colour)
      const { faces } = this
      if (op >= 0 && op < toI32(faces.length)) {
        faces[op] = face
      }
      this.put(op, 5, nearer(x - past))
      this.put(op, 6, nearer(top - past))
      this.put(op, 7, length(text.width * scale + past * 2))
      this.put(op, 8, length(lineHeight * scale + past * 2))
      const end = text.start(line + 1)
      for (let i = text.start(line); i < end; i++) {
        const glyph = text.glyph(i)
        this.glyph(toU8(glyph & 255))
        this.glyph(toU8((glyph >> 8) & 255))
        const at = toI32(nearer(Math.round(text.x(i) * scale * PARTS)))
        this.glyph(toU8(at & 255))
        this.glyph(toU8((at >> 8) & 255))
        this.glyph(toU8((at >> 16) & 255))
        this.glyph(toU8((at >> 24) & 255))
      }
    }
  }

  // Starts a glyph run, which `glyph` then fills.
  /** @internal */
  run(x: f64, y: f64, size: f64, colour: u32): void {
    const op = this.add(Op.Glyphs)
    this.put(op, 0, nearer(x))
    this.put(op, 1, nearer(y))
    this.put(op, 2, length(size))
    this.put(op, FIRST_BYTE, toF64(this.byteLength))
    this.dye(op, 0, colour)
  }

  /** Adds a byte to the glyph run that was the last op. @internal */
  glyph(c: u8): void {
    const { byteLength: at, length: ops, bytes } = this
    if (at < 0 || at >= OPS || ops <= 0) {
      return
    }
    if (at < toI32(bytes.length)) {
      bytes[at] = c
    } else {
      bytes.push(c)
    }
    this.byteLength = at + 1
    this.put(ops - 1, 4, this.num(ops - 1, 4) + FULL)
  }

  /**
   * Draws an image over a box, stretched to fit it.
   *
   * @param s - the shape.
   * @param picture - the image.
   */
  image(s: Shape, picture: Picture): void {
    const op = this.shape(Op.Image, s)
    const { pictures } = this
    if (op >= 0 && op < toI32(pictures.length)) {
      pictures[op] = picture
    }
  }

  /**
   * Keeps what follows inside a shape, and inside the clips there are.
   *
   * @param s - the shape.
   */
  pushClip(s: Shape): void {
    this.shape(Op.ClipPush, s)
  }

  /** Ends the last clip. A painter ignores one too many. */
  popClip(): void {
    this.add(Op.ClipPop)
  }

  /**
   * Makes each op that follows fainter, on top of the opacities there are. Where
   * two of them overlap, the lower one shows through the upper one.
   *
   * @param v - from 0 to 1. A value outside counts as the nearer end, and NaN as 0.
   */
  pushOpacity(v: f64): void {
    this.put(this.add(Op.OpacityPush), 0, smaller(length(v), FULL))
  }

  /** Ends the last opacity. A painter ignores one too many. */
  popOpacity(): void {
    this.add(Op.OpacityPop)
  }

  /**
   * Copies `count` ops of `source`, and the `byteCount` bytes that are their text, over ones that are
   * here. `source` may be this list, when they come from further on in it.
   *
   * @internal
   */
  move(
    source: DisplayList,
    from: i32,
    to: i32,
    count: i32,
    fromByte: i32,
    toByte: i32,
    byteCount: i32
  ): void {
    if (from < 0 || from >= OPS || to < 0 || to >= OPS) {
      return
    }
    for (let k: i32 = 0; k < count && k < OPS; k++) {
      const kind = source.kind(from + k)
      this.retype(to + k, kind)
      for (let i: i32 = 0; i < OP_NUMS; i++) {
        this.put(to + k, i, source.num(from + k, i))
      }
      for (let i: i32 = 0; i < OP_COLOURS; i++) {
        this.dye(to + k, i, source.colour(from + k, i))
      }
      const { pictures } = this
      const at = to + k
      if (at < toI32(pictures.length)) {
        pictures[at] = source.picture(from + k)
      }
      const { faces } = this
      if (at < toI32(faces.length)) {
        faces[at] = source.face(from + k)
      }
      if (kind === Op.Glyphs) {
        this.put(to + k, FIRST_BYTE, this.num(to + k, FIRST_BYTE) - toF64(fromByte) + toF64(toByte))
      }
    }
    if (fromByte < 0 || fromByte >= OPS || toByte < 0 || toByte >= OPS) {
      return
    }
    const { bytes } = this
    for (let i: i32 = 0; i < byteCount && i < OPS; i++) {
      const at = toByte + i
      if (at < toI32(bytes.length)) {
        bytes[at] = source.byte(fromByte + i)
      }
    }
  }

  /**
   * Adds `count` ops of another list, and the `byteCount` bytes that are their text.
   *
   * @internal
   */
  append(source: DisplayList, from: i32, count: i32, fromByte: i32, byteCount: i32): void {
    const { length: to, byteLength: toByte } = this
    if (toByte < 0 || toByte >= OPS || fromByte < 0 || fromByte >= OPS) {
      return
    }
    for (let k: i32 = 0; k < count; k++) {
      this.add(Op.Rect)
    }
    for (let i: i32 = 0; i < byteCount && i < OPS; i++) {
      if (toByte + i >= toI32(this.bytes.length)) {
        this.bytes.push(source.byte(fromByte + i))
      }
      this.byteLength = toByte + i + 1
    }
    this.move(source, from, to, count, fromByte, toByte, byteCount)
  }

  /**
   * Whether two ranges of `count` ops draw the same. An image is only the
   * same as one of its own `Picture`, and a text as one of its own `Face`.
   *
   * @internal
   */
  same(a: i32, b: i32, count: i32): boolean {
    if (a < 0 || a >= OPS || b < 0 || b >= OPS) {
      return false
    }
    for (let k: i32 = 0; k < count && k < OPS; k++) {
      const kind = this.kind(a + k)
      if (kind !== this.kind(b + k) || !isOne(this.picture(a + k), this.picture(b + k))) {
        return false
      }
      if (!isOneFace(this.face(a + k), this.face(b + k))) {
        return false
      }
      for (let i: i32 = 0; i < OP_NUMS; i++) {
        const isByte = kind === Op.Glyphs && i === FIRST_BYTE
        if (!isByte && this.num(a + k, i) !== this.num(b + k, i)) {
          return false
        }
      }
      for (let i: i32 = 0; i < OP_COLOURS; i++) {
        if (this.colour(a + k, i) !== this.colour(b + k, i)) {
          return false
        }
      }
      if (kind === Op.Glyphs) {
        const bytes = toI32(this.num(a + k, 4))
        const aByte = toI32(this.num(a + k, FIRST_BYTE))
        const bByte = toI32(this.num(b + k, FIRST_BYTE))
        if (aByte < 0 || aByte >= OPS || bByte < 0 || bByte >= OPS) {
          return false
        }
        for (let i: i32 = 0; i < bytes && i < OPS; i++) {
          if (this.byte(aByte + i) !== this.byte(bByte + i)) {
            return false
          }
        }
      }
    }
    return true
  }

  /**
   * Takes out every op from `ops` on, and the text from `bytes` on.
   *
   * @internal
   */
  cut(ops: i32, bytes: i32): void {
    this.length = ops
    this.byteLength = bytes
  }

  private retype(op: i32, kind: Op): void {
    const { kinds } = this
    if (op >= 0 && op < toI32(kinds.length)) {
      kinds[op] = kind
    }
  }

  private put(op: i32, i: i32, v: f64): void {
    const { nums } = this
    if (op < 0 || op >= OPS || i < 0 || i >= OP_NUMS) {
      return
    }
    const at = op * OP_NUMS + i
    if (at < toI32(nums.length)) {
      nums[at] = v
    }
  }

  private dye(op: i32, i: i32, v: u32): void {
    const { colours } = this
    if (op < 0 || op >= OPS || i < 0 || i >= OP_COLOURS) {
      return
    }
    const at = op * OP_COLOURS + i
    if (at < toI32(colours.length)) {
      colours[at] = v
    }
  }

  // Adds an op whose numbers are all 0, and answers which it is, or -1 when the list is full.
  private add(kind: Op): i32 {
    const op = this.length
    if (op < 0 || op >= OPS) {
      return -1
    }
    this.length = op + 1
    if (op >= toI32(this.kinds.length)) {
      this.kinds.push(kind)
      const nothing: Picture | null = null
      this.pictures.push(nothing)
      const plain: Face | null = null
      this.faces.push(plain)
      for (let i: i32 = 0; i < OP_NUMS; i++) {
        this.nums.push(NONE)
      }
      for (let i: i32 = 0; i < OP_COLOURS; i++) {
        this.colours.push(BLANK)
      }
      return op
    }
    this.retype(op, kind)
    if (op < toI32(this.pictures.length)) {
      this.pictures[op] = null
    }
    if (op < toI32(this.faces.length)) {
      this.faces[op] = null
    }
    for (let i: i32 = 0; i < OP_NUMS; i++) {
      this.put(op, i, NONE)
    }
    for (let i: i32 = 0; i < OP_COLOURS; i++) {
      this.dye(op, i, BLANK)
    }
    return op
  }

  private shape(kind: Op, s: Shape): i32 {
    const op = this.add(kind)
    const w = length(s.w)
    const h = length(s.h)
    const topLeft = length(s.topLeft)
    const topRight = length(s.topRight)
    const bottomRight = length(s.bottomRight)
    const bottomLeft = length(s.bottomLeft)
    // CSS Backgrounds and Borders 3, "Corner Overlap": one factor for all four, so the shape keeps its look.
    let fit = FULL
    fit = fitting(fit, w, topLeft + topRight)
    fit = fitting(fit, w, bottomLeft + bottomRight)
    fit = fitting(fit, h, topLeft + bottomLeft)
    fit = fitting(fit, h, topRight + bottomRight)
    this.put(op, 0, nearer(s.x))
    this.put(op, 1, nearer(s.y))
    this.put(op, 2, w)
    this.put(op, 3, h)
    this.put(op, 4, topLeft * fit)
    this.put(op, 5, topRight * fit)
    this.put(op, 6, bottomRight * fit)
    this.put(op, 7, bottomLeft * fit)
    return op
  }
}

const isOne = (a: Picture | null, b: Picture | null): boolean =>
  a === null || b === null ? a === null && b === null : a === b

const isOneFace = (a: Face | null, b: Face | null): boolean =>
  a === null || b === null ? a === null && b === null : a === b

const fitting = (fit: f64, side: f64, radii: f64): f64 => (radii > side ? smaller(fit, side / radii) : fit)
