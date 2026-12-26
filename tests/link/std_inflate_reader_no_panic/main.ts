// `InflateReader` holds no panic site: a program that calls every method of
// it, on arguments the compiler cannot prove anything about, compiles under
// `--deny-panics` (`args`). It takes them from the command line for that
// reason; run without any, `n` is 1 for the program's own name.
import { InflateReader } from "nish/compress/inflate-reader"

export const main = (): i32 => {
  const n: i32 = toI32(process.argv.length)
  const reader = new InflateReader(toI64(n))
  const bytes: u8[] = new Array<u8>(16)
  const before: i32 = reader.read(bytes, n, 16)
  reader.startGzip()
  const fed: i32 = reader.feed(bytes, n, n)
  const room: i32 = reader.room()
  reader.startZlib()
  reader.endInput()
  console.log(`${before} ${fed} ${room} ${reader.read(bytes, n, n)}`)
  return 0
}
