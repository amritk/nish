// WP95 S1 pair: a value written in decimal by a module's own digit loop, the
// spelling `putDecimalI32` and `putDecimalI64` from `nish/bytes` replace
// (wp95_put_decimal_new/main.ts). Like them, each returns the index past the
// last byte, or -1 having written nothing when the bytes do not fit. Inputs:
// zero, a negative, the type's minimum and a buffer one byte short. Both files
// print the same line; docs/wp95-adoption.md (S1) compares their code at
// --profile speed.
const putI32 = (dst: u8[], at: i32, v: i32): i32 => {
  const neg = v < 0
  const u: u32 = toU32(v)
  let m: u32 = neg ? toU32(0) - u : u
  let digits: i32 = 1
  let t: u32 = m
  while (t >= toU32(10)) {
    t = t / toU32(10)
    digits++
  }
  const len: i32 = neg ? digits + 1 : digits
  if (at < 0 || at > dst.length - len) {
    return -1
  }
  if (neg) {
    dst[at] = 45
  }
  const end = at + len
  for (let k = end - 1; k >= at && k < dst.length && digits > 0; k--) {
    dst[k] = toU8(toU32(48) + m % toU32(10))
    m = m / toU32(10)
    digits--
  }
  return end
}

const putI64 = (dst: u8[], at: i32, v: i64): i32 => {
  const neg = v < toI64(0)
  const u: u64 = toU64(v)
  let m: u64 = neg ? toU64(0) - u : u
  let digits: i32 = 1
  let t: u64 = m
  while (t >= toU64(10)) {
    t = t / toU64(10)
    digits++
  }
  const len: i32 = neg ? digits + 1 : digits
  if (at < 0 || at > dst.length - len) {
    return -1
  }
  if (neg) {
    dst[at] = 45
  }
  const end = at + len
  for (let k = end - 1; k >= at && k < dst.length && digits > 0; k--) {
    dst[k] = toU8(toU64(48) + m % toU64(10))
    m = m / toU64(10)
    digits--
  }
  return end
}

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
