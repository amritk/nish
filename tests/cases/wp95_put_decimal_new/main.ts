// WP95 S1 pair: `putDecimalI32` and `putDecimalI64` from `nish/bytes` where
// ../wp95_put_decimal_old.ts writes the digits with a loop of its own. It is a
// directory program because the import makes it two modules, which a
// tests/cases file cannot hold. Inputs:
// zero, a negative, the type's minimum and a buffer one byte short. Both files
// print the same line; docs/wp95-adoption.md (S1) compares their code at
// --profile speed.
import { putDecimalI32, putDecimalI64 } from "nish/bytes"

const putI32 = (dst: u8[], at: i32, v: i32): i32 => putDecimalI32(dst, at, v)

const putI64 = (dst: u8[], at: i32, v: i64): i32 => putDecimalI64(dst, at, v)

// The bytes `dst[0..end)` as a checksum a different digit would move.
const digest = (dst: u8[], end: i32): i32 => {
  let h: i32 = 0
  for (let i = 0; i < end && i < dst.length; i++) {
    h = (h * 31 + toI32(dst[i])) % 1000003
  }
  return h
}

export const main = (): i32 => {
  const buf: u8[] = new Array<u8>(24)
  buf.fill(0)
  const short: u8[] = new Array<u8>(10)
  short.fill(0)
  const min32: i32 = -2147483648
  const min64: i64 = toI64(-1) << toI64(63)
  const parts: string[] = []
  for (const v of [0, -305, min32, 2147483647]) {
    const end = putI32(buf, 0, v)
    parts.push(`${end}:${digest(buf, end)}`)
  }
  parts.push(`${putI32(short, 0, min32)}`)
  for (const v of [toI64(0), toI64(-305), min64, toI64(1) << toI64(40)]) {
    const end = putI64(buf, 0, v)
    parts.push(`${end}:${digest(buf, end)}`)
  }
  parts.push(`${putI64(short, 0, toI64(-1000000000))}`)
  let total: i32 = 0
  for (let k: i32 = 0; k < 2000; k++) {
    total += putI32(buf, 0, k * 7919 - 5000000) + putI64(buf, 2, toI64(k) * toI64(1000000007))
  }
  console.log(`${parts.join(" ")} ${total}`)
  return 0
}
