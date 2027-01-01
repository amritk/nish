// What nish/gfx/drawing costs a game that paints its own textures as it starts:
// `n` short blades of grass on a picture of 1,024 by 1,024 pixels, each a
// stroke with round ends at a place and a slant that come from a counter, then
// 90 soft patches of light and shade over them, each a radial gradient in a
// disc. After those it repaints a scoreboard of 768 by 352 pixels with four lines
// of text in Roboto (bench/run.mjs places the file), 20 times, with a score and a
// clock that change. It prints a sum (mod 2^32) over the bytes of both pictures.
import { Font, parseFont } from "nish/font/ttf"
import { DRAWING_ROUND, GfxDrawing } from "nish/gfx/drawing"
import { GfxLettering, LETTERING_LEFT, LETTERING_MIDDLE, LETTERING_RIGHT } from "nish/gfx/lettering"
import { Face } from "nish/ui/text"
import { readBytesSync } from "nish:fs"
import { wrappingAdd, wrappingMul } from "nish:unsafe"

const FILE: string = "font.ttf"
const SIDE: i32 = 1024
const PATCHES: i32 = 90
const BOARD_WIDTH: i32 = 768
const BOARD_HEIGHT: i32 = 352
const REPAINTS: i32 = 20

/** The next number of a counter that looks random, from the last. */
const next = (seed: i32): i32 => wrappingAdd(wrappingMul(seed, 1103515245), 12345)

/** A number from 0 up to, not including, 1 out of `seed`. */
const part = (seed: i32): f64 => toF64((seed >> 8) & 65535) / 65536.0

/** One of three greens: the darkest for the least light. */
const green = (light: f64): u32 => {
  if (light < 0.3) {
    return 0xff3f6b2a
  }
  return light < 0.7 ? 0xff5a8f38 : 0xff83b54c
}

/** Paints one blade that starts at a place `seed` picks, and answers the seed after. */
const blade = (grass: GfxDrawing, seed: i32): i32 => {
  const across = next(seed)
  const down = next(across)
  const lean = next(down)
  const x = part(across) * toF64(SIDE)
  const y = part(down) * toF64(SIDE)
  const light = part(lean)
  grass.color(green(light))
  grass.begin()
  grass.moveTo(x, y)
  grass.lineTo(x + light * 8.0 - 4.0, y - 6.0 - light * 8.0)
  grass.stroke(1.5, DRAWING_ROUND)
  return lean
}

/** Paints one soft patch at a place `seed` picks, and answers the seed after. */
const patch = (grass: GfxDrawing, seed: i32): i32 => {
  const across = next(seed)
  const down = next(across)
  const size = next(down)
  const x = part(across) * toF64(SIDE)
  const y = part(down) * toF64(SIDE)
  const radius = 40.0 + part(size) * 80.0
  const argb: u32 = part(size) < 0.5 ? 0x30203010 : 0x30f0ffb0
  if (grass.radial(x, y, 0.0, x, y, radius)) {
    grass.stop(0.0, argb)
    grass.stop(1.0, argb & 0x00ffffff)
    grass.begin()
    grass.arc(x, y, radius, radius, 0.0, 6.2832)
    grass.fill()
  }
  return size
}

/** Fills one line of the board, no wider than `room`. */
const line = (
  board: GfxDrawing,
  words: GfxLettering,
  text: string,
  x: f64,
  y: f64,
  size: f64,
  room: f64,
  side: i32
): void => {
  const fitted = words.sizeToFit(text, size, room)
  board.begin()
  words.add(board, text, x, y + words.drop(fitted), fitted, side)
  board.fill()
}

/** Paints the whole board as it stands after `round` changes. */
const repaint = (board: GfxDrawing, words: GfxLettering, round: i32): void => {
  const middle = toF64(BOARD_WIDTH) / 2.0
  board.clear(0xff10202c)
  board.color(0xffffffff)
  line(board, words, "HOME TEAM", 40.0, 60.0, 64.0, 320.0, LETTERING_LEFT)
  line(board, words, "VISITORS", 728.0, 60.0, 64.0, 320.0, LETTERING_RIGHT)
  board.color(0xffffc83c)
  line(board, words, `${round} : ${round * 7}`, middle, 180.0, 140.0, 680.0, LETTERING_MIDDLE)
  line(board, words, `TIME ${600 - round}`, middle, 300.0, 56.0, 680.0, LETTERING_MIDDLE)
}

/** Adds a picture's bytes to the sum `from`. */
const sum = (picture: GfxDrawing, from: i32): i32 => {
  let check = from
  for (const byte of picture.pixels) {
    check = wrappingAdd(wrappingMul(check, 31), toI32(byte))
  }
  return check
}

/** The sum `from` with the board's bytes added after its last repaint. */
const scoreboard = (font: Font, from: i32): i32 => {
  const words = new GfxLettering(new Face(font))
  const board = new GfxDrawing(BOARD_WIDTH, BOARD_HEIGHT)
  for (let round: i32 = 0; round < REPAINTS; round++) {
    repaint(board, words, round)
  }
  return sum(board, from)
}

export const main = (): i32 => {
  const n: i32 = 15000 // bench:n
  const grass = new GfxDrawing(SIDE, SIDE)
  grass.clear(0xff4a7a30)
  let seed: i32 = 1
  for (let i: i32 = 0; i < n; i++) {
    seed = blade(grass, seed)
  }
  for (let i: i32 = 0; i < PATCHES; i++) {
    seed = patch(grass, seed)
  }
  const bytes = readBytesSync(FILE)
  if (!bytes.ok) {
    console.log("std-gfx-drawing: font.ttf is not there")
    return 1
  }
  const font = parseFont(bytes.value)
  if (!font.ok) {
    console.log(font.error)
    return 1
  }
  console.log(`${scoreboard(font.value, sum(grass, 0))}`)
  return 0
}
