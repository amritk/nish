// examples/gfx/demos/ballpark-pictures.ts: the ballpark's four pictures (WP117
// S5), painted by nish/gfx/drawing when the demo starts: the field, the fence's
// wire, the sign on the fence and the scoreboard. No picture file is read.
//
// The scoreboard is the only one painted again. `ballparkRepaint` frees what it
// painted with, so a repaint leaves the program's memory the size it was.
// smoke: skip the module has no main; ballpark.ts links it, and tests/gfx.js runs that
import {
  DRAWING_ERASE,
  DRAWING_FLAT,
  DRAWING_INSIDE,
  DRAWING_OVER,
  DRAWING_ROUND,
  GfxDrawing,
} from "nish/gfx/drawing"
import { GfxImageDesc, gfxImage, gfxImageWrite } from "nish/gfx/image"
import { GfxLettering, LETTERING_MIDDLE } from "nish/gfx/lettering"
import { ballparkLettering } from "./ballpark-font.ts"

/** The pictures, which are also the slots the shader reads them from. */
export const BALLPARK_FIELD: i32 = 0
/** The fence's wire, clear between its strands. */
export const BALLPARK_WIRE: i32 = 1
/** The sign on the fence. */
export const BALLPARK_SIGN: i32 = 2
/** The scoreboard. */
export const BALLPARK_BOARD: i32 = 3

/** The metres of ground the field's picture covers each way. */
export const BALLPARK_FIELD_WIDE: f64 = 60.0
/** How far behind home plate, toward the camera, the field's picture starts. */
export const BALLPARK_FIELD_FRONT: f64 = 16.0
/** How far the fence stands from home plate, in metres. */
export const BALLPARK_FENCE_FAR: f64 = 30.0
/** The most home runs the board can show; the count stays there after one more. */
export const BALLPARK_MOST_RUNS: i32 = 99

/** The texels of the field's picture each way, as a count and a length, and how many a metre takes. */
const FIELD: i32 = 1024
const SIDE: f64 = 1024.0 // FIELD
const METRE: f64 = SIDE / BALLPARK_FIELD_WIDE
/** Home plate in the field's picture. */
const HOME_X: f64 = BALLPARK_FIELD_WIDE * 0.5 * METRE
const HOME_Y: f64 = (BALLPARK_FIELD_WIDE - BALLPARK_FIELD_FRONT) * METRE

/** One more than the image of each picture, so that 0 is a picture not made. */
const IMAGES = new Int32Array(4)

/**
 * Begins the outline of fair ground, spread by `more` radians past each foul
 * line, from `near` to `far` metres from home plate.
 */
const fan = (to: GfxDrawing, near: f64, far: f64, more: f64): void => {
  const from: f64 = -0.75 * Math.PI - more
  const past: f64 = -0.25 * Math.PI + more
  to.begin()
  to.arc(HOME_X, HOME_Y, far * METRE, far * METRE, from, past)
  if (near > 0.0) {
    to.arc(HOME_X, HOME_Y, near * METRE, near * METRE, past, from)
  } else {
    to.lineTo(HOME_X, HOME_Y)
  }
  to.close()
}

/** Fills a disc `radius` metres round a place on the field, in metres. */
const disc = (to: GfxDrawing, x: f64, z: f64, radius: f64, argb: u32): boolean => {
  const around: f64 = radius * METRE
  to.color(argb)
  to.begin()
  to.arc(HOME_X + x * METRE, HOME_Y + z * METRE, around, around, 0.0, 2.0 * Math.PI)
  return to.fill()
}

/** Strokes a line between two places on the field, in metres, `wide` metres thick. */
const line = (to: GfxDrawing, x0: f64, z0: f64, x1: f64, z1: f64, wide: f64): boolean => {
  to.begin()
  to.moveTo(HOME_X + x0 * METRE, HOME_Y + z0 * METRE)
  to.lineTo(HOME_X + x1 * METRE, HOME_Y + z1 * METRE)
  return to.stroke(wide * METRE, DRAWING_FLAT)
}

/** Strokes a rectangle round a place on the field, in metres. */
const box = (to: GfxDrawing, x: f64, z: f64, wide: f64, deep: f64): boolean => {
  to.begin()
  to.rect(HOME_X + (x - wide * 0.5) * METRE, HOME_Y + (z - deep * 0.5) * METRE, wide * METRE, deep * METRE)
  return to.stroke(0.09 * METRE, DRAWING_FLAT)
}

/** Mows what the clip leaves open: bands 3 metres wide, every other one lighter. */
const mown = (to: GfxDrawing): boolean => {
  to.color(0xff3d7a34)
  let good: boolean = to.fillRect(0.0, 0.0, SIDE, SIDE)
  to.color(0xff58983f)
  for (let x: f64 = 1.5; x < BALLPARK_FIELD_WIDE; x = x + 6.0) {
    good = to.fillRect(x * METRE, 0.0, 3.0 * METRE, SIDE) && good
  }
  return good
}

