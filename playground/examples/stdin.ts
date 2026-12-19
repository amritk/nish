// Reading stdin: type a line in the terminal and press Enter; Ctrl-D ends
// the input. `readStdin` from `nish:term` waits for the bytes under WASI.
import { readStdin } from "nish:term"

export const main = (): number => {
  const buf: u8[] = new Array<u8>(256)
  // A line's bytes, kept whole until its newline: a character of several
  // UTF-8 bytes may arrive split across two reads.
  let line: u8[] = []
  let lines: i32 = 0
  let n: i32 = readStdin(buf, 0, toI32(buf.length))
  while (n > 0) {
    for (const byte of buf.slice(0, n)) {
      if (byte === 10) {
        lines++
        console.log(`hello, ${String.fromBytes(line, 0, toI32(line.length))}`)
        line = []
      } else {
        line.push(byte)
      }
    }
    n = readStdin(buf, 0, toI32(buf.length))
  }
  // The last line, when the input ended without its newline.
  if (line.length > 0) {
    lines++
    console.log(`hello, ${String.fromBytes(line, 0, toI32(line.length))}`)
  }
  console.log(`${lines} lines`)
  return 0
}
