// What nish/gfx/drawing costs a game that paints its own textures as it starts:
// `n` short blades of grass on a picture of 1,024 by 1,024 pixels, each a
// stroke with round ends at a place and a slant that come from a counter, then
// 90 soft patches of light and shade over them, each a radial gradient in a
// disc. It prints a sum (mod 2^32) over the picture's bytes.
import { DRAWING_ROUND, GfxDrawing } from "nish/gfx/drawing"
import { wrappingAdd, wrappingMul } from "nish:unsafe"

const SIDE: i32 = 1024
const PATCHES: i32 = 90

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
  let check: i32 = 0
  for (const byte of grass.pixels) {
    check = wrappingAdd(wrappingMul(check, 31), toI32(byte))
  }
  console.log(`${check}`)
  return 0
}
