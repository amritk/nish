// A file written a part at a time through a handle another module writes to:
// builders, byte ranges and empty parts, more than one pipe buffer in all.
// `tests/run.js` runs this natively and under `runtime/nish.mjs` and compares
// the file byte for byte.
import { fileCreate } from "nish:fs"
import { builder } from "nish:string"
import { textOf, writeLines, writePart } from "./lines"

const PATH: string = "build/test/file_create_text.txt"

const save = (path: string): Result<f64, i32> => {
  using file = fileCreate(path).orReturn()
  // "é€😀" as its nine bytes: the middle character alone, then nothing.
  const bytes: u8[] = [0xc3, 0xa9, 0xe2, 0x82, 0xac, 0xf0, 0x9f, 0x98, 0x80]
  writePart(file, bytes, 2, 5).orReturn()
  writePart(file, bytes, 9, 9).orReturn()
  const written = writeLines(file, 4000).orReturn()
  file.write(builder()).orReturn()
  writePart(file, bytes, 5, 9).orReturn()
  return Ok(written + 7)
}

export const main = (): i32 => {
  const r = save(PATH)
  console.log(r.ok ? `written: ${r.value} bytes` : `errno ${r.error}`)
  const text = textOf(PATH)
  console.log(`ends: ${text.startsWith("€línea 0 0\0\n")} ${text.endsWith("línea 3999 499.875\0\n😀")}`)
  return 0
}