/**
 * Paints the field: what is clear in it shows the ground's own green. The dirt
 * is raked with strokes that land only on dirt, and the grass is mown inside a
 * clip, so neither needs an outline of its own.
 */
const field = (to: GfxDrawing): boolean => {
  // Clear dirt rather than clear black, so that an edge blends to its own colour.
  to.clear(0x00a9714a)
  // The dirt: the warning track round the outfield, then the infield's.
  to.color(0xffa9714a)
  fan(to, 0.0, BALLPARK_FENCE_FAR, 0.05)
  let good: boolean = to.fill()
  good = disc(to, 0.0, 0.0, 4.2, 0xffa9714a) && good
  to.mode(DRAWING_INSIDE)
  to.color(0x2a5c3218)
  for (let i: i32 = 0; i < 22; i = i + 1) {
    const around: f64 = (1.0 + toF64(i) * 1.37) * METRE
    to.begin()
    to.arc(HOME_X, HOME_Y, around, around, -1.05 * Math.PI, 0.05 * Math.PI)
    good = to.stroke(0.22 * METRE, DRAWING_ROUND) && good
  }
  to.mode(DRAWING_OVER)
  // The outfield's grass, from the infield's edge to the track.
  fan(to, 16.0, BALLPARK_FENCE_FAR - 2.6, -0.035)
  good = to.clip() && mown(to) && good
  to.unclip()
  // The infield's grass: a square on its corner inside the bases.
  to.begin()
  to.moveTo(HOME_X, HOME_Y - 2.6 * METRE)
  to.lineTo(HOME_X + 5.9 * METRE, HOME_Y - 8.5 * METRE)
  to.lineTo(HOME_X, HOME_Y - 14.4 * METRE)
  to.lineTo(HOME_X - 5.9 * METRE, HOME_Y - 8.5 * METRE)
  to.close()
  good = to.clip() && mown(to) && good
  to.unclip()
  good = disc(to, 0.0, -8.5, 1.5, 0xffb57d54) && good
  // Chalk.
  to.color(0xfff4f0e4)
  good = line(to, -0.9, -0.9, -20.6, -20.6, 0.14) && good
  good = line(to, 0.9, -0.9, 20.6, -20.6, 0.14) && good
  good = box(to, -1.0, 0.0, 1.1, 1.9) && good
  return box(to, 1.0, 0.0, 1.1, 1.9) && good
}

/** Paints one square of wire: filled, then the two holes of a diamond mesh erased to clear. */
const wire = (to: GfxDrawing): boolean => {
  to.clear(0xffb9c4cc)
  to.mode(DRAWING_ERASE)
  to.color(0xff000000)
  to.begin()
  to.moveTo(32.0, 5.0)
  to.lineTo(59.0, 32.0)
  to.lineTo(32.0, 59.0)
  to.lineTo(5.0, 32.0)
  to.close()
  // The other hole is in four quarters, one at each corner of the square.
  for (let i: i32 = 0; i < 4; i = i + 1) {
    const x: f64 = (i & 1) === 0 ? 0.0 : 64.0
    const y: f64 = i < 2 ? 0.0 : 64.0
    to.moveTo(x, y - 27.0)
    to.lineTo(x + 27.0, y)
    to.lineTo(x, y + 27.0)
    to.lineTo(x - 27.0, y)
    to.close()
  }
  return to.fill()
}

/** Writes `text` with its middle at `x`, `y`, as large as `size` and no wider than `room`. */
const fitted = (
  to: GfxDrawing,
  words: GfxLettering,
  text: string,
  x: f64,
  y: f64,
  size: f64,
  room: f64
): boolean => {
  const fits: f64 = words.sizeToFit(text, size, room)
  to.begin()
  return words.add(to, text, x, y + words.drop(fits), fits, LETTERING_MIDDLE) && to.fill()
}

