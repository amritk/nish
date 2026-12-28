// The caller's budget is counted in pixels, and nothing is made before it is checked:
// a header may ask for 16384 by 16384 pixels of 8 bytes, which is more than an `i32`
// counts, whatever the file holds.
import { decodePng, PNG_MAX_SIDE, readPngSize } from "nish/png"

const DIR: string = "build/test/png/"

const tell = (title: string, name: string, budget: i32): void => {
  const read = readBytesSync(`${DIR}${name}.png`)
  if (read.isErr()) {
    console.log(`${title}: no such file`)
    return
  }
  const decoded = decodePng(read.value, budget)
  if (decoded.isErr()) {
    console.log(`${title}: ${decoded.error}`)
  } else {
    console.log(`${title}: ${decoded.value.width} by ${decoded.value.height}`)
  }
}

export const main = (): i32 => {
  console.log(`sides of ${PNG_MAX_SIDE}`)
  // 37 by 29 is 1073 pixels.
  tell("budget 1073", "format-c2-d8-i0", 1073)
  tell("budget 1072", "format-c2-d8-i0", 1072)
  tell("budget 0", "format-c2-d8-i0", 0)
  tell("budget -1", "format-c2-d8-i0", -1)
  tell("budget 2147483647", "format-c2-d8-i0", 2147483647)
  // The budget comes before the chunks: this file has no image data at all.
  tell("over budget with no data", "bad-idat-none", 1)
  const huge = "bad-data-over-31-bits"
  tell("the largest, over budget", huge, 268435455)
  tell("the largest, in budget", huge, 268435456)
  const size = readBytesSync(`${DIR}${huge}.png`)
  if (size.isOk()) {
    // The size is read from the 33 bytes of the signature and IHDR.
    const start: u8[] = []
    for (const byte of size.value) {
      if (start.length < 33) {
        start.push(byte)
      }
    }
    const read = readPngSize(start)
    console.log(read.isOk() ? `the largest is ${read.value.width} by ${read.value.height}` : read.error)
  }
  return 0
}
