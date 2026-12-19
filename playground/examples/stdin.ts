// Reading stdin: type a line in the terminal and press Enter; Ctrl-D ends
// the input. `readStdin` from `nish:term` waits for the bytes under WASI.
import { readStdin } from "nish:term"

export const main = (): number => {
  const buf: u8[] = new Array<u8>(256)
  const chars: string[] = []
  let lines: i32 = 0
  let start: i32 = 0
  let n: i32 = readStdin(buf, 0, toI32(buf.length))
  while (n > 0) {
    for (const byte of buf.slice(0, n)) {
      if (byte === 10) {
        lines++
        console.log(`hello, ${chars.slice(start).join("")}`)
        start = toI32(chars.length)
      } else {
        chars.push(String.fromCharCode(byte))
      }
    }
    n = readStdin(buf, 0, toI32(buf.length))
  }
  console.log(`${lines} lines`)
  return 0
}