/** Paints the sign: its words shrunk to fit it, then years of weather scratched off. */
const sign = (to: GfxDrawing, words: GfxLettering): boolean => {
  to.linear(0.0, 0.0, 0.0, 128.0)
  let good: boolean = to.stop(0.0, 0xffe9b44c) && to.stop(1.0, 0xffc7642c)
  good = to.fillRect(0.0, 0.0, 512.0, 128.0) && good
  to.color(0xff4a2016)
  to.begin()
  to.rect(8.0, 8.0, 496.0, 112.0)
  good = to.stroke(5.0, DRAWING_FLAT) && good
  good = fitted(to, words, "Every shape and letter here is code", 256.0, 66.0, 64.0, 460.0) && good
  to.mode(DRAWING_ERASE)
  for (let i: i32 = 0; i < 26; i = i + 1) {
    const x: f64 = toF64((i * 197) % 512)
    const y: f64 = toF64((i * 71) % 128)
    to.color(i % 3 === 0 ? 0xb0000000 : 0x60000000)
    to.begin()
    to.moveTo(x, y)
    to.quadTo(x + 9.0, y + 3.0, x + 12.0 + toF64(i % 5) * 7.0, y + toF64(i % 4))
    good = to.stroke(1.0 + toF64(i % 3) * 0.7, DRAWING_ROUND) && good
  }
  return good
}

/** Writes one digit of the count with its middle at `x`. */
const digit = (to: GfxDrawing, words: GfxLettering, value: i32, x: f64): boolean => {
  to.begin()
  return words.add(to, `${value}`, x, 158.0 + words.drop(150.0), 150.0, LETTERING_MIDDLE) && to.fill()
}

/** Paints the board with `runs` on it. */
const board = (to: GfxDrawing, words: GfxLettering, runs: i32): boolean => {
  to.mode(DRAWING_OVER)
  to.linear(0.0, 0.0, 0.0, 256.0)
  let good: boolean = to.stop(0.0, 0xff1d3b2f) && to.stop(1.0, 0xff0c1c17)
  good = to.fillRect(0.0, 0.0, 512.0, 256.0) && good
  to.color(0xffe8dfc4)
  to.begin()
  to.rect(10.0, 10.0, 492.0, 236.0)
  good = to.stroke(4.0, DRAWING_FLAT) && good
  good = fitted(to, words, "HOME RUNS", 256.0, 48.0, 56.0, 440.0) && good
  to.color(0xff050b09)
  to.begin()
  to.rect(150.0, 88.0, 100.0, 140.0)
  to.rect(262.0, 88.0, 100.0, 140.0)
  good = to.fill() && good
  to.color(0xffffc247)
  good = digit(to, words, (runs / 10) % 10, 200.0) && good
  good = digit(to, words, runs % 10, 312.0) && good
  return good
}

/** Makes the image of picture `slot`, as large as its drawing, and writes the drawing into it. */
const show = (slot: i32, drawing: GfxDrawing, width: i32, height: i32): boolean => {
  const desc = new GfxImageDesc(width, height)
  desc.mips = true
  const made: i32 = gfxImage(desc)
  if (made >= 0 && made < 65536 && slot >= 0 && slot < IMAGES.length) {
    IMAGES[slot] = made + 1
  }
  return made >= 0 && gfxImageWrite(made, 0, drawing.pixels)
}

/**
 * Paints the board again with another count. A home run is the only thing that
 * calls it, so a frame without one costs nothing for the board's words. The font
 * is read and the board drawn afresh, and both are freed on the way out. Keeping
 * them between repaints would cost every function of the program its own such
 * scope.
 *
 * @param runs the home runs to show, from 0 to `BALLPARK_MOST_RUNS`
 * @returns whether it was painted
 */
export const ballparkRepaint = (runs: i32): boolean => {
  const words = ballparkLettering()
  if (words === null) {
    return false
  }
  const score = new GfxDrawing(512, 256)
  return board(score, words, runs) && gfxImageWrite(ballparkImage(BALLPARK_BOARD), 0, score.pixels)
}

/**
 * Paints the four pictures, the board with no home runs on it.
 *
 * @returns whether all of them were painted
 */
export const ballparkPictures = (): boolean => {
  const words = ballparkLettering()
  if (words === null) {
    return false
  }
  const ground = new GfxDrawing(FIELD, FIELD)
  const mesh = new GfxDrawing(64, 64)
  const plaque = new GfxDrawing(512, 128)
  const score = new GfxDrawing(512, 256)
  let good: boolean = field(ground) && show(BALLPARK_FIELD, ground, FIELD, FIELD)
  good = wire(mesh) && show(BALLPARK_WIRE, mesh, 64, 64) && good
  good = sign(plaque, words) && show(BALLPARK_SIGN, plaque, 512, 128) && good
  return board(score, words, 0) && show(BALLPARK_BOARD, score, 512, 256) && good
}

/**
 * The image of one of the pictures.
 *
 * @param slot `BALLPARK_FIELD`, `BALLPARK_WIRE`, `BALLPARK_SIGN` or `BALLPARK_BOARD`
 * @returns the image's id, or -1 when it was not made or there is no such slot
 */
export const ballparkImage = (slot: i32): i32 => {
  const kept: i32 = slot >= 0 && slot < IMAGES.length ? IMAGES[slot] : 0
  return kept > 0 ? kept - 1 : -1
}
