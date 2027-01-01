// A scoreboard that a page repaints each time a number on it changes (WP117 S4): a
// drawing of 768 by 352 pixels with four lines of text, which
// tests/gfx/checks/lettering.js takes through 300 changes, twice, in a wasm32 build.
//
// The texts are made before the first repaint, because a string stays in the arena:
// a repaint that made its own would grow it, whatever the lettering did. The numbers
// keep their count of digits, as a board with room for two of each does.
import { GfxDrawing } from "nish/gfx/drawing"
import { GfxLettering, LETTERING_LEFT, LETTERING_MIDDLE, LETTERING_RIGHT } from "nish/gfx/lettering"
import { wrappingAdd, wrappingMul } from "nish:unsafe"
import { makeLettering } from "./lettering-font"

const WIDTH: i32 = 768
const HEIGHT: i32 = 352
// The changes that there are texts for, which `repaint` counts from 0.
const ROUNDS: i32 = 300

// [0] the board, and [0] the lettering, kept from one repaint to the next.
const BOARD = new Array<GfxDrawing | null>(1)
const WORDS = new Array<GfxLettering | null>(1)

/** What the board says after each change. */
class Texts {
  readonly scores: string[] = []
  readonly times: string[] = []

  constructor() {
    for (let round: i32 = 0; round < ROUNDS; round++) {
      this.scores.push(`${10 + (round % 90)} : ${10 + ((round * 7) % 90)}`)
      this.times.push(`TIME ${999 - round}`)
    }
  }
}

// [0] the texts, all made before the first repaint.
const TEXTS = new Array<Texts | null>(1)

/** Makes the board, its font and its texts, and answers whether it could. */
export const makeBoard = (): boolean => {
  BOARD[0] = new GfxDrawing(WIDTH, HEIGHT)
  WORDS[0] = makeLettering()
  TEXTS[0] = new Texts()
  return WORDS[0] !== null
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
  const texts = TEXTS[0]
  if (board === null || words === null || texts === null) {
    return false
  }
  const { scores, times } = texts
  if (round < 0 || round >= scores.length || round >= times.length) {
    return false
  }
  const score = scores[round]
  const time = times[round]
  board.clear(0xff10202c)
  board.color(0xffffffff)
  const isHome = line(board, words, "HOME TEAM", 40.0, 60.0, 64.0, 320.0, LETTERING_LEFT)
  const isAway = line(board, words, "VISITORS", 728.0, 60.0, 64.0, 320.0, LETTERING_RIGHT)
  board.color(0xffffc83c)
  const isScore = line(board, words, score, 384.0, 180.0, 140.0, 680.0, LETTERING_MIDDLE)
  const isTime = line(board, words, time, 384.0, 300.0, 56.0, 680.0, LETTERING_MIDDLE)
  return isHome && isAway && isScore && isTime
}

/** How many bytes the program holds, by the mark of its arena. */
export const held = (): f64 => toF64(Arena.mark())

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
