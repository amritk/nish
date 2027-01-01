// `nish/gfx/lettering` with Roboto: how wide a text is, where its letters land, and
// what each call refuses. The places come from the font's own numbers.
import { base64StdPadDecode } from "nish/crypto/base64url"
import { Font, parseFont } from "nish/font/ttf"
import { DRAWING_ERASE, DRAWING_FLAT, DRAWING_MAX_SIDE, GfxDrawing } from "nish/gfx/drawing"
import {
  GfxLettering,
  LETTERING_LEFT,
  LETTERING_MAX_SIZE,
  LETTERING_MIDDLE,
  LETTERING_RIGHT
} from "nish/gfx/lettering"
import { Face, TextLines } from "nish/ui/text"
import { ROBOTO_SUBSET } from "../../fonts/roboto-subset-base64"
import { ODD_FONT } from "./odd-font"

const WHITE: u32 = 0xffffffff
const NONE: f64 = -1
const WORDS: string = "AVATAR To"

const failures = new Float64Array(1)

const verdict = (name: string, ok: boolean): void => {
  if (!ok) {
    failures[0] = failures[0] + 1
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
}

const near = (a: f64, b: f64, by: f64): boolean => Math.abs(a - b) <= by

const alpha = (picture: GfxDrawing, x: i32, y: i32): i32 => {
  const { pixels, width } = picture
  if (width < 0 || width > DRAWING_MAX_SIDE) {
    return 0
  }
  if (x < 0 || x >= DRAWING_MAX_SIDE || y < 0 || y >= DRAWING_MAX_SIDE) {
    return 0
  }
  const i = (y * width + x) * 4 + 3
  return i >= 0 && i < pixels.length ? toI32(pixels[i]) : 0
}

// The first or the last column with paint in it, or NONE.
const edge = (picture: GfxDrawing, isLast: boolean): f64 => {
  let found = NONE
  for (let x: i32 = 0; x < picture.width && x < DRAWING_MAX_SIDE; x++) {
    for (let y: i32 = 0; y < picture.height && y < DRAWING_MAX_SIDE; y++) {
      if (alpha(picture, x, y) > 0) {
        if (!isLast) {
          return toF64(x)
        }
        found = toF64(x)
      }
    }
  }
  return found
}

const ink = (picture: GfxDrawing): f64 => {
  let all: f64 = 0
  for (let y: i32 = 0; y < picture.height && y < DRAWING_MAX_SIDE; y++) {
    for (let x: i32 = 0; x < picture.width && x < DRAWING_MAX_SIDE; x++) {
      all += toF64(alpha(picture, x, y))
    }
  }
  return all / 255
}

const board = (): GfxDrawing => {
  const picture = new GfxDrawing(200, 60)
  picture.color(WHITE)
  return picture
}

const widths = (face: Face, words: GfxLettering): void => {
  const lines = new TextLines()
  lines.read(face, WORDS)
  lines.fit(40, 10000, 1)
  verdict("width: as TextLines", words.width(WORDS, 40) === lines.width && lines.width > 0)
  const apart = words.width("A", 40) + words.width("V", 40)
  verdict("width: kerning brings A and V together", words.width("AV", 40) < apart - 0.5)
  verdict("width: a line feed is a space", words.width("A\nV", 40) === words.width("A V", 40))
  verdict("width: nothing in an empty text", words.width("", 40) === 0)
  verdict("width: no size of 0", words.width("A", 0) === 0)
  verdict("width: the most", near(words.width("A", LETTERING_MAX_SIZE), words.width("A", 1) * LETTERING_MAX_SIZE, 0.001))
  verdict("width: no size over the most", words.width("A", LETTERING_MAX_SIZE + 1) === 0)
  const middle = (toF64(face.font.ascent) + toF64(face.font.descent)) / 2
  verdict("drop", near(words.drop(40), (middle * 40) / toF64(face.font.unitsPerEm), 0.000001))
  verdict("drop: no size of 0", words.drop(0) === 0)
  verdict("drop: no size below 0", words.drop(-40) === 0)
  verdict("drop: no size that is no number", words.drop(0 / 0) === 0)
  verdict("drop: no size over the most", words.drop(LETTERING_MAX_SIZE + 1) === 0)
}

const sizes = (words: GfxLettering): void => {
  const wide = words.width(WORDS, 64)
  verdict("sizeToFit: room to spare", words.sizeToFit(WORDS, 64, wide + 1) === 64)
  verdict("sizeToFit: just room", words.sizeToFit(WORDS, 64, wide) === 64)
  let isInside = true
  let isLargest = true
  let exact: i32 = 0
  for (let room: i32 = 1; room < 200; room++) {
    const size = words.sizeToFit(WORDS, 64, toF64(room) * 1.37)
    const got = words.width(WORDS, size)
    isInside = isInside && got <= toF64(room) * 1.37
    exact += size < 64 && size === (64 * (toF64(room) * 1.37)) / wide ? 1 : 0
    isLargest = isLargest && (size === 64 || near(got, toF64(room) * 1.37, 0.000000001))
  }
  verdict("sizeToFit: never wider than the room", isInside)
  verdict("sizeToFit: fills the room", isLargest)
  verdict("sizeToFit: takes nothing off a size that fits", exact > 0)
  verdict("sizeToFit: no room", words.sizeToFit(WORDS, 64, 0) === 0)
  verdict("sizeToFit: room below 0", words.sizeToFit(WORDS, 64, -200) === 0)
  verdict("sizeToFit: room that is no number", words.sizeToFit(WORDS, 64, 0 / 0) === 0)
  verdict("sizeToFit: no size", words.sizeToFit(WORDS, -1, 100) === 0)
  verdict("sizeToFit: the most", words.sizeToFit("A", 5000, 100000) === LETTERING_MAX_SIZE)
}

const sides = (words: GfxLettering): void => {
  const text = "HIH"
  const wide = words.width(text, 40)
  const left = board()
  words.add(left, text, 20, 45, 40, LETTERING_LEFT)
  left.fill()
  const start = edge(left, false)
  // The bearing of an H is a few pixels at this size.
  verdict("left: starts at x", start >= 20 && start < 26)
  const middle = board()
  words.add(middle, text, 20 + wide / 2, 45, 40, LETTERING_MIDDLE)
  middle.fill()
  verdict("middle: half the width before x", edge(middle, false) === start && near(ink(middle), ink(left), 0.1))
  const right = board()
  words.add(right, text, 20 + wide, 45, 40, LETTERING_RIGHT)
  right.fill()
  verdict("right: the width before x", edge(right, true) === edge(left, true) && near(ink(right), ink(left), 0.1))
  // An H is 1456 of 2048 units high and stands on the line.
  const column = toI32(start + 2)
  verdict("the letters stand on y", alpha(left, column, 44) === 255 && alpha(left, column, 45) === 0)
  verdict("and are as high as the font says", alpha(left, column, 17) === 255 && alpha(left, column, 15) === 0)
  const pair = board()
  words.add(pair, "AV", 20, 45, 40, LETTERING_LEFT)
  pair.fill()
  const apart = board()
  words.add(apart, "A", 20, 45, 40, LETTERING_LEFT)
  words.add(apart, "V", 20 + words.width("AV", 40) - words.width("V", 40), 45, 40, LETTERING_LEFT)
  apart.fill()
  verdict("a pair is written as close as it is measured", isSame(pair, apart))
}

// Whether two pictures of one size are the same, but for rounding.
const isSame = (a: GfxDrawing, b: GfxDrawing): boolean => {
  for (let i: i32 = 0; i < a.pixels.length && i < b.pixels.length; i++) {
    if (Math.abs(toF64(a.pixels[i]) - toF64(b.pixels[i])) > 1) {
      return false
    }
  }
  return ink(a) > 0
}

const shapes = (words: GfxLettering): void => {
  const round = board()
  words.add(round, "O", 100, 50, 56, LETTERING_MIDDLE)
  round.fill()
  // The O of the font covers 670,698 square units, of 2048 to the size.
  const area: f64 = (670698 * 56 * 56) / (2048 * 2048)
  verdict("a hole stays open and the curves are round", alpha(round, 100, 30) === 0 && near(ink(round), area, 1))
  const dot = board()
  dot.rect(0, 0, 4, 4)
  words.add(dot, "O", 100, 50, 56, LETTERING_MIDDLE)
  dot.fill()
  verdict("the path before stays", near(ink(dot), ink(round) + 16, 0.01))

  const eraser = board()
  eraser.clear(WHITE)
  eraser.mode(DRAWING_ERASE)
  words.add(eraser, "O", 100, 50, 56, LETTERING_MIDDLE)
  eraser.fill()
  verdict("as an eraser", near(ink(eraser), 12000 - ink(round), 1))

  const clipped = board()
  words.add(clipped, "O", 100, 50, 56, LETTERING_MIDDLE)
  clipped.clip()
  clipped.fillRect(0, 0, 200, 60)
  verdict("as a clip", near(ink(clipped), ink(round), 1))

  // The I of the font is a box of 192 by 1456 units: a line 2 wide on its four sides.
  const outlined = board()
  words.add(outlined, "I", 100, 50, 40, LETTERING_LEFT)
  outlined.stroke(2, DRAWING_FLAT)
  verdict("stroke draws all the way round", near(ink(outlined), (4 * (192 + 1456) * 40) / 2048, 1))

  const spaces = board()
  verdict("spaces add nothing", words.add(spaces, "  ", 100, 50, 56, LETTERING_LEFT) && spaces.fill() && ink(spaces) === 0)
}

const refusals = (words: GfxLettering): void => {
  const picture = board()
  verdict("no size of 0", !words.add(picture, "O", 100, 50, 0, LETTERING_LEFT))
  verdict("no size below 0", !words.add(picture, "O", 100, 50, -4, LETTERING_LEFT))
  picture.begin()
  verdict("the most is a size", words.add(picture, "O", 100, 50, LETTERING_MAX_SIZE, LETTERING_LEFT))
  picture.begin()
  verdict("no size over the most", !words.add(picture, "O", 100, 50, LETTERING_MAX_SIZE + 1, LETTERING_LEFT))
  verdict("no size that is no number", !words.add(picture, "O", 100, 50, 0 / 0, LETTERING_LEFT))
  verdict("no side below", !words.add(picture, "O", 100, 50, 40, -1))
  verdict("no side above", !words.add(picture, "O", 100, 50, 40, 3))
  verdict("no letter that is too far away", !words.add(picture, "O", 100, 2000000000, 40, LETTERING_LEFT))
  verdict("a text with no letters is nowhere and far away", words.add(picture, "", 0 / 0, 2000000000, 40, LETTERING_LEFT))
  verdict("a refusal adds nothing", picture.fill() && ink(picture) === 0)
}

// Adds words off the picture until they are refused, and answers how many it added, or
// NONE when none was refused.
const fillUp = (words: GfxLettering, picture: GfxDrawing): f64 => {
  for (let added: i32 = 0; added < 1000; added++) {
    if (!words.add(picture, WORDS, 0, -4000, 200, LETTERING_LEFT)) {
      return toF64(added)
    }
  }
  return NONE
}

const openTriangle = (picture: GfxDrawing): void => {
  picture.moveTo(140, 10)
  picture.lineTo(180, 10)
}

const closeTriangle = (picture: GfxDrawing): void => {
  picture.lineTo(180, 50)
  picture.close()
}

// What a text that is refused part of the way leaves of the path before it.
const fullPath = (words: GfxLettering): void => {
  const alone = board()
  words.add(alone, "O", 60, 50, 56, LETTERING_MIDDLE)
  openTriangle(alone)
  closeTriangle(alone)
  alone.fill()

  const full = board()
  words.add(full, "O", 60, 50, 56, LETTERING_MIDDLE)
  verdict("a path that is full refuses a text", fillUp(words, full) > 0)
  openTriangle(full)
  verdict("and the next one", !words.add(full, WORDS, 0, 50, 56, LETTERING_LEFT))
  // The part that was open goes on from its own last point, and closes at its own first.
  closeTriangle(full)
  verdict("the path before a full one still fills", full.fill() && near(ink(full), ink(alone), 0.1))

  const nowhere = board()
  words.add(nowhere, "O", 60, 50, 56, LETTERING_MIDDLE)
  openTriangle(nowhere)
  verdict("no place that is no number", !words.add(nowhere, "O", 0 / 0, 50, 56, LETTERING_LEFT))
  closeTriangle(nowhere)
  verdict("the path before no place still fills", nowhere.fill() && near(ink(nowhere), ink(alone), 0.1))

  // A line after a closed part starts again at the first point of that part.
  const closed = board()
  openTriangle(closed)
  closeTriangle(closed)
  words.add(closed, "O", 0 / 0, 50, 56, LETTERING_LEFT)
  closed.lineTo(140, 50)
  closed.lineTo(150, 30)
  verdict("a closed part before no place stays closed", closed.fill() && near(ink(closed), 1000, 2))

  const refused = board()
  refused.moveTo(0 / 0, 0)
  verdict("no text on a refused path", !words.add(refused, "O", 60, 50, 56, LETTERING_MIDDLE))
  verdict("and the path stays refused", !refused.fill() && ink(refused) === 0)
}

const sameTextAgain = (words: GfxLettering): void => {
  const picture = board()
  for (let i: i32 = 0; i < 2; i++) {
    picture.begin()
    words.add(picture, WORDS, 0, 50, 56, LETTERING_LEFT)
  }
  const before = Arena.mark()
  picture.begin()
  words.add(picture, WORDS, 0, 50, 56, LETTERING_LEFT)
  verdict("the same text again takes no more memory", Arena.mark() === before)
}

// A program keeps its lettering between calls in an array outside of its functions.
const kept = new Array<GfxLettering | null>(1)

const inkOfKept = (text: string): f64 => {
  const words = kept[0]
  const sign = board()
  if (words === null || !words.add(sign, text, 100, 50, 56, LETTERING_MIDDLE) || !sign.fill()) {
    return NONE
  }
  return ink(sign)
}

const checkKept = (face: Face): void => {
  const fresh = board()
  new GfxLettering(face).add(fresh, "TAV", 100, 50, 56, LETTERING_MIDDLE)
  fresh.fill()
  const first = inkOfKept("VAT")
  verdict("kept: the first call writes", first > 0)
  verdict("kept: a later call writes the same letters in another order", inkOfKept("TAV") === ink(fresh))
  verdict("kept: and the first text again", inkOfKept("VAT") === first)
}

// Changes the flags of the large glyph of the odd font, so that its places run past the
// end of the file. The font finds that out after it has read all of the points.
const cutShort = (bytes: u8[]): void => {
  for (let i: i32 = 1; i < toI32(bytes.length); i++) {
    if (bytes[i - 1] === 0x39 && bytes[i] === 0xff) {
      bytes[i - 1] = 0x09
    }
  }
}

const fontOf = (text: string, isCut: boolean): Font | null => {
  const bytes = base64StdPadDecode(text)
  if (bytes === null) {
    return null
  }
  if (isCut) {
    cutShort(bytes)
  }
  const font = parseFont(bytes)
  return font.isOk() ? font.value : null
}

const written = (words: GfxLettering, text: string): GfxDrawing => {
  const picture = board()
  words.add(picture, text, 20, 50, 40, LETTERING_LEFT)
  picture.fill()
  return picture
}

// The most memory that the odd font can take, in bytes. Each of its 40 large glyphs
// needs 278,528 for its points.
const ODD_MEMORY: f64 = 8000000

// Five large glyphs: 81,920 points, where a path takes 65,536. All of their points are
// at one place, so no ink shows whether they were written. This does.
const LARGE: string = "\u0100\u0101\u0102\u0103\u0104"

// Adds each of the 40 large glyphs, and answers whether all of them were taken.
const addLarge = (words: GfxLettering): boolean => {
  const picture = board()
  let isTaken = true
  for (let i: i32 = 0; i < 40; i++) {
    // U+0100 and the 39 characters after it, in UTF-8.
    const letter: u8[] = [0xc4, toU8(0x80 + i)]
    picture.begin()
    isTaken =
      isTaken &&
      letter.length === 2 &&
      words.add(picture, String.fromBytes(letter, 0, 2), 0, 50, 40, LETTERING_LEFT)
  }
  return isTaken
}

const largeGlyphs = (words: GfxLettering, added: string, room: string): void => {
  const before = toF64(Arena.mark())
  verdict(added, addLarge(words))
  verdict(room, toF64(Arena.mark()) - before < ODD_MEMORY)
}

// Glyphs that the font reads all the points of and then refuses are left out of the
// text, and the room they took counts.
const cutFont = (font: Font): void => {
  const words = new GfxLettering(new Face(font))
  verdict("large glyphs that are cut short add no points", words.add(board(), LARGE, 0, 50, 40, LETTERING_LEFT))
  largeGlyphs(words, "large glyphs that are cut short are no refusal", "and not all of their room is kept")
}

const oddFont = (font: Font): void => {
  const face = new Face(font)
  const words = new GfxLettering(face)
  const ring = written(words, "d")
  // The ring is 1,000,000 units less 1/24 of that at each corner, at 0.04 pixels to one.
  verdict("a part that ends at a control point", near(ink(ring), 1333.3, 2))
  verdict("a part that starts at a control point", isSame(written(words, "b"), written(words, "a")))
  verdict("a part of control points only", isSame(written(words, "c"), ring))

  verdict("five large glyphs do not fit a path", !words.add(board(), LARGE, 0, 50, 40, LETTERING_LEFT))
  const full = new GfxLettering(face)
  largeGlyphs(full, "large glyphs are written", "and not all of them are kept")
  // These are not kept, so each takes the place of the one before it.
  const isRing = isSame(written(full, "d"), ring)
  const isOther = isSame(written(full, "a"), written(words, "a"))
  verdict("letters after them are written", isRing && isOther && isSame(written(full, "d"), ring))
}

const run = (font: Font): void => {
  const face = new Face(font)
  const words = new GfxLettering(face)
  widths(face, words)
  sizes(words)
  sides(words)
  shapes(words)
  refusals(words)
  fullPath(words)
  sameTextAgain(words)
  kept[0] = words
  checkKept(face)
}

/** Runs every check, and answers the exit code. */
export const checkLettering = (): i32 => {
  const font = fontOf(ROBOTO_SUBSET, false)
  const odd = fontOf(ODD_FONT, false)
  const cut = fontOf(ODD_FONT, true)
  if (font === null || odd === null || cut === null) {
    return 2
  }
  run(font)
  oddFont(odd)
  cutFont(cut)
  return failures[0] === 0 ? 0 : 1
}
