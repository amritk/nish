/**
 * `nish/gfx/drawing` — a picture painted by the program: shapes, curves, lines,
 * gradients and erasing, for a `gfxImage` or a file.
 *
 *     import { GfxDrawing } from "nish/gfx/drawing"
 *
 *     export const main = (): i32 => {
 *       const sign = new GfxDrawing(64, 32)
 *       sign.clear(0xff1c3a5e)
 *       sign.linear(0, 0, 0, 32) // from the top to the bottom
 *       sign.stop(0, 0xffffd27a)
 *       sign.stop(1, 0xffe0762f)
 *       sign.begin()
 *       sign.arc(32, 16, 10, 10, 0, 6.2832)
 *       return sign.fill() && sign.pixels.length === 64 * 32 * 4 ? 0 : 1
 *     }
 *
 * `nish/raster` draws rectangles, discs and a pixel font straight into a frame,
 * 60 times a second. A `GfxDrawing` makes a picture with soft edges and alpha,
 * once or when something changes.
 *
 * **Places.** x goes right and y goes down, in pixels, and a whole number is an
 * edge between pixels. An angle is in radians and goes clockwise on the screen.
 *
 * **Colours** are `0xAARRGGBB`, as in `nish/ui/display-list`, and are mixed as they
 * are stored and not as light, as a browser canvas does.
 *
 * **Answers.** `fill`, `stroke`, `fillRect` and `clip` answer `true` when they did it
 * or had nothing to do, and `false` when they refused, and then the picture is as it
 * was.
 *
 * **The same bytes on every target.** Each number comes from `+`, `-`, `*`, `/`,
 * `Math.sqrt`, rounding and the sine, the cosine and the arc tangent of
 * `std/math.ts`, which are the same code natively and on a page.
 *
 * **Where the methods come from.** A curve is cut into as many lines as Wang's bound
 * asks for, which the second differences of its control points give (G. Wang, 1984).
 * The corners of a line and the limit of a pointed one are those of the chapter on
 * painting in SVG 2. The colour of a gradient between two circles is what the HTML
 * standard says of `createRadialGradient`, but for the places that no circle reaches
 * where the two touch: they take the last stop here, and nothing there.
 */

import { Coverage, floored } from "../font/raster"
import { atan2F64, cosF64, sinF64 } from "../math"

/** The most pixels a side of a drawing has. */
export const DRAWING_MAX_SIDE: i32 = 2048

/** The most points a path has, with those that its curves are cut into. */
export const DRAWING_MAX_POINTS: i32 = 65536

/** The most colours a gradient has. */
export const DRAWING_MAX_STOPS: i32 = 8

/** For `mode`: paints on top of what is there. What a drawing starts with. */
export const DRAWING_OVER: i32 = 0

/** For `mode`: takes away what is there, by the alpha that is painted. */
export const DRAWING_ERASE: i32 = 1

/** For `mode`: paints only where there is something already, and leaves its alpha. */
export const DRAWING_INSIDE: i32 = 2

/** For `stroke`: a line ends at its last point, and its corners are pointed. */
export const DRAWING_FLAT: i32 = 0

/** For `stroke`: a line has round ends, half its width past its last point, and round corners. */
export const DRAWING_ROUND: i32 = 1

// The pixels of the largest drawing, and the bytes of them.
const MOST_PIXELS: i32 = 4194304
const MOST_BYTES: i32 = 16777216

const NONE: f64 = 0
const HALF: f64 = 0.5
const WHOLE: f64 = 1
const LEVELS: f64 = 255
const HALF_TURN: f64 = 3.141592653589793
const FULL_TURN: f64 = 6.283185307179586
// Further than any place a picture needs, and near enough that what is worked out
// from two places is finite.
const FARTHEST: f64 = 1e9
// A line that stands in for a part of a curve is no more than a fortieth of a pixel
// from it. These are what the count of lines is worked out from: a fortieth into
// the greatest distance of a chord from a part of an arc of radius 1 and sweep 1,
// which is an eighth, and into that of a curve whose control points bend by 1.
const ARC_LINES: f64 = 5
const QUAD_LINES: f64 = 10
const CUBIC_LINES: f64 = 30
// Below this, half the width of a line times one less the cosine of a corner, a
// corner cut straight across is within a fortieth of a pixel of a round one.
const STRAIGHT: f64 = 0.1
// One more than the cosine of the sharpest corner whose point is within four times
// half the width of the line: 2 over 4 squared.
const SHARPEST: f64 = 0.125
// Points of a line no further apart than this are one. A circle ends a rounding error
// from where it began, and a piece that short runs in no way that means anything, so
// that its corners would point anywhere.
const NEAR: f64 = 0.000001
// The most lines of one outline. The cover counts only those that reach the box, and
// most of the round corners and ends of a very wide line do not.
const MOST_LINES: f64 = 16777216
// How far outside its second circle the first one of a gradient may reach, as a
// share, for two that touch and whose numbers were rounded.
const SLACK: f64 = 0.000000001

const STARTS: u8 = 1
const CLOSED: u8 = 2

// Where the next point of a path goes: it starts a part, goes on with one, or comes
// after a part that was closed, whose first point it goes on from.
const AT_NOTHING: i32 = 0
const AT_PART: i32 = 1
const AT_CLOSED: i32 = 2

const lesser = (a: f64, b: f64): f64 => (a < b ? a : b)

const larger = (a: f64, b: f64): f64 => (a > b ? a : b)

const size = (v: f64): f64 => (v < 0 ? -v : v)

const root = (v: f64): f64 => (v > 0 ? Math.sqrt(v) : NONE)

const long = (x: f64, y: f64): f64 => root(x * x + y * y)

const within = (v: f64, low: f64, high: f64): f64 => larger(low, lesser(high, v))

// Whether a number is one a place may have, which one that is not a number is not.
const isPlace = (v: f64): boolean => v >= -FARTHEST && v <= FARTHEST

const isPoint = (x: f64, y: f64): boolean => isPlace(x) && isPlace(y)

const channel = (colour: u32, shift: u32): f64 => toF64((colour >> shift) & 0xff)

const byteOf = (v: f64): u8 => toU8(floored(v + HALF, 0, 255))

// How many lines a curve is cut into, for the square of that count.
const linesFor = (square: f64): i32 => floored(Math.ceil(root(square)), 1, DRAWING_MAX_POINTS)

const isSide = (v: i32): boolean => v >= 1 && v <= DRAWING_MAX_SIDE

// The index before another one in a path.
const before = (i: i32): i32 => (i > 0 && i <= DRAWING_MAX_POINTS ? i - 1 : 0)

