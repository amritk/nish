// One line for each way a file is refused. `tests/suite/png-images.js` writes each
// with one thing wrong in a picture that is otherwise good, so that a guard that is
// gone changes its line. A good file is then cut short at every length.
import { decodePng, readPngSize } from "nish/png"
import { splitLines } from "nish/text"

const DIR: string = "build/test/png/"
const BUDGET: i32 = 268435456

const line = (name: string, bytes: u8[]): void => {
  const size = readPngSize(bytes)
  const decoded = decodePng(bytes, BUDGET)
  // What is wrong with the header, both say.
  const header = size.isErr() ? "header" : "picture"
  console.log(`${name}: ${header}: ${decoded.isErr() ? decoded.error : "read"}`)
}

// How many of the starts of a file, each shorter than all of it, are read.
const cut = (name: string): void => {
  const read = readBytesSync(`${DIR}${name}.png`)
  if (read.isErr()) {
    console.log(`${name}: no such file`)
    return
  }
  const start: u8[] = []
  let sizes: i32 = 0
  let pictures: i32 = 0
  for (const byte of read.value) {
    if (readPngSize(start).isOk()) {
      sizes++
    }
    if (decodePng(start, BUDGET).isOk()) {
      pictures++
    }
    start.push(byte)
  }
  console.log(`${name}, cut: the size is read without ${sizes} lengths of the end, the picture with ${pictures}`)
}

export const main = (): i32 => {
  const index = readFileSync(`${DIR}bad.index`)
  if (index.isErr()) {
    console.log("no index")
    return 1
  }
  for (const name of splitLines(index.value)) {
    const read = readBytesSync(`${DIR}bad-${name}.png`)
    if (read.isErr()) {
      console.log(`${name}: no such file`)
    } else {
      line(name, read.value)
    }
  }
  cut("format-c3-d4-i1")
  cut("chunks-split-each-byte")
  return 0
}
