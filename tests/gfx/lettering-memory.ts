// A scoreboard that a page repaints each time a number on it changes (WP117 S4): a
// drawing of 768 by 352 pixels with four lines of text, which
// tests/gfx/checks/lettering.js repaints 300 times in a wasm32 build. It compares
// the page's memory after the second repaint and after the last.
import { base64StdPadDecode } from "nish/crypto/base64url"
import { parseFont } from "nish/font/ttf"
import { GfxDrawing } from "nish/gfx/drawing"
import { GfxLettering, LETTERING_LEFT, LETTERING_MIDDLE, LETTERING_RIGHT } from "nish/gfx/lettering"
import { Face } from "nish/ui/text"
import { wrappingAdd, wrappingMul } from "nish:unsafe"
import { ROBOTO_SUBSET } from "../fonts/roboto-subset-base64"

const WIDTH: i32 = 768
const HEIGHT: i32 = 352
// The most changes that `repaint` takes.
const ROUNDS: i32 = 300

// [0] the board, and [0] the lettering, kept from one repaint to the next.
const BOARD = new Array<GfxDrawing | null>(1)
const WORDS = new Array<GfxLettering | null>(1)

/** Makes the board and takes the font from its string, and answers whether it could. */
export const makeBoard = (): boolean => {
  const bytes = base64StdPadDecode(ROBOTO_SUBSET)
  if (bytes === null) {
    return false
  }
  const font = parseFont(bytes)
  if (font.isErr()) {
    return false
  }
  BOARD[0] = new GfxDrawing(WIDTH, HEIGHT)
  WORDS[0] = new GfxLettering(new Face(font.value))
  return true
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
): boolean => {
  const fitted = words.sizeToFit(text, size, room)
  board.begin()
  return words.add(board, text, x, y + words.drop(fitted), fitted, side) && board.fill()
}

/** Paints the whole board as it stands after `round` changes, and answers whether it could. */
export const repaint = (round: i32): boolean => {
  const board = BOARD[0]
  const words = WORDS[0]
  if (board === null || words === null || round < 1 || round > ROUNDS) {
    return false
  }
  board.clear(0xff10202c)
  board.color(0xffffffff)
  const isHome = line(board, words, "HOME TEAM", 40.0, 60.0, 64.0, 320.0, LETTERING_LEFT)
  const isAway = line(board, words, "VISITORS", 728.0, 60.0, 64.0, 320.0, LETTERING_RIGHT)
  board.color(0xffffc83c)
  const isScore = line(board, words, `${round} : ${round * 7}`, 384.0, 180.0, 140.0, 680.0, LETTERING_MIDDLE)
  const isTime = line(board, words, `TIME ${ROUNDS - round}`, 384.0, 300.0, 56.0, 680.0, LETTERING_MIDDLE)
  return isHome && isAway && isScore && isTime
}

/** A sum (mod 2^32) over the bytes of the board, which a repaint with other numbers changes. */
export const sum = (): i32 => {
  const board = BOARD[0]
  let check: i32 = 0
  if (board !== null) {
    for (const byte of board.pixels) {
      check = wrappingAdd(wrappingMul(check, 31), toI32(byte))
    }
  }
  return check
}
