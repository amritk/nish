import { http2FrameHolds } from "nish/net/http2-frame"
import { tlsRecordLength, tlsRecordWindowFits } from "nish/net/tls/record"

export const http2WindowIsInside = (buf: u8[], off: i32, len: i64): boolean => {
  const size = toI64(toI32(buf.length))
  const inside = off >= 0 && len >= 0 && len <= size && toI64(off) + len <= size
  return http2FrameHolds(buf, off, len) === inside
}

export const tlsWindowIsInside = (length: i32, off: i32, len: i32): boolean =>
  tlsRecordWindowFits(length, off, len) ===
  (length >= 0 && off >= 0 && len >= 0 && toI64(off) + toI64(len) <= toI64(length))

export const tlsLengthIsTheHeaders = (buf: u8[], off: i32, avail: i32): boolean => {
  const size = tlsRecordLength(buf, off, avail)
  if (size <= 0) {
    return true
  }
  if (off < 0 || off > 1073741823 || avail < 5 || off + 5 > toI32(buf.length)) {
    return false
  }
  const type = toI32(buf[off])
  return (
    type >= 20 && type <= 23 && size === 5 + toI32(buf[off + 3]) * 256 + toI32(buf[off + 4]) && size <= 16645
  )
}

/** It answers 0 only when more bytes are needed, and refuses only a bad header or window. */
export const tlsLengthRefusesOnlyBadInput = (buf: u8[], off: i32, avail: i32): boolean => {
  const size = tlsRecordLength(buf, off, avail)
  if (
    off < 0 ||
    off > 1073741823 ||
    avail < 5 ||
    off + 5 > toI32(buf.length) ||
    toI64(off) + toI64(avail) > toI64(toI32(buf.length))
  ) {
    return true
  }
  const type = toI32(buf[off])
  const body = toI32(buf[off + 3]) * 256 + toI32(buf[off + 4])
  if (type < 20 || type > 23 || toI32(buf[off + 1]) !== 3 || body > 16640) {
    return true
  }
  return size === 5 + body
}