// The points of a path, in pixels of the picture.
class Path {
  private readonly xs: f64[] = []
  private readonly ys: f64[] = []
  private readonly marks: u8[] = []
  count: i32 = 0
  // Whether every point that was added is there.
  isWhole: boolean = true
  left: f64 = 0
  top: f64 = 0
  right: f64 = 0
  bottom: f64 = 0
  private state: i32 = AT_NOTHING
  private first: i32 = 0
  // The path as `hold` found it.
  private heldCount: i32 = 0
  private heldState: i32 = AT_NOTHING
  private heldFirst: i32 = 0
  private heldLeft: f64 = 0
  private heldTop: f64 = 0
  private heldRight: f64 = 0
  private heldBottom: f64 = 0

  clear(): void {
    this.count = 0
    this.isWhole = true
    this.state = AT_NOTHING
    this.first = 0
  }

  x(i: i32): f64 {
    const { xs } = this
    return i >= 0 && i < toI32(xs.length) ? xs[i] : NONE
  }

  y(i: i32): f64 {
    const { ys } = this
    return i >= 0 && i < toI32(ys.length) ? ys[i] : NONE
  }

  private mark(i: i32): u8 {
    const { marks } = this
    return i >= 0 && i < toI32(marks.length) ? marks[i] : 0
  }

  isClosed(first: i32): boolean {
    return (this.mark(first) & CLOSED) !== 0
  }

  // The point after the last one of the part that starts at `first`.
  end(first: i32): i32 {
    const { count } = this
    for (let i: i32 = first < 0 ? 0 : first; i < count; i++) {
      if (i > first && (this.mark(i) & STARTS) !== 0) {
        return i
      }
    }
    return count
  }

  // Makes sure that a curve has a point to start from: the last one, or the one that
  // is given when there is none.
  ready(x: f64, y: f64): void {
    if (this.state === AT_NOTHING) {
      this.move(x, y)
    } else if (this.state === AT_CLOSED) {
      this.move(this.x(this.first), this.y(this.first))
    }
  }

  move(x: f64, y: f64): void {
    this.first = this.count
    this.state = AT_PART
    this.push(x, y, STARTS)
  }

  line(x: f64, y: f64): void {
    if (this.state === AT_NOTHING) {
      this.move(x, y)
      return
    }
    this.ready(x, y)
    this.push(x, y, 0)
  }

  close(): void {
    const { first, marks } = this
    if (this.state === AT_PART && first >= 0 && first < toI32(marks.length)) {
      marks[first] = STARTS | CLOSED
      this.state = AT_CLOSED
    }
  }

  // Remembers the path as it is, and answers whether it is whole.
  hold(): boolean {
    this.heldCount = this.count
    this.heldState = this.state
    this.heldFirst = this.first
    this.heldLeft = this.left
    this.heldTop = this.top
    this.heldRight = this.right
    this.heldBottom = this.bottom
    return this.isWhole
  }

  // Answers whether all that was added since `hold` is there. If not, it takes that
  // back. Only a path that was whole can be put back.
  keep(): boolean {
    if (this.isWhole) {
      return true
    }
    this.count = this.heldCount
    this.state = this.heldState
    this.first = this.heldFirst
    this.left = this.heldLeft
    this.top = this.heldTop
    this.right = this.heldRight
    this.bottom = this.heldBottom
    this.isWhole = true
    return false
  }

  // Refuses the path for a control point that is no place. Only points between it and
  // others are added, and a curve cut into one line would leave it out.
  bendTo(x: f64, y: f64): void {
    if (!isPoint(x, y)) {
      this.isWhole = false
    }
  }

  private push(x: f64, y: f64, mark: u8): void {
    const { xs, ys, marks, count } = this
    if (!isPoint(x, y) || count < 0 || count >= DRAWING_MAX_POINTS) {
      this.isWhole = false
      return
    }
    if (count < toI32(xs.length) && count < toI32(ys.length) && count < toI32(marks.length)) {
      xs[count] = x
      ys[count] = y
      marks[count] = mark
    } else {
      xs.push(x)
      ys.push(y)
      marks.push(mark)
    }
    this.left = count === 0 ? x : lesser(this.left, x)
    this.top = count === 0 ? y : lesser(this.top, y)
    this.right = count === 0 ? x : larger(this.right, x)
    this.bottom = count === 0 ? y : larger(this.bottom, y)
    this.count = count + 1
  }
}

// How much of each pixel is inside an outline, in the part of the picture that can
// be painted.
class Cut {
  readonly cover: Coverage = new Coverage()
  // The part of the picture that can be painted: all of it, or what a clip left.
  left: i32 = 0
  top: i32 = 0
  right: i32 = 0
  bottom: i32 = 0
  // Whether the cover has every line that was added.
  isWhole: boolean = true
  // How many lines were added, those that cover nothing too.
  private count: f64 = 0
  private x: f64 = 0
  private y: f64 = 0
  private width: f64 = 0
  private height: f64 = 0

  limit(left: i32, top: i32, right: i32, bottom: i32): void {
    this.left = left
    this.top = top
    this.right = right
    this.bottom = bottom
  }

  // Starts an outline that lies between four edges. `false` when none of it can be
  // painted, and then no line may be added.
  open(left: f64, top: f64, right: f64, bottom: f64): boolean {
    const x0 = larger(Math.floor(left), toF64(this.left))
    const y0 = larger(Math.floor(top), toF64(this.top))
    const x1 = lesser(Math.ceil(right), toF64(this.right))
    const y1 = lesser(Math.ceil(bottom), toF64(this.bottom))
    if (!(x1 > x0 && y1 > y0)) {
      return false
    }
    this.x = x0
    this.y = y0
    this.width = x1 - x0
    this.height = y1 - y0
    this.count = 0
    this.isWhole = this.cover.open(x0, y0, x1, y1)
    return true
  }

