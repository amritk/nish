// What `main.ts` lends its open file to, and how it reads the result.
import { FileWriter } from "nish:fs"
import { builder } from "nish:string"

const FLUSH: i32 = 65536

/** Writes `count` lines to `file`, a part of about `FLUSH` bytes at a time. */
export const writeLines = (file: FileWriter, count: i32): Result<f64, i32> => {
  const out = builder()
  let written: f64 = 0
  for (let i: i32 = 0; i < count; i++) {
    out.append(`línea ${i} ${toF64(i) / 8}\0\n`)
    if (out.length >= FLUSH) {
      file.write(out).orReturn()
      written += toF64(out.length)
      out.clear()
    }
  }
  file.write(out).orReturn()
  return Ok(written + toF64(out.length))
}

/** Writes `bytes[start, end)`, under the guard that proves the range. */
export const writePart = (file: FileWriter, bytes: u8[], start: i32, end: i32): Result<void, i32> => {
  if (start < 0 || end < start || end > toI32(bytes.length)) {
    return Err(-1)
  }
  return file.writeBytes(bytes, start, end)
}

export const textOf = (path: string): string => {
  const r = readFileSync(path)
  return r.ok ? r.value : `unread: ${r.error}`
}
