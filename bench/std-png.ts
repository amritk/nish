// The PNG decoder (std/png.ts) under an instruction count. The pictures are
// bench/std-png.rgb.png (8-bit RGB), bench/std-png.indexed.png (a 4-bit palette
// with clear colours, interlaced) and bench/std-png.deep.png (16-bit RGBA), each
// with rows of all five filters; bench/run.mjs places them beside the binary. A
// round reads one picture's size and decodes it. It prints a sum over the pixels.
import { decodePng, readPngSize } from "nish/png"

/** The sum of every byte of a decoded picture, below 16777216, or -1 when the file is refused. */
const decode = (bytes: u8[], maxPixels: i32): i32 => {
  const size = readPngSize(bytes)
  if (size.isErr()) {
    console.log(size.error)
    return -1
  }
  const read = decodePng(bytes, maxPixels)
  if (read.isErr()) {
    console.log(read.error)
    return -1
  }
  const pixels = read.value.pixels
  let sum: i32 = size.value.width & 16777215
  const length: i32 = toI32(pixels.length)
  for (let i: i32 = 0; i < length; i++) {
    sum = (sum + toI32(pixels[i])) & 16777215
  }
  return sum
}

export const main = (): i32 => {
  const n: i32 = 150 // bench:n
  const rgb = readBytesSync("rgb.png")
  const indexed = readBytesSync("indexed.png")
  const deep = readBytesSync("deep.png")
  if (rgb.isErr() || indexed.isErr() || deep.isErr()) {
    console.log("std-png: a picture is not there")
    return 1
  }
  let sum: i32 = 0
  for (let k: i32 = 0; k < n; k++) {
    const which = k % 3
    let bytes = rgb.value
    if (which === 1) {
      bytes = indexed.value
    } else if (which === 2) {
      bytes = deep.value
    }
    const one = decode(bytes, 4096)
    if (one < 0 || one > 16777215) {
      return 1
    }
    sum = (sum + one) & 16777215
  }
  console.log(`${sum}`)
  return 0
}