  // Adds a line, in pixels of the picture. `Coverage.line` writes only to pixels of
  // its box, but gives them the wrong share of a line that runs outside, so a line
  // is cut to the box. What is above and below covers nothing in it. What is on the
  // left or the right goes straight down that side, where it covers the same. A line
  // that covers nothing is left out here, because the cover would count its pixels.
  line(ax: f64, ay: f64, bx: f64, by: f64): void {
    const { width, height } = this
    this.count += WHOLE
    if (this.count > MOST_LINES) {
      this.isWhole = false
    }
    const x0 = ax - this.x
    const y0 = ay - this.y
    const x1 = bx - this.x
    const y1 = by - this.y
    if (y0 === y1 || (y0 <= 0 && y1 <= 0) || (y0 >= height && y1 >= height)) {
      return
    }
    const slope = (x1 - x0) / (y1 - y0)
    const from = within(y0, NONE, height)
    const to = within(y1, NONE, height)
    const left = from === y0 ? x0 : x0 + (from - y0) * slope
    const right = to === y1 ? x1 : x1 + (to - y1) * slope
    const start = within(left, NONE, width)
    const end = within(right, NONE, width)
    if (start === left && end === right) {
      this.add(start, from, end, to)
      return
    }
    if (start === end) {
      this.add(start, from, start, to)
      return
    }
    const rise = (to - from) / (right - left)
    const enters = start === left ? from : from + (start - left) * rise
    const leaves = end === right ? to : to + (end - right) * rise
    this.add(start, from, start, enters)
    this.add(start, enters, end, leaves)
    this.add(end, leaves, end, to)
  }

  // An outline that is not whole stays that way, whoever found it out.
  private add(x0: f64, y0: f64, x1: f64, y1: f64): void {
    if (this.isWhole) {
      this.isWhole = this.cover.line(x0, y0, x1, y1)
    }
  }
}

// The outline of a line of some width along a path. Each piece of it goes round the
// same way, so that where a line crosses itself the pieces add up and do not make a
// hole. The side on the right of the way the line runs is added forwards and the
// other one backwards.
class Pen {
  private readonly out: Cut
  // Half the width of the line.
  private half: f64 = 0
  // The corner that was worked out last: the cosine, which way it turns, and whether
  // the two sides on the inside of it end where they meet.
  private cosine: f64 = 1
  private isRight: boolean = true
  private meets: boolean = false
  private isRound: boolean = false
  // From the corner to where its sides meet, on the right of the line.
  private midX: f64 = 0
  private midY: f64 = 0
  // Where the sides of the piece before the corner end, and of the next one start.
  private endRightX: f64 = 0
  private endRightY: f64 = 0
  private endLeftX: f64 = 0
  private endLeftY: f64 = 0
  private nextRightX: f64 = 0
  private nextRightY: f64 = 0
  private nextLeftX: f64 = 0
  private nextLeftY: f64 = 0

  constructor(out: Cut) {
    this.out = out
  }

  // Adds every part of a path.
  trace(path: Path, half: f64, isRound: boolean): void {
    this.half = half
    this.isRound = isRound
    let first: i32 = 0
    while (first < path.count && this.out.isWhole) {
      const end = path.end(first)
      this.part(path, first, end, path.isClosed(first))
      first = end
    }
  }

  private part(path: Path, first: i32, end: i32, isClosed: boolean): void {
    const { half } = this
    const startX = path.x(first)
    const startY = path.y(first)
    let x = startX
    let y = startY
    let length = NONE
    let ux = NONE
    let uy = NONE
    let firstLength = NONE
    let firstX = NONE
    let firstY = NONE
    // Where the sides of the piece at hand start.
    let rightX = NONE
    let rightY = NONE
    let leftX = NONE
    let leftY = NONE
    const tail = before(end)
    const stop = isClosed ? end : tail
    // How long the last piece of a closed part is, which its first corner comes from,
    // and how far that goes across and down.
    let back = NONE
    let backX = NONE
    let backY = NONE
    for (let i: i32 = first; isClosed && i < stop; i++) {
      const next = i < tail ? i + 1 : first
      const toX = path.x(next)
      const toY = path.y(next)
      const way = long(toX - x, toY - y)
      if (way > NEAR) {
        back = way
        backX = toX - x
        backY = toY - y
        x = toX
        y = toY
      }
    }
    x = startX
    y = startY
    for (let i: i32 = first; i < stop && this.out.isWhole; i++) {
      const next = i < tail ? i + 1 : first
      const toX = path.x(next)
      const toY = path.y(next)
      const way = long(toX - x, toY - y)
      if (!(way > NEAR)) {
        continue
      }
      const vx = (toX - x) / way
      const vy = (toY - y) / way
      if (length > 0) {
        this.corner(x, y, ux, uy, length, vx, vy, way)
        this.join(x, y)
        this.sides(rightX, rightY, leftX, leftY)
      } else {
        firstLength = way
        firstX = vx
        firstY = vy
        if (isClosed) {
          this.corner(x, y, backX / back, backY / back, back, vx, vy, way)
        } else {
          this.cap(x, y, vy * half, -vx * half)
          this.nextRightX = x - vy * half
          this.nextRightY = y + vx * half
          this.nextLeftX = x + vy * half
          this.nextLeftY = y - vx * half
        }
      }
      rightX = this.nextRightX
      rightY = this.nextRightY
      leftX = this.nextLeftX
      leftY = this.nextLeftY
      x = toX
      y = toY
      length = way
      ux = vx
      uy = vy
    }
    if (!(length > 0)) {
      // A part that goes nowhere is a dot. Its two ends are half a disc each if they
      // are round. If they are flat, they are one line there and back.
      if (stop > first) {
        this.cap(x, y, NONE, half)
        this.cap(x, y, NONE, -half)
      }
      return
    }
    if (isClosed) {
      this.corner(x, y, ux, uy, length, firstX, firstY, firstLength)
      this.join(x, y)
    } else {
      this.endRightX = x - uy * half
      this.endRightY = y + ux * half
      this.endLeftX = x + uy * half
      this.endLeftY = y - ux * half
      this.cap(x, y, -uy * half, ux * half)
    }
    this.sides(rightX, rightY, leftX, leftY)
  }

  // The two sides of a piece, from where they start to where its corner ends them.
  private sides(rightX: f64, rightY: f64, leftX: f64, leftY: f64): void {
    this.out.line(rightX, rightY, this.endRightX, this.endRightY)
    this.out.line(this.endLeftX, this.endLeftY, leftX, leftY)
  }

