// `nish/gfx/drawing`. The colours were worked by hand from the blend, and the areas
// are those of the shapes. The last check is a hash of every byte of one picture with
// a little of everything, which the native build and the wasm32 one both have to give.
import {
  DRAWING_ERASE,
  DRAWING_FLAT,
  DRAWING_INSIDE,
  DRAWING_MAX_POINTS,
  DRAWING_MAX_SIDE,
  DRAWING_MAX_STOPS,
  DRAWING_OVER,
  DRAWING_ROUND,
  GfxDrawing
} from "nish/gfx/drawing"

const HALF_TURN: f64 = 3.141592653589793
const FULL_TURN: f64 = 6.283185307179586
// What a cubic curve and a line that is 4 wide cover, worked out from their points.
const LATE: f64 = 72.0
const SLANTED: f64 = 328.649357
// Further than a place may be.
const FAR: f64 = 2000000000.0
const RED: u32 = 0xffff0000
const BLUE: u32 = 0xff0000ff
const BLACK: u32 = 0xff000000
const WHITE: u32 = 0xffffffff

// How many checks failed.
const failures = new Float64Array(1)

const verdict = (name: string, ok: boolean): void => {
  if (!ok) {
    failures[0] = failures[0] + 1.0
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
}

const byte = (picture: GfxDrawing, i: i32): u32 => {
  const { pixels } = picture
  return i >= 0 && i < toI32(pixels.length) ? toU32(pixels[i]) : 0
}

// Where a pixel starts in the bytes, or -1 outside the picture.
const indexOf = (picture: GfxDrawing, x: i32, y: i32): i32 => {
  const { width, height } = picture
  if (x < 0 || x >= width || y < 0 || y >= height) {
    return -1
  }
  // The most a picture has, which is what shows the sum below fits.
  if (x >= 2048 || y >= 2048 || width < 0 || width > 2048) {
    return -1
  }
  return (y * width + x) * 4
}

const alphaAt = (picture: GfxDrawing, x: i32, y: i32): i32 => {
  const i = indexOf(picture, x, y)
  return i >= 0 && i < 16777216 ? toI32(byte(picture, i + 3)) : -1
}

// The colour of a pixel, `0xAARRGGBB`.
const pixelAt = (picture: GfxDrawing, x: i32, y: i32): u32 => {
  const i = indexOf(picture, x, y)
  if (i < 0 || i >= 16777216) {
    return 0
  }
  const red = byte(picture, i) << 16
  const green = byte(picture, i + 1) << 8
  return (byte(picture, i + 3) << 24) | red | green | byte(picture, i + 2)
}

const checkPixel = (name: string, picture: GfxDrawing, x: i32, y: i32, want: u32): void => {
  const got = pixelAt(picture, x, y)
  verdict(got === want ? name : `${name}: ${got}, want ${want}`, got === want)
}

const checkAlpha = (name: string, picture: GfxDrawing, x: i32, y: i32, want: i32): void => {
  const got = alphaAt(picture, x, y)
  verdict(got === want ? name : `${name}: ${got}, want ${want}`, got === want)
}

// How many pixels are painted, with a share of one for a soft one.
const areaOf = (picture: GfxDrawing): f64 => {
  const { pixels } = picture
  let sum: f64 = 0.0
  for (let i: i32 = 3; i < 16777216 && i < toI32(pixels.length); i += 4) {
    sum += toF64(pixels[i])
  }
  return sum / 255.0
}

const checkArea = (name: string, picture: GfxDrawing, want: f64, share: f64): void => {
  const got = areaOf(picture)
  const ok = Math.abs(got - want) <= want * share
  verdict(ok ? name : `${name}: ${got}, want ${want}`, ok)
}

const isSame = (a: GfxDrawing, b: GfxDrawing): boolean => {
  if (a.pixels.length !== b.pixels.length) {
    return false
  }
  for (let i: i32 = 0; i < 16777216 && i < toI32(a.pixels.length); i++) {
    if (byte(a, i) !== byte(b, i)) {
      return false
    }
  }
  return true
}

const sizes = (): void => {
  const picture = new GfxDrawing(3, 2)
  verdict("size: four bytes a pixel", picture.pixels.length === 24 && picture.width === 3 && picture.height === 2)
  verdict("size: it starts empty", areaOf(picture) === 0.0)
  verdict("size: the largest", new GfxDrawing(DRAWING_MAX_SIDE, 1).pixels.length === 8192)
  const none = new GfxDrawing(DRAWING_MAX_SIDE + 1, 1)
  verdict("size: too wide has no pixels", none.pixels.length === 0 && none.width === 0 && none.height === 0)
  const level = new GfxDrawing(4, 0)
  verdict("size: nothing high has no pixels", level.pixels.length === 0 && level.width === 0)
  none.clear(RED)
  none.rect(0.0, 0.0, 4.0, 4.0)
  const painted = none.fill() && none.stroke(1.0, DRAWING_FLAT) && none.fillRect(0.0, 0.0, 4.0, 4.0) && none.clip()
  verdict("size: no pixels, nothing to paint", painted && none.pixels.length === 0)
  picture.clear(0x80102030)
  checkPixel("clear: every pixel", picture, 2, 1, 0x80102030)
}

const rectangles = (): void => {
  const whole = new GfxDrawing(8, 8)
  whole.color(RED)
  verdict("rectangle: painted", whole.fillRect(2.0, 2.0, 3.0, 2.0))
  checkPixel("rectangle: its first pixel", whole, 2, 2, RED)
  checkPixel("rectangle: its last pixel", whole, 4, 3, RED)
  checkArea("rectangle: nothing outside it", whole, 6.0, 0.0)

  const half = new GfxDrawing(8, 8)
  half.fillRect(1.5, 1.5, 2.0, 2.0)
  checkAlpha("rectangle: a quarter of a pixel", half, 1, 1, 64)
  checkAlpha("rectangle: half a pixel", half, 2, 1, 128)
  checkAlpha("rectangle: a whole pixel", half, 2, 2, 255)
  checkAlpha("rectangle: its far corner", half, 3, 3, 64)

  const path = new GfxDrawing(8, 8)
  path.rect(1.5, 1.5, 2.0, 2.0)
  path.fill()
  verdict("rectangle: the path gives the same bytes", isSame(half, path))

  const back = new GfxDrawing(8, 8)
  back.fillRect(3.5, 3.5, -2.0, -2.0)
  verdict("rectangle: from its other corner", isSame(half, back))

  const outside = new GfxDrawing(4, 4)
  outside.fillRect(-100.0, 1.0, 1000.0, 2.0)
  checkArea("rectangle: cut to the picture", outside, 8.0, 0.0)

  const turned = new GfxDrawing(40, 40)
  turned.at(20.0, 20.0, HALF_TURN / 4.0, 1.0, 1.0)
  turned.fillRect(-10.0, -5.0, 20.0, 10.0)
  checkArea("rectangle: turned, it keeps its area", turned, 200.0, 0.005)
  checkAlpha("rectangle: turned clockwise, it reaches down on the right", turned, 26, 26, 255)
  checkAlpha("rectangle: and not up there", turned, 26, 13, 0)
}

const shapes = (): void => {
  const disc = new GfxDrawing(100, 100)
  disc.arc(50.0, 50.0, 40.0, 40.0, 0.0, FULL_TURN)
  verdict("disc: filled", disc.fill())
  checkArea("disc: its area", disc, HALF_TURN * 1600.0, 0.005)
  checkAlpha("disc: soft at its edge", disc, 50, 90, 0)
  const edge = alphaAt(disc, 78, 78)
  verdict("disc: soft on the slope", edge > 0 && edge < 255)

  const ellipse = new GfxDrawing(100, 100)
  ellipse.arc(50.0, 50.0, 45.0, 15.0, 0.0, FULL_TURN)
  ellipse.fill()
  checkArea("arc: two radii", ellipse, HALF_TURN * 675.0, 0.005)
  checkAlpha("arc: the first is across", ellipse, 90, 50, 255)

  const quarter = new GfxDrawing(50, 50)
  quarter.moveTo(0.0, 0.0)
  quarter.arc(0.0, 0.0, 40.0, 40.0, 0.0, HALF_TURN / 2.0)
  quarter.fill()
  const more = new GfxDrawing(100, 100)
  more.arc(50.0, 50.0, 40.0, 40.0, 0.0, FULL_TURN * 2.5)
  more.fill()
  verdict("arc: no more than a full turn", isSame(more, disc))
  checkArea("arc: clockwise from the right", quarter, HALF_TURN * 400.0, 0.005)

  const ring = new GfxDrawing(100, 100)
  ring.arc(50.0, 50.0, 40.0, 40.0, 0.0, FULL_TURN)
  ring.close()
  ring.moveTo(70.0, 50.0)
  ring.arc(50.0, 50.0, 20.0, 20.0, FULL_TURN, 0.0)
  ring.fill()
  checkArea("hole: the other way round", ring, HALF_TURN * 1200.0, 0.005)
  checkAlpha("hole: nothing in the middle", ring, 50, 50, 0)

  const both = new GfxDrawing(100, 100)
  both.arc(50.0, 50.0, 40.0, 40.0, 0.0, FULL_TURN)
  both.close()
  both.moveTo(70.0, 50.0)
  both.arc(50.0, 50.0, 20.0, 20.0, 0.0, FULL_TURN)
  both.fill()
  verdict("hole: none the same way round", isSame(both, disc))

  // Two thirds of the triangle of its three points, which is 1,800.
  const quad = new GfxDrawing(64, 64)
  quad.moveTo(2.0, 2.0)
  quad.quadTo(32.0, 62.0, 62.0, 2.0)
  quad.fill()
  checkArea("quadTo: its area", quad, 1200.0, 0.005)

  const cubic = new GfxDrawing(64, 64)
  cubic.moveTo(2.0, 2.0)
  cubic.cubicTo(2.0, 42.0, 62.0, 42.0, 62.0, 2.0)
  cubic.fill()
  checkArea("cubicTo: its area", cubic, 1440.0, 0.005)
}

const places = (): void => {
  const moved = new GfxDrawing(40, 40)
  // A quarter turn clockwise sends what is on the right down, after it was scaled.
  moved.at(10.0, 5.0, HALF_TURN / 2.0, 3.0, 2.0)
  moved.rect(0.0, 0.0, 10.0, -2.0)
  moved.at(0.0, 0.0, 0.0, 1.0, 1.0)
  moved.rect(30.0, 30.0, 2.0, 2.0)
  moved.fill()
  checkArea("at: scaled", moved, 120.0 + 4.0, 0.001)
  checkAlpha("at: turned, then moved", moved, 11, 33, 255)
  checkAlpha("at: undone", moved, 31, 31, 255)

  const wide = new GfxDrawing(40, 40)
  wide.at(0.0, 0.0, 0.0, 10.0, 10.0)
  wide.moveTo(1.0, 2.0)
  wide.lineTo(3.0, 2.0)
  wide.stroke(4.0, DRAWING_FLAT)
  checkArea("at: the width of a stroke stays", wide, 80.0, 0.001)

  const next = new GfxDrawing(20, 20)
  next.lineTo(2.0, 2.0)
  next.lineTo(6.0, 2.0)
  next.lineTo(6.0, 6.0)
  next.close()
  // From 2, 2 again, where the closed part started.
  next.lineTo(2.0, 10.0)
  next.lineTo(-2.0, 10.0)
  next.fill()
  checkArea("close: the next part starts where that one did", next, 8.0 + 12.0, 0.01)
  next.begin()
  next.clear(0)
  next.fill()
  checkArea("begin: the path is gone", next, 0.0, 0.0)
  next.rect(2.0, 2.0, 2.0, 2.0)
  next.begin()
  next.lineTo(10.0, 10.0)
  next.lineTo(14.0, 10.0)
  next.lineTo(14.0, 14.0)
  next.fill()
  checkArea("begin: after a closed part, the next one starts where it says", next, 8.0, 0.01)

  // A curve that starts at its first bend is a line, or nearly one.
  const first = new GfxDrawing(20, 20)
  first.quadTo(10.0, 10.0, 18.0, 10.0)
  first.lineTo(18.0, 18.0)
  first.fill()
  checkArea("quadTo: as the first thing, it starts at its bend", first, 32.0, 0.01)
  first.clear(0)
  first.begin()
  first.cubicTo(10.0, 10.0, 18.0, 10.0, 18.0, 10.0)
  first.lineTo(18.0, 18.0)
  first.fill()
  checkArea("cubicTo: as the first thing, it starts at its bend", first, 32.0, 0.01)

  // All of the bend of these is at one end.
  const late = new GfxDrawing(20, 20)
  late.moveTo(2.0, 2.0)
  late.cubicTo(2.0, 8.0, 2.0, 14.0, 18.0, 14.0)
  late.fill()
  checkArea("cubicTo: a bend at its end", late, LATE, 0.005)
  const early = new GfxDrawing(20, 20)
  early.moveTo(18.0, 14.0)
  early.cubicTo(2.0, 14.0, 2.0, 8.0, 2.0, 2.0)
  early.fill()
  checkArea("cubicTo: a bend at its start", early, LATE, 0.005)

  // The closed part is no more than a line. The curve after it goes from 2, 2, and
  // has two thirds of the triangle 2, 2 to 10, 18 to 18, 2, or three fifths of the square.
  const after = new GfxDrawing(20, 20)
  after.moveTo(2.0, 2.0)
  after.lineTo(6.0, 2.0)
  after.close()
  after.quadTo(10.0, 18.0, 18.0, 2.0)
  after.fill()
  checkArea("quadTo: after a closed part, from where that started", after, 256.0 / 3.0, 0.01)
  after.clear(0)
  after.begin()
  after.moveTo(2.0, 2.0)
  after.lineTo(6.0, 2.0)
  after.close()
  after.cubicTo(2.0, 18.0, 18.0, 18.0, 18.0, 2.0)
  after.fill()
  checkArea("cubicTo: after a closed part, from where that started", after, 153.6, 0.01)
}

// A disc that runs out of a small picture has the same pixels there as in a large one.
const checkCut = (name: string, x: f64, y: f64): void => {
  const big = new GfxDrawing(120, 120)
  big.arc(x + 50.0, y + 50.0, 30.0, 34.0, 0.0, FULL_TURN)
  big.fill()
  const small = new GfxDrawing(20, 20)
  small.arc(x, y, 30.0, 34.0, 0.0, FULL_TURN)
  small.fill()
  let furthest: f64 = 0.0
  for (let row: i32 = 0; row < 20; row++) {
    for (let column: i32 = 0; column < 20; column++) {
      const wide = toF64(alphaAt(big, column + 50, row + 50))
      furthest = Math.max(furthest, Math.abs(toF64(alphaAt(small, column, row)) - wide))
    }
  }
  const area = areaOf(small)
  verdict(name, furthest <= 1.0 && area > 20.0 && area < 380.0)
}

const outside = (): void => {
  checkCut("outside: past the left", -14.0, 10.0)
  checkCut("outside: past the right", 34.0, 10.0)
  checkCut("outside: past the top", 10.0, -22.0)
  checkCut("outside: past the bottom", 10.0, 42.0)
  checkCut("outside: past a corner", -8.0, 30.0)

  const around = new GfxDrawing(16, 16)
  around.moveTo(-100000.0, 8.0)
  around.lineTo(8.0, -100000.0)
  around.lineTo(100000.0, 8.0)
  around.lineTo(8.0, 100000.0)
  around.fill()
  checkArea("outside: far past every side", around, 256.0, 0.0)

  const away = new GfxDrawing(16, 16)
  away.rect(100.0, 3.0, 20.0, 5.0)
  away.rect(-100.0, 3.0, 20.0, 5.0)
  verdict("outside: nothing to paint", away.fill() && areaOf(away) === 0.0)
  away.begin()
  away.rect(0.0, 0.0, 16.0, 16.0)
  away.fill()
  away.clear(0)
  away.begin()
  away.rect(-50.0, 0.0, 10.0, 16.0)
  verdict("outside: nor to stroke", away.stroke(2.0, DRAWING_FLAT) && areaOf(away) === 0.0)

  // What is outside is not counted as painting. Each of these would be too much. With
  // all of it on one side there is no pixel to work out.
  const tall = new GfxDrawing(16, 16)
  tall.rect(4.0, -1000000.0, 4.0, 2000000.0)
  verdict("outside: a tall one is no more work", tall.fill() && areaOf(tall) === 64.0)
  const beside = new GfxDrawing(16, 16)
  for (let i: i32 = 0; i < DRAWING_MAX_POINTS; i++) {
    beside.lineTo(-100.0, i % 2 === 0 ? 0.0 : 16.0)
  }
  verdict("outside: nor are many on one side", beside.fill() && areaOf(beside) === 0.0)
  verdict("outside: nor many above", isFree(-1000.0))
  verdict("outside: nor many below", isFree(1000.0))

  const level = new GfxDrawing(1024, 16)
  level.rect(0.0, 0.0, 4.0, 4.0)
  level.moveTo(0.0, 2.0)
  for (let i: i32 = 0; i < 30000; i++) {
    level.lineTo(1024.0, 2.0)
    level.lineTo(0.0, 2.0)
  }
  verdict("level: lines that cover nothing are no work", level.fill() && areaOf(level) === 16.0)
}

// Whether a picture can be stroked when the path also turns back 60,000 times at some
// height outside. Its round corners are more lines than one outline may have pixels.
const isFree = (y: f64): boolean => {
  const picture = new GfxDrawing(16, 16)
  picture.moveTo(0.0, 8.0)
  picture.lineTo(16.0, 8.0)
  picture.moveTo(0.0, y)
  for (let i: i32 = 0; i < 30000; i++) {
    picture.lineTo(8.0, y)
    picture.lineTo(0.0, y)
  }
  return picture.stroke(100.0, DRAWING_ROUND) && areaOf(picture) === 256.0
}

const strokes = (): void => {
  const cross = new GfxDrawing(32, 32)
  cross.color(0x80ffffff)
  cross.moveTo(4.0, 4.0)
  cross.lineTo(28.0, 28.0)
  cross.lineTo(28.0, 4.0)
  cross.lineTo(4.0, 28.0)
  verdict("stroke: painted", cross.stroke(4.0, DRAWING_ROUND))
  checkAlpha("stroke: where it crosses itself, once", cross, 16, 16, 128)
  checkAlpha("stroke: and beside that", cross, 10, 10, 128)

  const flat = new GfxDrawing(20, 20)
  flat.moveTo(4.0, 8.0)
  flat.lineTo(12.0, 8.0)
  flat.stroke(4.0, DRAWING_FLAT)
  checkArea("stroke: flat ends stop at the points", flat, 32.0, 0.0)
  checkAlpha("stroke: as wide above", flat, 4, 6, 255)
  checkAlpha("stroke: as below", flat, 11, 9, 255)

  const round = new GfxDrawing(20, 20)
  round.moveTo(4.0, 8.0)
  round.lineTo(12.0, 8.0)
  round.stroke(4.0, DRAWING_ROUND)
  checkArea("stroke: round ends are half a disc each", round, 32.0 + HALF_TURN * 4.0, 0.01)
  const end = alphaAt(round, 2, 7)
  verdict("stroke: a round end, past the point", end > 128 && end < 255)

  const corner = new GfxDrawing(20, 20)
  corner.moveTo(4.0, 16.0)
  corner.lineTo(4.0, 4.0)
  corner.lineTo(16.0, 4.0)
  corner.stroke(4.0, DRAWING_FLAT)
  checkArea("stroke: a pointed corner", corner, 4.0 * 14.0 + 4.0 * 10.0, 0.0)
  corner.clear(0)
  corner.stroke(4.0, DRAWING_ROUND)
  checkArea("stroke: a round corner", corner, 92.0 + HALF_TURN * 5.0, 0.01)
  // The disc of the corner covers 0.3152 of this pixel. The lines that stand for it
  // run inside it, by no more than a fortieth of a pixel.
  const share = alphaAt(corner, 2, 2)
  verdict("stroke: no more than the disc in its corner", share >= 74 && share <= 81)

  const sharp = new GfxDrawing(40, 20)
  sharp.moveTo(4.0, 9.0)
  sharp.lineTo(24.0, 10.0)
  sharp.lineTo(4.0, 11.0)
  sharp.stroke(2.0, DRAWING_FLAT)
  checkAlpha("stroke: a sharp corner is cut off", sharp, 25, 10, 0)
  checkAlpha("stroke: at its point", sharp, 23, 10, 255)

  const box = new GfxDrawing(20, 20)
  box.rect(4.0, 4.0, 8.0, 8.0)
  box.stroke(2.0, DRAWING_FLAT)
  checkArea("stroke: a closed part has a corner where it starts", box, 64.0, 0.0)
  const twice = new GfxDrawing(20, 20)
  twice.moveTo(4.0, 4.0)
  twice.lineTo(12.0, 4.0)
  twice.lineTo(12.0, 12.0)
  twice.lineTo(4.0, 12.0)
  twice.lineTo(4.0, 4.0)
  twice.close()
  twice.stroke(2.0, DRAWING_FLAT)
  verdict("stroke: and the same one when its last point is its first", isSame(twice, box))

  // What a line covers is its length times its width, when its corners meet inside too.
  const slanted = new GfxDrawing(40, 40)
  slanted.moveTo(6.0, 5.0)
  slanted.lineTo(33.0, 14.0)
  slanted.lineTo(12.0, 31.0)
  slanted.close()
  slanted.stroke(4.0, DRAWING_FLAT)
  checkArea("stroke: a slanted closed part", slanted, SLANTED, 0.0005)
  const again = new GfxDrawing(40, 40)
  again.moveTo(6.0, 5.0)
  again.lineTo(33.0, 14.0)
  again.lineTo(12.0, 31.0)
  again.lineTo(6.0, 5.0)
  again.close()
  again.stroke(4.0, DRAWING_FLAT)
  verdict("stroke: that one with its first point again", isSame(again, slanted))

  // The sides meet 4 times the root of two above the corner, at 14.84.
  const roof = new GfxDrawing(40, 40)
  roof.moveTo(10.5, 30.5)
  roof.lineTo(20.5, 20.5)
  roof.lineTo(30.5, 30.5)
  roof.stroke(8.0, DRAWING_FLAT)
  const tip = alphaAt(roof, 20, 15)
  verdict("stroke: a point reaches past the width", tip >= 224 && tip <= 226)

  const dot = new GfxDrawing(20, 20)
  dot.moveTo(10.0, 10.0)
  dot.lineTo(10.0, 10.0)
  verdict("stroke: a flat dot is nothing", dot.stroke(8.0, DRAWING_FLAT) && areaOf(dot) === 0.0)
  dot.stroke(8.0, DRAWING_ROUND)
  checkArea("stroke: a round dot is a disc", dot, HALF_TURN * 16.0, 0.01)
  dot.clear(0)
  dot.begin()
  dot.moveTo(10.0, 10.0)
  verdict("stroke: a place to start is no dot", dot.stroke(8.0, DRAWING_ROUND) && areaOf(dot) === 0.0)

  verdict("stroke: there and back leaves whole pixels and empty ones", isSameBack(DRAWING_FLAT))
  verdict("stroke: and with round ends", isSameBack(DRAWING_ROUND))

  // Two halves of a pixel's height, and where they cross a half and a half again.
  const thin = new GfxDrawing(16, 16)
  thin.moveTo(1.0, 8.25)
  thin.lineTo(15.0, 8.25)
  thin.moveTo(8.5, 1.0)
  thin.lineTo(8.5, 15.0)
  thin.stroke(0.5, DRAWING_FLAT)
  verdict("stroke: what a thin line covers adds up", alphaAt(thin, 4, 8) === 128 && alphaAt(thin, 8, 8) === 255)

  verdict("stroke: a closed circle has no spike", isRing(DRAWING_FLAT))
  verdict("stroke: nor with round corners", isRing(DRAWING_ROUND))
  const wide = new GfxDrawing(16, 16)
  addDots(wide, 100)
  verdict("stroke: a few dots may be as wide as can be", wide.stroke(1000000000.0, DRAWING_ROUND))
  wide.clear(0)
  addDots(wide, 1000)
  verdict("stroke: refused for too many round ends", !wide.stroke(1000000000.0, DRAWING_ROUND) && areaOf(wide) === 0.0)
  verdict("stroke: and the next one paints", wide.stroke(4.0, DRAWING_ROUND) && alphaAt(wide, 8, 8) === 255)

  verdict("stroke: a flat line that turns right back keeps its paint", lostBack(DRAWING_FLAT) === 0)
  verdict("stroke: and a round one", lostBack(DRAWING_ROUND) === 0)
  verdict("stroke: a flat line covers each of its pieces", isEachPiece(DRAWING_FLAT))
  verdict("stroke: a round one does, and nothing else", isEachPiece(DRAWING_ROUND))
}

const addDots = (picture: GfxDrawing, count: i32): void => {
  picture.begin()
  for (let i: i32 = 0; i < count; i++) {
    picture.moveTo(8.0, 8.0)
    picture.lineTo(8.0, 8.0)
  }
}

// Whether the line of a closed circle stays between its two edges, for a start in any
// of 100 directions. A circle ends a rounding error from where it began, and that
// piece must not count as one that runs some way.
const isRing = (ends: i32): boolean => {
  const ring = new GfxDrawing(64, 64)
  for (let i: i32 = 0; i < 100; i++) {
    const from = (toF64(i) * FULL_TURN) / 100.0
    ring.clear(0)
    ring.begin()
    ring.arc(32.0, 32.0, 15.0, 15.0, from, from + FULL_TURN)
    ring.close()
    ring.stroke(24.0, ends)
    for (let at: i32 = 0; at < 4096; at++) {
      const x = toF64(at % 64) - 31.5
      const y = toF64(at / 64) - 31.5
      const away = Math.sqrt(x * x + y * y)
      const alpha = alphaAt(ring, at % 64, at / 64)
      if ((away > 28.0 && alpha !== 0) || (away > 4.0 && away < 26.0 && alpha !== 255)) {
        return false
      }
    }
  }
  return true
}

// Whether a line there and back covers what the line there does, in 60 directions. A
// pixel at its edge is covered twice, so only whole and empty ones are compared.
const isSameBack = (ends: i32): boolean => {
  const there = new GfxDrawing(40, 40)
  const back = new GfxDrawing(40, 40)
  for (let i: i32 = 0; i < 60; i++) {
    const angle = (toF64(i) * FULL_TURN) / 60.0
    const x = 20.0 + 13.3 * Math.cos(angle)
    const y = 20.0 + 13.3 * Math.sin(angle)
    there.clear(0)
    there.begin()
    there.moveTo(20.0, 20.0)
    there.lineTo(x, y)
    there.stroke(5.0, ends)
    back.clear(0)
    back.begin()
    back.moveTo(20.0, 20.0)
    back.lineTo(x, y)
    back.lineTo(20.0, 20.0)
    back.stroke(5.0, ends)
    for (let at: i32 = 0; at < 1600; at++) {
      const one = alphaAt(there, at % 40, at / 40)
      const two = alphaAt(back, at % 40, at / 40)
      if ((one === 255 && two < 253) || (one === 0 && two > 2)) {
        return false
      }
    }
  }
  return true
}

// How many of 360 directions lose paint when a line goes there and a part of the way
// back, which it had painted already. The way back turns by as near to half a turn as
// numbers get, on either side of it.
const lostBack = (ends: i32): i32 => {
  const there = new GfxDrawing(64, 64)
  const back = new GfxDrawing(64, 64)
  let lost: i32 = 0
  for (let i: i32 = 0; i < 360; i++) {
    const angle = (toF64(i) * FULL_TURN) / 360.0
    const x = 24.0 * Math.cos(angle)
    const y = 24.0 * Math.sin(angle)
    there.clear(0)
    there.begin()
    there.moveTo(32.0, 32.0)
    there.lineTo(32.0 + x, 32.0 + y)
    there.stroke(10.0, ends)
    back.clear(0)
    back.begin()
    back.moveTo(32.0, 32.0)
    back.lineTo(32.0 + x, 32.0 + y)
    back.lineTo(32.0 + x * 0.3, 32.0 + y * 0.3)
    back.stroke(10.0, ends)
    if (areaOf(back) < areaOf(there) - 0.1 && lost < 360) {
      lost = lost + 1
    }
  }
  return lost
}

// Whether 200 lines with long and short pieces, which turn both ways, cover all that
// each of their pieces covers by itself. A round line covers nothing else. The arcs
// are lines, so a pixel inside both may come out a few levels apart.
const isEachPiece = (ends: i32): boolean => {
  const line = new GfxDrawing(40, 40)
  const pieces = new GfxDrawing(40, 40)
  let seed: u32 = 7
  for (let round: i32 = 0; round < 200; round++) {
    line.clear(0)
    line.begin()
    pieces.clear(0)
    let fromX: f64 = 0.0
    let fromY: f64 = 0.0
    for (let i: i32 = 0; i < 5; i++) {
      seed = seed * 1664525 + 1013904223
      const isNear = i > 0 && (seed >> 30) !== 0
      const across = toF64((seed >> 8) & 255) / 255.0
      const down = toF64((seed >> 16) & 255) / 255.0
      const x = isNear ? fromX + 9.0 * across - 4.5 : 8.0 + 24.0 * across
      const y = isNear ? fromY + 9.0 * down - 4.5 : 8.0 + 24.0 * down
      line.lineTo(x, y)
      if (i > 0) {
        pieces.begin()
        pieces.moveTo(fromX, fromY)
        pieces.lineTo(x, y)
        pieces.stroke(6.0, ends)
      }
      fromX = x
      fromY = y
    }
    line.stroke(6.0, ends)
    for (let y: i32 = 0; y < 40; y++) {
      for (let x: i32 = 0; x < 40; x++) {
        const whole = alphaAt(line, x, y)
        const some = alphaAt(pieces, x, y)
        if ((some === 255 && whole < 240) || (ends === DRAWING_ROUND && some === 0 && whole > 5)) {
          return false
        }
      }
    }
  }
  return true
}

const modes = (): void => {
  const picture = new GfxDrawing(4, 1)
  picture.fillRect(1.0, 0.0, 1.0, 1.0)
  picture.clear(0)
  // 128 / 255 of red and the rest of blue.
  picture.color(BLUE)
  picture.fillRect(0.0, 0.0, 1.0, 1.0)
  picture.color(0x800000ff)
  picture.fillRect(1.0, 0.0, 1.0, 1.0)
  picture.color(0x80ff0000)
  picture.fillRect(0.0, 0.0, 3.0, 1.0)
  checkPixel("over: on a solid colour", picture, 0, 0, 0xff80007f)
  checkPixel("over: on a see-through one", picture, 1, 0, 0xc0aa0055)
  checkPixel("over: on nothing", picture, 2, 0, 0x80ff0000)

  verdict("mode: taken", picture.mode(DRAWING_ERASE))
  picture.clear(0xff123456)
  picture.fillRect(0.0, 0.0, 1.0, 1.0)
  checkPixel("erase: by the alpha painted", picture, 0, 0, 0x7f123456)
  picture.color(WHITE)
  picture.fillRect(1.0, 0.0, 1.0, 1.0)
  checkPixel("erase: all of it, and the colour stays", picture, 1, 0, 0x00123456)
  checkPixel("erase: nowhere else", picture, 2, 0, 0xff123456)
  picture.clear(0x80123456)
  picture.color(0x80ff0000)
  picture.fillRect(0.0, 0.0, 1.0, 1.0)
  checkPixel("erase: a share of what is there", picture, 0, 0, 0x40123456)
  picture.mode(DRAWING_OVER)
  picture.clear(0x00123456)
  picture.color(0x00ffffff)
  picture.fillRect(0.0, 0.0, 4.0, 1.0)
  checkPixel("over: a colour that is not there changes nothing", picture, 0, 0, 0x00123456)

  picture.mode(DRAWING_INSIDE)
  picture.clear(0)
  picture.mode(DRAWING_OVER)
  picture.color(0x800000ff)
  picture.fillRect(0.0, 0.0, 2.0, 1.0)
  picture.mode(DRAWING_INSIDE)
  picture.color(RED)
  picture.fillRect(0.0, 0.0, 0.5, 1.0)
  picture.fillRect(1.0, 0.0, 2.0, 1.0)
  checkPixel("inside: mixed, and the alpha stays", picture, 0, 0, 0x8080007f)
  checkPixel("inside: covered, and the alpha stays", picture, 1, 0, 0x80ff0000)
  checkPixel("inside: nothing where there was nothing", picture, 2, 0, 0)

  verdict("mode: another number refused", !picture.mode(3) && !picture.mode(-1))
  picture.fillRect(3.0, 0.0, 1.0, 1.0)
  checkPixel("mode: and the last one stays", picture, 3, 0, 0)
}

// The lines of an arc are as many as its size in the picture asks for.
const arcs = (): void => {
  const grown = new GfxDrawing(100, 100)
  grown.at(50.0, 50.0, 0.3, 40.0, 40.0)
  grown.arc(0.0, 0.0, 1.0, 1.0, 0.0, FULL_TURN)
  grown.fill()
  checkArea("arc: as round when it was scaled up", grown, 5026.5, 0.001)

  const high = new GfxDrawing(100, 100)
  high.arc(50.0, 50.0, 2.0, 45.0, 0.0, FULL_TURN)
  high.fill()
  checkArea("arc: as round when it is high and narrow", high, 282.7, 0.001)

  // So many turns take more points than a path has, unless it is one.
  const turns = new GfxDrawing(100, 100)
  turns.arc(50.0, 50.0, 40.0, 40.0, 0.0, -1000000.0)
  verdict("arc: many turns back are one", turns.fill())
  checkArea("arc: and as large as one", turns, 5026.5, 0.001)
  turns.begin()
  turns.arc(50.0, 50.0, 40.0, 40.0, 0.0, 1000000.0)
  verdict("arc: and so are many turns on", turns.fill())
}

// A program keeps a drawing between calls in an array outside of its functions.
const kept = new Array<GfxDrawing | null>(1)

const keep = (): void => {
  const picture = new GfxDrawing(16, 16)
  picture.color(RED)
  picture.rect(2.0, 2.0, 8.0, 8.0)
  picture.fill()
  kept[0] = picture
}

const paintKept = (colour: u32): boolean => {
  const picture = kept[0]
  if (picture === null) {
    return false
  }
  picture.color(colour)
  picture.lineTo(14.0, 14.0)
  return picture.stroke(2.0, DRAWING_ROUND)
}

const checkKept = (): void => {
  const picture = kept[0]
  if (picture === null) {
    verdict("kept: a drawing outside of every function", false)
    return
  }
  checkPixel("kept: what the first call painted", picture, 7, 4, RED)
  checkPixel("kept: what a later call added to its path", picture, 12, 12, BLUE)
}

const gradients = (): void => {
  const row = new GfxDrawing(16, 1)
  verdict("linear: taken", row.linear(4.5, 0.0, 12.5, 0.0))
  row.fillRect(0.0, 0.0, 16.0, 1.0)
  checkArea("linear: no stops, no colour", row, 0.0, 0.0)
  verdict("stop: taken", row.stop(0.0, BLACK) && row.stop(0.5, RED) && row.stop(0.5, BLUE) && row.stop(1.0, WHITE))
  row.fillRect(0.0, 0.0, 16.0, 1.0)
  checkPixel("linear: before its start", row, 0, 0, BLACK)
  checkPixel("linear: at its first stop", row, 4, 0, BLACK)
  checkPixel("linear: in the middle of two", row, 6, 0, 0xff800000)
  checkPixel("linear: before a sharp edge", row, 7, 0, 0xffbf0000)
  checkPixel("linear: on it", row, 8, 0, BLUE)
  checkPixel("linear: after it", row, 9, 0, 0xff4040ff)
  checkPixel("linear: at its last stop", row, 12, 0, WHITE)
  checkPixel("linear: past its end", row, 15, 0, WHITE)
  row.clear(0)
  row.linear(4.5, 0.0, 12.5, 0.0)
  row.fillRect(0.0, 0.0, 16.0, 1.0)
  checkArea("linear: a second one has none of the first one's stops", row, 0.0, 0.0)
  row.linear(4.5, 0.0, 12.5, 0.0)
  row.stop(0.0, BLACK)
  row.stop(1.0, WHITE)
  row.fillRect(0.0, 0.0, 16.0, 1.0)
  const filled = new GfxDrawing(16, 1)
  filled.linear(4.5, 0.0, 12.5, 0.0)
  filled.stop(0.0, BLACK)
  filled.stop(1.0, WHITE)
  filled.rect(0.0, 0.0, 16.0, 1.0)
  filled.fill()
  verdict("linear: a path has the same one", isSame(filled, row))
  const single = new GfxDrawing(16, 1)
  single.linear(-4.0, 0.0, -1.0, 0.0)
  single.stop(0.0, RED)
  single.fillRect(0.0, 0.0, 16.0, 1.0)
  checkPixel("linear: one stop is one colour", single, 5, 0, RED)
  row.linear(-4.0, 0.0, -1.0, 0.0)
  row.stop(0.0, RED)
  row.stop(1.0, BLUE)
  row.fillRect(0.0, 0.0, 16.0, 1.0)
  checkPixel("linear: all of a picture past its end", row, 0, 0, BLUE)

  const faded = new GfxDrawing(16, 1)
  faded.linear(4.5, 0.0, 12.5, 0.0)
  faded.stop(0.0, 0x00ff0000)
  faded.stop(1.0, RED)
  faded.at(3.0, 0.0, 0.0, 1.0, 1.0)
  faded.fillRect(-3.0, 0.0, 16.0, 1.0)
  checkPixel("linear: alpha goes too, and `at` does not move it", faded, 8, 0, 0x80ff0000)

  const discs = new GfxDrawing(17, 17)
  discs.radial(8.5, 8.5, 2.0, 8.5, 8.5, 6.0)
  discs.stop(0.0, BLACK)
  discs.stop(1.0, WHITE)
  discs.fillRect(0.0, 0.0, 17.0, 17.0)
  checkPixel("radial: inside the first circle", discs, 9, 8, BLACK)
  checkPixel("radial: halfway, across", discs, 12, 8, 0xff808080)
  checkPixel("radial: halfway, up", discs, 8, 4, 0xff808080)
  checkPixel("radial: on the second", discs, 14, 8, WHITE)
  checkPixel("radial: outside it", discs, 16, 16, WHITE)

  // The middle goes 4 to the right while the radius goes to 8, so a place on the right
  // is 12 a whole way and one on the left is 4.
  const ball = new GfxDrawing(17, 17)
  ball.radial(4.5, 8.5, 0.0, 8.5, 8.5, 8.0)
  ball.stop(0.0, BLACK)
  ball.stop(1.0, WHITE)
  ball.fillRect(0.0, 0.0, 17.0, 17.0)
  checkPixel("radial: two middles, at the first", ball, 4, 8, BLACK)
  checkPixel("radial: two middles, halfway on the far side", ball, 10, 8, 0xff808080)
  checkPixel("radial: two middles, halfway on the near side", ball, 2, 8, 0xff808080)
  checkPixel("radial: two middles, at the second", ball, 16, 8, WHITE)

  const touching = new GfxDrawing(17, 17)
  verdict("radial: two that touch", touching.radial(4.5, 8.5, 0.0, 8.5, 8.5, 4.0))
  touching.stop(0.0, BLACK)
  touching.stop(1.0, WHITE)
  touching.fillRect(0.0, 0.0, 17.0, 17.0)
  checkPixel("radial: halfway away from where they touch", touching, 8, 8, 0xff808080)
  checkPixel("radial: past where they touch", touching, 0, 8, WHITE)
  checkPixel("radial: where they touch", touching, 4, 8, BLACK)
  checkPixel("radial: level with where they touch", touching, 4, 0, WHITE)
  // The squares of these come out a little further apart than the circles are.
  verdict("radial: two that touch, as near as numbers are", touching.radial(0.0, 0.0, 0.0, 0.8, 1.5, 1.7))
}

const refusedColours = (): void => {
  const picture = new GfxDrawing(4, 1)
  picture.color(RED)
  verdict("linear: refused between one point", !picture.linear(3.0, 3.0, 3.0, 3.0))
  verdict("linear: refused at no place", !picture.linear(0.0 / 0.0, 0.0, 4.0, 0.0))
  const isStartFar = picture.linear(FAR, 0.0, 4.0, 0.0) || picture.linear(0.0, FAR, 4.0, 0.0)
  const isEndFar = picture.linear(0.0, 0.0, FAR, 0.0) || picture.linear(0.0, 0.0, 4.0, FAR)
  verdict("linear: refused too far", !isStartFar && !isEndFar)
  // The second circle is the largest there is and holds the first, so that only the one
  // place that is too far can be why.
  const far: f64 = 1500000000.0
  const near: f64 = 900000000.0
  const most: f64 = 1000000000.0
  const apart = new GfxDrawing(1, 1)
  verdict("radial: taken as far out as it goes", apart.radial(near, near, 0.0, near, near, most))
  const isFirstFar = picture.radial(far, 0.0, 0.0, near, 0.0, most) || picture.radial(0.0, far, 0.0, 0.0, near, most)
  const isSecondFar = picture.radial(near, 0.0, 0.0, far, 0.0, most) || picture.radial(0.0, near, 0.0, 0.0, far, most)
  verdict("radial: refused too far", !isFirstFar && !isSecondFar)
  verdict("radial: refused too large", !picture.radial(0.0, 0.0, 0.0, 4.0, 0.0, FAR))
  verdict("radial: refused when the first reaches out", !picture.radial(0.0, 0.0, 1.0, 4.0, 0.0, 4.5))
  verdict("radial: refused below 0", !picture.radial(0.0, 0.0, -1.0, 0.0, 0.0, 4.0))
  verdict("radial: refused for two that are one", !picture.radial(0.0, 0.0, 4.0, 0.0, 0.0, 4.0))
  verdict("stop: refused for a plain colour", !picture.stop(0.0, BLUE))
  picture.fillRect(0.0, 0.0, 1.0, 1.0)
  checkPixel("colour: the last one stays", picture, 0, 0, RED)

  picture.linear(0.0, 0.0, 4.0, 0.0)
  verdict("stop: refused below 0", !picture.stop(-0.1, RED))
  verdict("stop: refused above 1", !picture.stop(1.1, RED))
  verdict("stop: refused at no number", !picture.stop(0.0 / 0.0, RED))
  picture.stop(0.5, BLUE)
  verdict("stop: refused before the last one", !picture.stop(0.25, RED))
  let added: i32 = 1
  for (let i: i32 = 0; i < 20; i++) {
    added += picture.stop(1.0, BLUE) ? 1 : 0
  }
  verdict("stop: refused when there are 8", added === DRAWING_MAX_STOPS)
  picture.fillRect(0.0, 0.0, 4.0, 1.0)
  checkPixel("stop: a refused one adds nothing", picture, 0, 0, BLUE)
}

const clips = (): void => {
  const picture = new GfxDrawing(12, 12)
  picture.rect(2.0, 2.0, 6.5, 6.0)
  verdict("clip: taken", picture.clip())
  picture.color(RED)
  picture.fillRect(0.0, 0.0, 12.0, 12.0)
  checkArea("clip: nothing outside it", picture, 36.0 + 6.0 * (128.0 / 255.0), 0.000001)
  checkAlpha("clip: a soft edge", picture, 8, 4, 128)

  picture.clear(0)
  picture.begin()
  picture.rect(4.0, 4.0, 8.0, 8.0)
  picture.clip()
  picture.fill()
  checkArea("clip: a second one narrows it", picture, 16.0 + 4.0 * (128.0 / 255.0), 0.000001)
  checkAlpha("clip: only where both are", picture, 3, 3, 0)

  // Two edges that are half a pixel each leave a quarter.
  picture.unclip()
  picture.clear(0)
  picture.begin()
  picture.rect(1.5, 0.0, 4.0, 4.0)
  picture.clip()
  picture.clip()
  picture.fillRect(0.0, 0.0, 12.0, 12.0)
  checkAlpha("clip: two soft edges multiply", picture, 1, 1, 64)
  checkAlpha("clip: an older one left nothing", picture, 5, 3, 64)

  const beside = new GfxDrawing(12, 12)
  beside.rect(20.0, 0.0, 4.0, 4.0)
  const isTaken = beside.clip()
  beside.fillRect(0.0, 0.0, 12.0, 12.0)
  verdict("clip: one that is outside leaves nothing", isTaken && areaOf(beside) === 0.0)

  picture.begin()
  picture.lineTo(0.0 / 0.0, 1.0)
  verdict("clip: refused", !picture.clip())
  picture.clear(0)
  picture.fillRect(0.0, 0.0, 12.0, 12.0)
  checkAlpha("clip: a refused one changes nothing", picture, 2, 2, 255)
  checkAlpha("clip: nor ends the last one", picture, 8, 8, 0)

  picture.begin()
  picture.clear(0)
  verdict("clip: an empty path", picture.clip())
  picture.fillRect(0.0, 0.0, 12.0, 12.0)
  checkArea("clip: leaves nothing", picture, 0.0, 0.0)
  picture.unclip()
  picture.fillRect(0.0, 0.0, 12.0, 12.0)
  checkArea("unclip: all of it again", picture, 144.0, 0.0)
}

const isQuadFilled = (picture: GfxDrawing, cx: f64, cy: f64): boolean => {
  picture.begin()
  picture.moveTo(2.0, 2.0)
  picture.lineTo(3.0, 2.0)
  picture.quadTo(cx, cy, 3.0, 3.0)
  return picture.fill()
}

const isCubicFilled = (picture: GfxDrawing, cx: f64, cy: f64, dx: f64, dy: f64): boolean => {
  picture.begin()
  picture.moveTo(2.0, 2.0)
  picture.lineTo(3.0, 2.0)
  picture.cubicTo(cx, cy, dx, dy, 3.0, 3.0)
  return picture.fill()
}

const isArcFilled = (picture: GfxDrawing, radius: f64, from: f64, to: f64): boolean => {
  picture.begin()
  picture.arc(2.0, 2.0, radius, 1.0, from, to)
  return picture.fill()
}

const refusals = (): void => {
  const picture = new GfxDrawing(1024, 16)
  picture.color(RED)
  picture.rect(0.0, 0.0, 4.0, 4.0)
  const isStroked = picture.stroke(0.0, DRAWING_FLAT) || picture.stroke(-1.0, DRAWING_FLAT)
  verdict("stroke: refused without a width", !isStroked && !picture.stroke(0.0 / 0.0, DRAWING_FLAT))
  verdict("stroke: refused when too wide", !picture.stroke(FAR, DRAWING_FLAT))
  verdict("stroke: refused for other ends", !picture.stroke(1.0, 2))
  verdict("fillRect: refused at no place", !picture.fillRect(0.0, 0.0 / 0.0, 1.0, 1.0))
  verdict("fillRect: refused too far", !picture.fillRect(0.0, 0.0, 1e300, 1.0))
  // Turned by an eighth, each of these has one corner that is too far, and never the
  // same one.
  const reach: f64 = 800000000.0
  picture.at(0.0, 0.0, FULL_TURN / 8.0, 1.0, 1.0)
  const isStartOut = picture.fillRect(reach, reach, -reach, -reach)
  const isEndOut = picture.fillRect(0.0, 0.0, reach, reach)
  const isAcrossOut = picture.fillRect(0.0, -reach, reach, reach)
  const isDownOut = picture.fillRect(reach, 0.0, -reach, -reach)
  verdict("fillRect: refused for any corner too far", !isStartOut && !isEndOut && !isAcrossOut && !isDownOut)
  picture.at(0.0, 0.0, 0.0, 1.0, 1.0)
  picture.moveTo(1e300, 0.0)
  verdict("fill: refused for a point at no place", !picture.fill() && !picture.stroke(1.0, DRAWING_FLAT))
  picture.begin()
  picture.rect(-FAR, 0.0, 4.0, 4.0)
  verdict("fill: refused too far to the left", !picture.fill())
  const bad: f64 = 0.0 / 0.0
  const isQuad = isQuadFilled(picture, bad, 1.0) || isQuadFilled(picture, 1.0, bad)
  verdict("quadTo: refused to bend towards no place", !isQuad && !isQuadFilled(picture, 1.0 / 0.0, 1.0))
  const isLeaving = isCubicFilled(picture, bad, 1.0, 2.0, 2.0) || isCubicFilled(picture, 1.0, bad, 2.0, 2.0)
  const isArriving = isCubicFilled(picture, 1.0, 1.0, bad, 2.0) || isCubicFilled(picture, 1.0, 1.0, 2.0, bad)
  verdict("cubicTo: refused to leave towards no place", !isLeaving)
  verdict("cubicTo: refused to arrive from no place", !isArriving)
  verdict("cubicTo: refused for both", !isCubicFilled(picture, 1.0 / 0.0, 1.0, 1.0 / 0.0, 2.0))
  const isAngle = isArcFilled(picture, 1.0, bad, 1.0) || isArcFilled(picture, 1.0, 0.0, bad)
  verdict("arc: refused without an angle", !isAngle && !isArcFilled(picture, 1.0, 1.0 / 0.0, 1.0))
  verdict("arc: refused without a radius", !isArcFilled(picture, bad, 0.0, 1.0))
  checkArea("refused: nothing was painted", picture, 0.0, 0.0)

  // 1,100 lines from side to side cross more than 1,048,576 pixels.
  picture.begin()
  for (let i: i32 = 0; i < 550; i++) {
    picture.lineTo(0.0, 1.0)
    picture.lineTo(1024.0, 15.0)
  }
  verdict("fill: refused for too much", !picture.fill())
  verdict("stroke: refused for too much", !picture.stroke(2.0, DRAWING_ROUND))
  verdict("clip: refused for too much", !picture.clip())
  checkArea("refused: and again nothing was painted", picture, 0.0, 0.0)

  picture.begin()
  for (let i: i32 = 0; i < DRAWING_MAX_POINTS; i++) {
    picture.lineTo(i % 2 === 0 ? 1.0 : 3.0, i % 4 < 2 ? 1.0 : 3.0)
  }
  verdict("path: as many points as it has", picture.fill())
  picture.lineTo(5.0, 5.0)
  picture.clear(0)
  verdict("path: refused with one more", !picture.fill() && !picture.clip() && areaOf(picture) === 0.0)
  picture.begin()
  picture.rect(0.0, 0.0, 2.0, 2.0)
  verdict("path: begin starts afresh", picture.fill() && areaOf(picture) === 4.0)
}

// One picture with a little of everything.
const scene = (): void => {
  const sign = new GfxDrawing(96, 64)
  sign.clear(0xff1c3a5e)
  sign.linear(0.0, 0.0, 30.0, 64.0)
  sign.stop(0.0, 0xffffd27a)
  sign.stop(0.3, 0x80c08040)
  sign.stop(1.0, 0xffe0762f)
  sign.arc(30.3, 32.1, 25.7, 21.2, 0.3, 6.1)
  sign.fill()
  sign.radial(64.0, 24.0, 1.5, 70.0, 32.0, 24.0)
  sign.stop(0.0, WHITE)
  sign.stop(1.0, 0x402040ff)
  sign.begin()
  sign.at(70.0, 32.0, 0.7, 20.0, 14.0)
  sign.moveTo(-1.0, 0.0)
  sign.cubicTo(-0.5, -1.4, 0.4, 1.2, 1.0, 0.0)
  sign.quadTo(0.2, 1.9, -1.0, 0.0)
  sign.fill()
  sign.color(0xc0103020)
  sign.stroke(3.3, DRAWING_ROUND)
  sign.at(0.0, 0.0, 0.0, 1.0, 1.0)
  sign.begin()
  sign.arc(48.0, 32.0, 30.0, 28.0, 0.0, 6.2832)
  sign.clip()
  sign.mode(DRAWING_ERASE)
  sign.color(0x90000000)
  sign.begin()
  sign.moveTo(10.0, 60.0)
  sign.lineTo(40.0, 20.0)
  sign.lineTo(44.0, 58.0)
  sign.lineTo(90.0, 8.0)
  sign.stroke(5.5, DRAWING_FLAT)
  sign.mode(DRAWING_INSIDE)
  sign.color(0x60ff80ff)
  sign.fillRect(20.25, 12.5, 50.5, 40.125)
  let hash: u32 = 2166136261
  for (let i: i32 = 0; i < 16777216 && i < toI32(sign.pixels.length); i++) {
    hash = (hash ^ byte(sign, i)) * 16777619
  }
  console.log(`picture: ${hash}`)
}

export const main = (): i32 => {
  sizes()
  rectangles()
  shapes()
  places()
  arcs()
  keep()
  outside()
  strokes()
  modes()
  gradients()
  refusedColours()
  clips()
  refusals()
  verdict("kept: painted by a later call", paintKept(BLUE))
  checkKept()
  scene()
  return failures[0] === 0.0 ? 0 : 1
}
