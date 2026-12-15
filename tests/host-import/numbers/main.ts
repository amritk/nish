// A wasm32 module for a page that reads numbers (#3178): the typed JSON decode
// whose slow path is `parseFloat`, the three readers themselves, and the other
// builtins whose runtime symbols runtime.c used to be the only one to define.
import { corpus, decodePrice, parseText } from "./numbers"

/** JSON text the page writes with `encodeInto`, read by `price`. */
export const INBOX = new Array<u8>(4096)

/** The parity corpus, the same text the native process prints. */
export const numbers = (): string => corpus()

/** `buf[0..n)` as an array of its own, empty when `n` is outside `buf`: storage is only lent to a callee that indexes it. */
const copyIn = (buf: u8[], n: i32): u8[] => {
  if (n >= 0 && n <= toI32(buf.length)) {
    return buf.slice(0, n)
  }
  const none: u8[] = []
  return none
}

/** The `price` of the JSON object in `INBOX[0..n)`, or NaN when it does not decode. */
export const price = (n: i32): f64 => {
  const src = copyIn(INBOX, n)
  return decodePrice(src, toI32(src.length))
}

/** `parseFloat` of the text in `INBOX[0..n)`, which has no length cap. */
export const parsed = (n: i32): f64 => {
  const src = copyIn(INBOX, n)
  return parseText(src, toI32(src.length))
}

/** `process.platform` and `process.arch`, which a wasm module answers `"unknown"`. */
export const where = (): string => `${process.platform} ${process.arch}`

/** Wipes four bytes with `secureZero` and answers them as one `i32`, `0` once wiped. */
export const wiped = (): i32 => {
  const bytes: u8[] = [1, 2, 3, 4]
  secureZero(bytes)
  let left: i32 = 0
  for (const b of bytes) {
    left = (left << 8) | toI32(b)
  }
  return left
}

/** Calls `console.log`, which a wasm-host module writes nowhere, and answers 7. */
export const logs = (): i32 => {
  console.log("from wasm")
  return 7
}