  // Works out where the sides of two pieces end and start at the corner between them.
  private corner(x: f64, y: f64, ux: f64, uy: f64, a: f64, vx: f64, vy: f64, b: f64): void {
    const { half } = this
    const cross = ux * vy - uy * vx
    const cosine = ux * vx + uy * vy
    const isRight = cross >= 0
    // The tangent of half the turn. Past a quarter turn one and the cosine nearly
    // cancel, and the other way to write it does not. A way that turns right back
    // divides by 0 or next to it, which is never short enough.
    const turn = cosine < 0 ? (WHOLE - cosine) / cross : cross / (WHOLE + cosine)
    // On the inside both sides end where they meet, if both pieces reach that far. Half
    // of a piece is left for the corner at its other end.
    const meets = half * size(turn) <= lesser(a, b) * HALF
    const midX = (-uy - turn * ux) * half
    const midY = (ux - turn * uy) * half
    this.cosine = cosine
    this.isRight = isRight
    this.meets = meets
    this.midX = midX
    this.midY = midY
    const isRightCut = meets && isRight
    const isLeftCut = meets && !isRight
    this.endRightX = x + (isRightCut ? midX : -uy * half)
    this.endRightY = y + (isRightCut ? midY : ux * half)
    this.nextRightX = x + (isRightCut ? midX : -vy * half)
    this.nextRightY = y + (isRightCut ? midY : vx * half)
    this.endLeftX = x - (isLeftCut ? midX : -uy * half)
    this.endLeftY = y - (isLeftCut ? midY : ux * half)
    this.nextLeftX = x - (isLeftCut ? midX : -vy * half)
    this.nextLeftY = y - (isLeftCut ? midY : vx * half)
  }

  // Adds what is between two pieces at the corner that was worked out last.
  private join(x: f64, y: f64): void {
    const { endRightX, endRightY, endLeftX, endLeftY, nextRightX, nextRightY, nextLeftX, nextLeftY } = this
    if (this.isRight) {
      if (!this.meets) {
        this.out.line(endRightX, endRightY, x, y)
        this.out.line(x, y, nextRightX, nextRightY)
      }
      this.bend(x, y, nextLeftX, nextLeftY, x - this.midX, y - this.midY, endLeftX, endLeftY)
      return
    }
    if (!this.meets) {
      this.out.line(nextLeftX, nextLeftY, x, y)
      this.out.line(x, y, endLeftX, endLeftY)
    }
    this.bend(x, y, endRightX, endRightY, x + this.midX, y + this.midY, nextRightX, nextRightY)
  }

  // The outside of a corner, from one side to the other, with its point between them.
  private bend(x: f64, y: f64, ax: f64, ay: f64, tipX: f64, tipY: f64, bx: f64, by: f64): void {
    const { cosine, half } = this
    if (this.isRound) {
      if (half * (WHOLE - cosine) > STRAIGHT) {
        const sine = root(WHOLE - cosine * cosine)
        this.round(x, y, ax - x, ay - y, atan2F64(sine, cosine), bx, by)
      } else {
        this.out.line(ax, ay, bx, by)
      }
    } else if (WHOLE + cosine >= SHARPEST) {
      this.out.line(ax, ay, tipX, tipY)
      this.out.line(tipX, tipY, bx, by)
    } else {
      this.out.line(ax, ay, bx, by)
    }
  }

  // The end of a line at a point, from a side of it to the other one across.
  private cap(x: f64, y: f64, vx: f64, vy: f64): void {
    if (this.isRound) {
      this.round(x, y, vx, vy, HALF_TURN, x - vx, y - vy)
    } else {
      this.out.line(x + vx, y + vy, x - vx, y - vy)
    }
  }

  // An arc about a point that starts at `vx`, `vy` from it, goes back by an angle and
  // ends at a point.
  private round(x: f64, y: f64, vx: f64, vy: f64, angle: f64, toX: f64, toY: f64): void {
    const count = linesFor(angle * angle * this.half * ARC_LINES)
    const step = angle / toF64(count)
    const cosine = cosF64(step)
    const sine = sinF64(step)
    let dx = vx
    let dy = vy
    for (let i: i32 = 1; i < count; i++) {
      const nextX = dx * cosine + dy * sine
      const nextY = dy * cosine - dx * sine
      this.out.line(x + dx, y + dy, x + nextX, y + nextY)
      dx = nextX
      dy = nextY
    }
    this.out.line(x + dx, y + dy, toX, toY)
  }
}

const PLAIN: i32 = 0
const LINEAR: i32 = 1
const RADIAL: i32 = 2

// The colour that is painted with. `shade` leaves the one for a place in the four
// numbers, which a plain colour is in all along.
class Ink {
  red: f64 = 0
  green: f64 = 0
  blue: f64 = 0
  // From 0 to 1, as a colour and its alpha are multiplied.
  alpha: f64 = 1
  kind: i32 = PLAIN
  // How many stops there are.
  private count: i32 = 0
  private readonly places: f64[] = []
  // Red, green, blue and alpha of each stop.
  private readonly colours: f64[] = []
  private x: f64 = 0
  private y: f64 = 0
  // From the start of a linear gradient to its end, over the square of its length,
  // and from the middle of the first circle of a radial one to that of the second.
  private dx: f64 = 0
  private dy: f64 = 0
  // The radius of the first circle and what the second one's is more.
  private radius: f64 = 0
  private grows: f64 = 0
  // The square of that less the square of the way between the middles.
  private room: f64 = 0

  plain(argb: u32): void {
    this.kind = PLAIN
    this.red = channel(argb, 16)
    this.green = channel(argb, 8)
    this.blue = channel(argb, 0)
    this.alpha = channel(argb, 24) / LEVELS
  }

  linear(x0: f64, y0: f64, x1: f64, y1: f64): boolean {
    const dx = x1 - x0
    const dy = y1 - y0
    const square = dx * dx + dy * dy
    if (!(isPlace(x0) && isPlace(y0) && isPlace(x1) && isPlace(y1) && square > 0)) {
      return false
    }
    this.start(LINEAR, x0, y0)
    this.dx = dx / square
    this.dy = dy / square
    return true
  }

  radial(x0: f64, y0: f64, radius0: f64, x1: f64, y1: f64, radius1: f64): boolean {
    const dx = x1 - x0
    const dy = y1 - y0
    const grows = radius1 - radius0
    const room = grows * grows - dx * dx - dy * dy
    const isSound = isPlace(x0) && isPlace(y0) && isPlace(x1) && isPlace(y1) && isPlace(radius1)
    if (!(isSound && radius0 >= 0 && grows > 0 && room >= -SLACK * grows * grows)) {
      return false
    }
    this.start(RADIAL, x0, y0)
    this.dx = dx
    this.dy = dy
    this.radius = radius0
    this.grows = grows
    this.room = larger(room, NONE)
    return true
  }

  private start(kind: i32, x: f64, y: f64): void {
    this.kind = kind
    this.x = x
    this.y = y
    this.count = 0
    // What a gradient without stops paints.
    this.alpha = NONE
  }

