// Paints examples/gfx/demos/web/courtyard-sign.png, the picture on the
// courtyard's sign: a low sun between two columns, in a frame.
//
//   node tests/gfx-demos/sign.mjs
//
// Everything on it is a shape worked out here, so there is no drawing or font
// to credit. Its rim is one colour all round, because the sampler that reads it
// repeats, and it is opaque.
import { writeFileSync } from "node:fs"
import { fileURLToPath, pathToFileURL } from "node:url"
import { pngOf } from "../gfx/picture-make.mjs"

export const SIGN_WIDTH = 256
export const SIGN_HEIGHT = 128

const BOARD = [22, 74, 84]
const CREAM = [240, 222, 178]
const SUN = [238, 128, 44]
const GOLD = [214, 160, 62]

/** Whether (x, y) is in the box from (left, top) to (right, bottom). */
const within = (x, y, left, top, right, bottom) => x >= left && x < right && y >= top && y < bottom

/** The colour of the sign at (x, y), in pixels from its top left. */
const colourAt = (x, y) => {
  if (!within(x, y, 6, 6, 250, 122)) {
    return BOARD
  }
  if (!within(x, y, 12, 12, 244, 116)) {
    return CREAM
  }
  const across = Math.abs(x - 128)
  // The ground, three steps high and narrower at each.
  if (y >= 98) {
    return across < 98 - Math.floor((104 - y) / 4) * 8 && y < 108 ? CREAM : BOARD
  }
  // A column to each side and their beam, over the sun between them.
  const column = Math.abs(across - 72)
  if (y >= 34 && column < (y < 42 || y >= 92 ? 13 : 8)) {
    return CREAM
  }
  if (within(x, y, 36, 24, 220, 34)) {
    return CREAM
  }
  const far = Math.hypot(x - 128, y - 98)
  if (far < 34) {
    return SUN
  }
  // Nine rays, the outer two half sunk in the ground.
  const turn = Math.atan2(98 - y, x - 128) / (Math.PI / 8)
  if (far > 41 && far < 56 && Math.abs(turn - Math.round(turn)) * far < 7) {
    return GOLD
  }
  return BOARD
}

/** The sign's bytes, red, green, blue and alpha: each pixel the mean of 16 points in it. */
export const signPixels = () => {
  const pixels = new Uint8Array(SIGN_WIDTH * SIGN_HEIGHT * 4)
  for (let i = 0; i < SIGN_WIDTH * SIGN_HEIGHT; i++) {
    const sum = [0, 0, 0]
    for (let part = 0; part < 16; part++) {
      const x = (i % SIGN_WIDTH) + ((part % 4) + 0.5) / 4
      const y = Math.floor(i / SIGN_WIDTH) + (Math.floor(part / 4) + 0.5) / 4
      colourAt(x, y).forEach((value, channel) => {
        sum[channel] += value
      })
    }
    pixels.set([...sum.map((value) => Math.round(value / 16)), 255], i * 4)
  }
  return pixels
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = new URL("../../examples/gfx/demos/web/courtyard-sign.png", import.meta.url)
  writeFileSync(fileURLToPath(file), pngOf(SIGN_WIDTH, SIGN_HEIGHT, signPixels()))
}
