// Every picture `tests/suite/png-images.js` writes is decoded and compared byte for
// byte with the pixels that file worked out from the same samples: each colour type,
// bit depth and filter, interlaced and not, and every size up to 9 by 9.
import { decodePng, readPngSize } from "nish/png"
import { splitLines } from "nish/text"

const DIR: string = "build/test/png/"

// Where the pixels differ, as text, or "" when they do not.
const difference = (got: u8[], want: u8[]): string => {
  if (got.length !== want.length) {
    return `${toI32(got.length)} bytes, not ${toI32(want.length)}`
  }
  for (let i: i32 = 0; i < toI32(got.length) && i < toI32(want.length); i++) {
    if (got[i] !== want[i]) {
      return `byte ${i} is ${toI32(got[i])}, not ${toI32(want[i])}`
    }
  }
  return ""
}

const check = (name: string): string => {
  const png = readBytesSync(`${DIR}${name}.png`)
  const want = readBytesSync(`${DIR}${name}.rgba`)
  if (png.isErr() || want.isErr()) {
    return "no such file"
  }
  const size = readPngSize(png.value)
  if (size.isErr()) {
    return size.error
  }
  // The budget is exactly the pixels of the picture, as a caller that reads the
  // size first gives it.
  const decoded = decodePng(png.value, size.value.width * size.value.height)
  if (decoded.isErr()) {
    return decoded.error
  }
  const { width, height, pixels } = decoded.value
  if (width !== size.value.width || height !== size.value.height) {
    return "readPngSize and decodePng differ"
  }
  return difference(pixels, want.value)
}

export const main = (): i32 => {
  for (const group of ["format", "filter", "clear", "size", "chunks", "wide"]) {
    const index = readFileSync(`${DIR}${group}.index`)
    if (index.isErr()) {
      console.log(`${group}: no index`)
      return 1
    }
    let right: i32 = 0
    for (const name of splitLines(index.value)) {
      const wrong = check(name)
      if (wrong === "") {
        right++
      } else {
        console.log(`${name}: ${wrong}`)
      }
    }
    console.log(`${group}: ${right} right`)
  }
  return 0
}