  stop(at: f64, argb: u32): boolean {
    const { places, colours, count } = this
    if (this.kind === PLAIN || count < 0 || count >= DRAWING_MAX_STOPS || !(at >= 0 && at <= 1)) {
      return false
    }
    if (count > 0 && at < this.place(count - 1)) {
      return false
    }
    if (count >= toI32(places.length)) {
      places.push(NONE)
      for (let i: i32 = 0; i < 4; i++) {
        colours.push(NONE)
      }
    }
    if (count < toI32(places.length)) {
      places[count] = at
    }
    const i = count * 4
    if (i + 3 < toI32(colours.length)) {
      colours[i] = channel(argb, 16)
      colours[i + 1] = channel(argb, 8)
      colours[i + 2] = channel(argb, 0)
      colours[i + 3] = channel(argb, 24) / LEVELS
    }
    this.count = count + 1
    return true
  }

  private place(i: i32): f64 {
    const { places } = this
    return i >= 0 && i < toI32(places.length) ? places[i] : NONE
  }

  // Works out the colour at a place of a gradient.
  shade(x: f64, y: f64): void {
    const { count } = this
    if (count < 1 || count > DRAWING_MAX_STOPS) {
      return
    }
    const px = x - this.x
    const py = y - this.y
    const at = this.kind === LINEAR ? px * this.dx + py * this.dy : this.circle(px, py)
    let next: i32 = 0
    while (next < count && at >= this.place(next)) {
      next++
    }
    if (next === 0 || next >= count) {
      this.mix(next === 0 ? 0 : count - 1, NONE)
      return
    }
    const from = this.place(next - 1)
    this.mix(next - 1, (at - from) / (this.place(next) - from))
  }

  // A share of the way from a stop to the next one, or the stop itself for none of it.
  private mix(stop: i32, share: f64): void {
    const { colours } = this
    if (stop < 0 || stop >= DRAWING_MAX_STOPS) {
      return
    }
    const a = stop * 4
    const b = share > 0 ? a + 4 : a
    if (a + 3 < toI32(colours.length) && b >= 0 && b + 3 < toI32(colours.length)) {
      this.red = colours[a] + (colours[b] - colours[a]) * share
      this.green = colours[a + 1] + (colours[b + 1] - colours[a + 1]) * share
      this.blue = colours[a + 2] + (colours[b + 2] - colours[a + 2]) * share
      this.alpha = colours[a + 3] + (colours[b + 3] - colours[a + 3]) * share
    }
  }

  // How far on the way from the first circle to the second the one is that a place is
  // on, for a place from the middle of the first. With `d` between the middles, a
  // circle a share `t` of the way is where |p - t d| = radius + t grows, which squared
  // is room t t + 2 b t - c = 0. The first circle is inside the second, so a place
  // outside the first is on one circle at most, and `room` and `c` are not below 0.
  private circle(px: f64, py: f64): f64 {
    const { dx, dy, radius, grows, room } = this
    const c = px * px + py * py - radius * radius
    if (!(c > 0)) {
      return NONE
    }
    const b = px * dx + py * dy + radius * grows
    const square = root(b * b + room * c)
    if (b > 0) {
      return c / (b + square)
    }
    // Two circles that touch leave places that no circle reaches: past the last one.
    return room > 0 ? (square - b) / room : WHOLE
  }
}

/**
 * A picture that the program paints. It starts empty, with every pixel see-through,
 * and with opaque black as its colour.
 *
 * To show it, hand `pixels` to `gfxImageWrite` for an image of the same size.
 */
export class GfxDrawing {
  /** The width in pixels, or 0 for a drawing of no pixels. */
  readonly width: i32
  /** The height in pixels, or 0 for a drawing of no pixels. */
  readonly height: i32
  /**
   * The picture: red, green, blue and alpha of each pixel, a byte each, in rows from
   * the top. Alpha is straight, which means that the other three are not multiplied
   * by it. This is what `gfxImageWrite` takes for a `GFX_FORMAT_RGBA8_SRGB` image.
   */
  readonly pixels: u8[]
  private readonly path: Path = new Path()
  private readonly cut: Cut = new Cut()
  private readonly pen: Pen
  private readonly ink: Ink = new Ink()
  // How much of each pixel a clip left. Only what is between the edges of `cut` holds.
  private clips: u8[] = []
  private isClipped: boolean = false
  private painting: i32 = DRAWING_OVER
  // What `at` does to a place: across, down and the move, for x and for y.
  private xx: f64 = 1
  private xy: f64 = 0
  private xt: f64 = 0
  private yx: f64 = 0
  private yy: f64 = 1
  private yt: f64 = 0

  /**
   * A see-through picture.
   *
   * @param width - the width in pixels, 1 to `DRAWING_MAX_SIDE`.
   * @param height - the height in pixels, 1 to `DRAWING_MAX_SIDE`. If either is
   *   another number the drawing has no pixels: it paints nothing, and
   *   `gfxImageWrite` refuses it.
   */
  constructor(width: i32, height: i32) {
    const none: i32 = 0
    const isSound = isSide(width) && isSide(height)
    const across = isSound ? width : none
    const down = isSound ? height : none
    this.width = across
    this.height = down
    this.pixels = blank(across, down, 4)
    this.pen = new Pen(this.cut)
    this.cut.limit(0, 0, across, down)
  }

  /**
   * Sets every pixel to one colour, whatever the mode and the clip are.
   *
   * @param argb - the colour, `0xAARRGGBB`. 0 empties the picture.
   */
  clear(argb: u32): void {
    const { pixels } = this
    const red = toU8((argb >> 16) & 0xff)
    const green = toU8((argb >> 8) & 0xff)
    const blue = toU8(argb & 0xff)
    const alpha = toU8(argb >> 24)
    for (let i: i32 = 0; i < MOST_BYTES; i += 4) {
      if (i + 3 >= toI32(pixels.length)) {
        return
      }
      pixels[i] = red
      pixels[i + 1] = green
      pixels[i + 2] = blue
      pixels[i + 3] = alpha
    }
  }

  /** Forgets the path, to start another one. Where `at` put things stays. */
  begin(): void {
    this.path.clear()
  }

  /**
   * Starts a new part of the path at a point, without a line to it.
   *
   * @param x - how far right the point is.
   * @param y - how far down the point is.
   */
  moveTo(x: f64, y: f64): void {
    this.path.move(this.placeX(x, y), this.placeY(x, y))
  }

  /**
   * Adds a line from the last point to another one. Without a last point it starts
   * the path there, as every call that adds to a path does.
   *
   * @param x - how far right the point is.
   * @param y - how far down the point is.
   */
  lineTo(x: f64, y: f64): void {
    this.path.line(this.placeX(x, y), this.placeY(x, y))
  }

  /**
   * Adds a curve that bends towards one point.
   *
   * @param cx - how far right the point it bends towards is.
   * @param cy - how far down the point it bends towards is.
   * @param x - how far right its end is.
   * @param y - how far down its end is.
   */
  quadTo(cx: f64, cy: f64, x: f64, y: f64): void {
    const { path } = this
    const bx = this.placeX(cx, cy)
    const by = this.placeY(cx, cy)
    const toX = this.placeX(x, y)
    const toY = this.placeY(x, y)
    path.ready(bx, by)
    path.bendTo(bx, by)
    const fromX = path.x(before(path.count))
    const fromY = path.y(before(path.count))
    const count = linesFor(long(fromX - 2 * bx + toX, fromY - 2 * by + toY) * QUAD_LINES)
    for (let i: i32 = 1; i < count; i++) {
      const t = toF64(i) / toF64(count)
      const u = WHOLE - t
      const a = u * u
      const b = 2 * u * t
      const c = t * t
      path.line(a * fromX + b * bx + c * toX, a * fromY + b * by + c * toY)
    }
    path.line(toX, toY)
  }

  /**
   * Adds a curve that leaves towards one point and arrives from another.
   *
   * @param cx - how far right the point it leaves towards is.
   * @param cy - how far down the point it leaves towards is.
   * @param dx - how far right the point it arrives from is.
   * @param dy - how far down the point it arrives from is.
   * @param x - how far right its end is.
   * @param y - how far down its end is.
   */
  cubicTo(cx: f64, cy: f64, dx: f64, dy: f64, x: f64, y: f64): void {
    const { path } = this
    const bx = this.placeX(cx, cy)
    const by = this.placeY(cx, cy)
    const ex = this.placeX(dx, dy)
    const ey = this.placeY(dx, dy)
    const toX = this.placeX(x, y)
    const toY = this.placeY(x, y)
    path.ready(bx, by)
    path.bendTo(bx, by)
    path.bendTo(ex, ey)
    const fromX = path.x(before(path.count))
    const fromY = path.y(before(path.count))
    const leaves = long(fromX - 2 * bx + ex, fromY - 2 * by + ey)
    const arrives = long(bx - 2 * ex + toX, by - 2 * ey + toY)
    const count = linesFor(larger(leaves, arrives) * CUBIC_LINES)
    for (let i: i32 = 1; i < count; i++) {
      const t = toF64(i) / toF64(count)
      const u = WHOLE - t
      const a = u * u * u
      const b = 3 * u * u * t
      const c = 3 * u * t * t
      const d = t * t * t
      path.line(a * fromX + b * bx + c * ex + d * toX, a * fromY + b * by + c * ey + d * toY)
    }
    path.line(toX, toY)
  }

  /**
   * Adds a part of a circle, or of an ellipse when the two radii differ, with a line
   * to its start if the path has a last point.
   *
   * @param x - how far right the middle is.
   * @param y - how far down the middle is.
   * @param across - the radius from left to right.
   * @param down - the radius from top to bottom.
   * @param from - the angle it starts at: 0 is on the right, and a quarter turn,
   *   1.5708, is at the bottom.
   * @param to - the angle it ends at. Below `from` it goes the other way round, which
   *   makes a hole in a shape that goes this way. More than a full turn away, it is
   *   one full turn.
   */
  arc(x: f64, y: f64, across: f64, down: f64, from: f64, to: f64): void {
    const { xx, xy, yx, yy } = this
    const sweep = within(to - from, -FULL_TURN, FULL_TURN)
    const radius = larger(size(across) * long(xx, yx), size(down) * long(xy, yy))
    const count = linesFor(sweep * sweep * radius * ARC_LINES)
    for (let i: i32 = 0; i < count; i++) {
      const angle = from + (sweep * toF64(i)) / toF64(count)
      this.lineTo(x + across * cosF64(angle), y + down * sinF64(angle))
    }
    this.lineTo(x + across * cosF64(from + sweep), y + down * sinF64(from + sweep))
  }

  /**
   * Adds a closed rectangle, as a part of its own.
   *
   * @param x - how far right its left edge is.
   * @param y - how far down its top edge is.
   * @param width - how wide it is.
   * @param height - how high it is.
   */
  rect(x: f64, y: f64, width: f64, height: f64): void {
    this.moveTo(x, y)
    this.lineTo(x + width, y)
    this.lineTo(x + width, y + height)
    this.lineTo(x, y + height)
    this.close()
  }

  /**
   * Joins the last point to the first one of its part, so that `stroke` draws a
   * corner there and no ends. What is added next starts at that first point. `fill`
   * and `clip` take every part as closed.
   */
  close(): void {
    this.path.close()
  }

  /**
   * Remembers the path as it is, for `keepPath`.
   *
   * @internal
   * @returns whether the path is whole. If not, `keepPath` cannot put it back.
   */
  holdPath(): boolean {
    return this.path.hold()
  }

  /**
   * Takes back what was added to the path since `holdPath`, unless all of it is there.
   * What was added must start with `moveTo`: a `close` of the part before it stays.
   *
   * @internal
   * @returns `true`, or `false` when it took it back.
   */
  keepPath(): boolean {
    return this.path.keep()
  }

  /**
   * Places what is added to the path next, and the next `fillRect`: scaled, then
   * turned about 0, 0, then moved. It does not add to the `at` before it, and it
   * moves neither what the path has already, nor a gradient, nor the width of a
   * stroke. `at(0, 0, 0, 1, 1)` undoes it.
   *
   * @param x - how far right 0, 0 is moved.
   * @param y - how far down 0, 0 is moved.
   * @param turn - the angle, clockwise.
   * @param across - what an x is multiplied by. Below 0 it mirrors.
   * @param down - what a y is multiplied by. Below 0 it mirrors.
   */
  at(x: f64, y: f64, turn: f64, across: f64, down: f64): void {
    const cosine = cosF64(turn)
    const sine = sinF64(turn)
    this.xx = cosine * across
    this.xy = -sine * down
    this.xt = x
    this.yx = sine * across
    this.yy = cosine * down
    this.yt = y
  }

  /**
   * Paints with one colour from now on.
   *
   * @param argb - the colour, `0xAARRGGBB`.
   */
  color(argb: u32): void {
    this.ink.plain(argb)
  }

  /**
   * Starts a gradient from one point to another, to paint with from now on. It paints
   * nothing until `stop` gives it a colour. Its places are pixels of the picture,
   * which `at` does not move.
   *
   * @param x0 - how far right its start is.
   * @param y0 - how far down its start is.
   * @param x1 - how far right its end is.
   * @param y1 - how far down its end is.
   * @returns `true`, or `false` when both are one point, or next to it, or one is not a
   *   place, and then the colour stays as it was.
   */
  linear(x0: f64, y0: f64, x1: f64, y1: f64): boolean {
    return this.ink.linear(x0, y0, x1, y1)
  }

  /**
   * Starts a gradient from a circle out to a larger one round it, to paint with from
   * now on. The two may have different middles, as for a highlight off the middle of a
   * planet. It paints nothing until `stop` gives it a colour. Its places are pixels of
   * the picture, which `at` does not move.
   *
   * @param x0 - how far right the middle of the first circle is.
   * @param y0 - how far down the middle of the first circle is.
   * @param radius0 - its radius. 0 is a point.
   * @param x1 - how far right the middle of the second circle is.
   * @param y1 - how far down the middle of the second circle is.
   * @param radius1 - its radius.
   * @returns `true`, or `false` when the first circle does not lie inside the second or
   *   touch it from inside, is the second, or has a middle or a radius that is not a
   *   place, and then the colour stays as it was.
   */
  radial(x0: f64, y0: f64, radius0: f64, x1: f64, y1: f64, radius1: f64): boolean {
    return this.ink.radial(x0, y0, radius0, x1, y1, radius1)
  }

  /**
   * Adds a colour to the gradient. Between two of them the colour goes from one to the
   * other, and before the first and after the last it stays. Two at the same place
   * make a sharp edge.
   *
   * @param at - where it is, from 0 at the start of the gradient to 1 at its end.
   * @param argb - the colour, `0xAARRGGBB`.
   * @returns `true`, or `false` when it was not added: it is a ninth one, it comes
   *   before the last one, `at` is not from 0 to 1, or the paint is one plain colour.
   */
  stop(at: f64, argb: u32): boolean {
    return this.ink.stop(at, argb)
  }

  /**
   * Picks what painting does to what is there.
   *
   * @param what - `DRAWING_OVER`, `DRAWING_ERASE` or `DRAWING_INSIDE`.
   * @returns `true`, or `false` for another number, and then the mode stays as it was.
   */
  mode(what: i32): boolean {
    if (what < DRAWING_OVER || what > DRAWING_INSIDE) {
      return false
    }
    this.painting = what
    return true
  }

  /**
   * Paints the inside of the path, and keeps the path. Where two parts overlap that go
   * round the same way, both are painted, and where they go round opposite ways the
   * inner one is a hole.
   *
   * @returns `true`, or `false` when it refused: the path has too many points or a
   *   point that is not a place, or its lines cross more than about a million pixels.
   */
  fill(): boolean {
    if (!this.path.isWhole) {
      return false
    }
    if (!this.coverPath()) {
      return true
    }
    return this.paint()
  }

  /**
   * Paints a line along the path, and keeps the path. Where it crosses itself it is
   * painted once, but in a pixel that it covers only in part, as at its edges, what each
   * pass covers adds up. A part of one point, which a `lineTo` to the same place makes, is a
   * dot with `DRAWING_ROUND` and nothing with `DRAWING_FLAT`.
   *
   * @param width - how wide the line is, in pixels of the picture.
   * @param ends - `DRAWING_FLAT` or `DRAWING_ROUND`. A flat line has pointed corners,
   *   but for one so sharp that its point would be further from the path than four times
   *   half the width, which is cut straight across.
   * @returns `true`, or `false` when it refused: for what `fill` refuses, for a `width`
   *   that is not above 0 or is above a thousand million, for another number for `ends`,
   *   or for round corners and ends that take more than about sixteen million lines,
   *   which only a very wide line along many points needs.
   */
  stroke(width: f64, ends: i32): boolean {
    const { path } = this
    const isRound = ends === DRAWING_ROUND
    if (!path.isWhole || !(width > 0 && width <= FARTHEST) || !(isRound || ends === DRAWING_FLAT)) {
      return false
    }
    const half = width * HALF
    // Two points have no corner, so nothing reaches further than the side.
    const reach = isRound || path.count < 3 ? half : half * 4
    if (!this.cut.open(path.left - reach, path.top - reach, path.right + reach, path.bottom + reach)) {
      return true
    }
    this.pen.trace(path, half, isRound)
    return this.paint()
  }

  /**
   * Paints a rectangle, with soft edges where one is not on a whole pixel. It leaves
   * the path alone.
   *
   * @param x - how far right its left edge is.
   * @param y - how far down its top edge is.
   * @param width - how wide it is.
   * @param height - how high it is.
   * @returns `true`, or `false` when one of its corners is not a place.
   */
  fillRect(x: f64, y: f64, width: f64, height: f64): boolean {
    const ax = this.placeX(x, y)
    const ay = this.placeY(x, y)
    const bx = this.placeX(x + width, y)
    const by = this.placeY(x + width, y)
    const cx = this.placeX(x + width, y + height)
    const cy = this.placeY(x + width, y + height)
    const dx = this.placeX(x, y + height)
    const dy = this.placeY(x, y + height)
    if (!(isPoint(ax, ay) && isPoint(bx, by) && isPoint(cx, cy) && isPoint(dx, dy))) {
      return false
    }
    const left = lesser(lesser(ax, bx), lesser(cx, dx))
    const top = lesser(lesser(ay, by), lesser(cy, dy))
    const right = larger(larger(ax, bx), larger(cx, dx))
    const bottom = larger(larger(ay, by), larger(cy, dy))
    if (this.xy === 0 && this.yx === 0) {
      this.paintRect(left, top, right, bottom)
      return true
    }
    const { cut } = this
    if (!cut.open(left, top, right, bottom)) {
      return true
    }
    cut.line(ax, ay, bx, by)
    cut.line(bx, by, cx, cy)
    cut.line(cx, cy, dx, dy)
    cut.line(dx, dy, ax, ay)
    return this.paint()
  }

  /**
   * Keeps every later paint inside the path, until `unclip`. A second call narrows it
   * to what is inside both paths. The path is kept.
   *
   * @returns `true`, or `false` when it refused, for what `fill` refuses, and then the
   *   clip stays as it was.
   */
  clip(): boolean {
    const { cut, width, height } = this
    if (!this.path.isWhole) {
      return false
    }
    if (!this.coverPath()) {
      cut.limit(0, 0, 0, 0)
      return true
    }
    if (!cut.isWhole) {
      return false
    }
    const { cover } = cut
    cover.close()
    if (this.clips.length === 0) {
      this.clips = blank(width, height, 1)
    }
    const { clips } = this
    const { alpha, left, top } = cover
    let from: i32 = 0
    for (let row: i32 = 0; row < cover.height; row++) {
      let to = this.pixel(left, top, row)
      for (let column: i32 = 0; column < cover.width; column++) {
        if (from >= 0 && from < toI32(alpha.length) && to >= 0 && to < toI32(clips.length)) {
          const level = alpha[from]
          clips[to] = this.isClipped ? byteOf((toF64(level) * toF64(clips[to])) / LEVELS) : level
          from++
          to++
        }
      }
    }
    if (left >= 0 && left <= DRAWING_MAX_SIDE && top >= 0 && top <= DRAWING_MAX_SIDE) {
      const across = within(toF64(cover.width), NONE, toF64(DRAWING_MAX_SIDE))
      const down = within(toF64(cover.height), NONE, toF64(DRAWING_MAX_SIDE))
      cut.limit(
        left,
        top,
        floored(toF64(left) + across, 0, DRAWING_MAX_SIDE),
        floored(toF64(top) + down, 0, DRAWING_MAX_SIDE)
      )
    }
    this.isClipped = true
    return true
  }

  /** Ends the clip, so that the whole picture is painted again. */
  unclip(): void {
    this.isClipped = false
    this.cut.limit(0, 0, this.width, this.height)
  }

  private placeX(x: f64, y: f64): f64 {
    return this.xx * x + this.xy * y + this.xt
  }

  private placeY(x: f64, y: f64): f64 {
    return this.yx * x + this.yy * y + this.yt
  }

  // Which pixel is the first one of a row of a box.
  private pixel(left: i32, top: i32, row: i32): i32 {
    const { width } = this
    if (left < 0 || left > DRAWING_MAX_SIDE || width < 0 || width > DRAWING_MAX_SIDE) {
      return 0
    }
    if (top < 0 || top > DRAWING_MAX_SIDE || row < 0 || row > DRAWING_MAX_SIDE) {
      return 0
    }
    return left + (top + row) * width
  }

  // Adds the path as an outline. `false` when none of it can be painted.
  private coverPath(): boolean {
    const { path, cut } = this
    const { count } = path
    if (!cut.open(path.left, path.top, path.right, path.bottom)) {
      return false
    }
    let first: i32 = 0
    while (first < count) {
      const end = path.end(first)
      let x = path.x(before(end))
      let y = path.y(before(end))
      for (let i: i32 = first; i < end; i++) {
        const toX = path.x(i)
        const toY = path.y(i)
        cut.line(x, y, toX, toY)
        x = toX
        y = toY
      }
      first = end
    }
    return true
  }

  // Paints what the outline covers.
  private paint(): boolean {
    const { cut, ink } = this
    if (!cut.isWhole) {
      return false
    }
    const { cover } = cut
    cover.close()
    const { alpha, left, top } = cover
    const isPlain = ink.kind === PLAIN
    let from: i32 = 0
    for (let row: i32 = 0; row < cover.height; row++) {
      let to = this.pixel(left, top, row)
      for (let column: i32 = 0; column < cover.width; column++) {
        if (from >= 0 && from < toI32(alpha.length) && to >= 0 && to < toI32(this.pixels.length)) {
          const level = alpha[from]
          if (level !== 0) {
            if (!isPlain) {
              ink.shade(toF64(left) + toF64(column) + HALF, toF64(top) + toF64(row) + HALF)
            }
            this.put(to, toF64(level) / LEVELS)
          }
          from++
          to++
        }
      }
    }
    return true
  }

  // Paints an upright rectangle. A pixel gets the same share of it as from `fill`.
  private paintRect(left: f64, top: f64, right: f64, bottom: f64): void {
    const { cut, ink } = this
    const isPlain = ink.kind === PLAIN
    const fromX = floored(left, cut.left, cut.right)
    const fromY = floored(top, cut.top, cut.bottom)
    const toX = floored(Math.ceil(right), cut.left, cut.right)
    const toY = floored(Math.ceil(bottom), cut.top, cut.bottom)
    for (let row = fromY; row < toY; row++) {
      const y = toF64(row)
      const down = lesser(y + WHOLE, bottom) - larger(y, top)
      let to = this.pixel(fromX, row, 0)
      for (let column = fromX; column < toX; column++) {
        const x = toF64(column)
        const level = floored(down * (lesser(x + WHOLE, right) - larger(x, left)) * LEVELS + HALF, 0, 255)
        if (level > 0) {
          if (!isPlain) {
            ink.shade(x + HALF, y + HALF)
          }
          this.put(to, toF64(level) / LEVELS)
        }
        if (to >= 0 && to < toI32(this.pixels.length)) {
          to++
        }
      }
    }
  }

  // Paints a share of one pixel.
  private put(pixel: i32, share: f64): void {
    const { pixels, ink, clips, painting } = this
    let a = ink.alpha * share
    if (this.isClipped) {
      a = pixel >= 0 && pixel < toI32(clips.length) ? (a * toF64(clips[pixel])) / LEVELS : NONE
    }
    if (!(a > 0) || pixel < 0 || pixel >= MOST_PIXELS) {
      return
    }
    const i = pixel * 4
    if (i + 3 >= toI32(pixels.length)) {
      return
    }
    const there = toF64(pixels[i + 3])
    if (painting === DRAWING_ERASE) {
      pixels[i + 3] = byteOf(there * (WHOLE - a))
      return
    }
    if (painting === DRAWING_INSIDE && there === 0) {
      return
    }
    // How much of the colour that comes out is the one that is painted.
    let part = a
    if (painting === DRAWING_OVER && there < LEVELS) {
      const after = a + (there / LEVELS) * (WHOLE - a)
      part = a / after
      pixels[i + 3] = byteOf(after * LEVELS)
    }
    const red = toF64(pixels[i])
    const green = toF64(pixels[i + 1])
    const blue = toF64(pixels[i + 2])
    pixels[i] = byteOf(red + (ink.red - red) * part)
    pixels[i + 1] = byteOf(green + (ink.green - green) * part)
    pixels[i + 2] = byteOf(blue + (ink.blue - blue) * part)
  }
}

// So many zeros for each pixel of a picture.
const blank = (width: i32, height: i32, each: i32): u8[] => {
  if (
    width >= 0 &&
    width <= DRAWING_MAX_SIDE &&
    height >= 0 &&
    height <= DRAWING_MAX_SIDE &&
    each >= 0 &&
    each <= 4
  ) {
    const length = width * height * each
    if (length >= 0) {
      return new Array<u8>(length)
    }
  }
  return []
}
