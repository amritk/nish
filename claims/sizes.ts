import { base64EncodedLength } from "nish/base64"
import { compressBound, deflateBound, fixedDeflateBound } from "nish/compress/deflate"
import { gzipFixedBound } from "nish/compress/gzip"
import { zlibCheckHeader } from "nish/compress/zlib"
import { websocketFrameSize } from "nish/net/websocket"
import { quicDatagramSize } from "nish/net/quic-frame"

export const base64LengthIsTheLeast = (n: i32): boolean => {
  const size = toI64(base64EncodedLength(n))
  if (n < 0 || n > 1610612733) {
    return size === -1
  }
  return size % 4 === 0 && size * 3 >= toI64(n) * 4 && (size - 4) * 3 < toI64(n) * 4
}

/** It holds the input in stored blocks, and answers -1 only when its bound passes 2^31 - 1. */
export const deflateBoundHoldsStored = (n: i32): boolean => {
  const bound = toI64(deflateBound(n))
  if (n < 0) {
    return bound === 0
  }
  const size = toI64(n)
  if (bound === -1) {
    return size + (size / 65536 + size / 16384 + 2) * 5 + 8 > 2147483647
  }
  return bound >= size + (size / 65535 + 1) * 5 + 8
}

/**
 * It holds five bytes of framing for every 64 KiB a stored block may carry and
 * five more for every 16,384 tokens, where the writer ends a block.
 */
export const deflateBoundHoldsEveryBlock = (n: i32): boolean => {
  const bound = toI64(deflateBound(n))
  const size = toI64(n)
  return bound < 1 || bound >= size + ((size >> 16) + (size >> 14) + 2) * 5 + 8
}

/** It holds a 3-bit header, nine bits a byte, the 7-bit end code and the writer's eight bytes of slack. */
export const fixedBoundHoldsEveryCode = (n: i32): boolean => {
  const bound = toI64(fixedDeflateBound(n))
  if (n < 0) {
    return bound === toI64(fixedDeflateBound(0))
  }
  const size = toI64(n)
  if (bound === -1) {
    return size + size / 8 + 16 > 2147483647
  }
  return bound >= (size * 9 + 17) / 8 + 8
}

export const compressBoundAddsTheWrapper = (n: i32): boolean => {
  const inner = toI64(deflateBound(n))
  const bound = toI64(compressBound(n))
  return inner === -1 || inner + 18 > 2147483647 ? bound === -1 : bound === inner + 18
}

export const gzipBoundAddsTheWrapper = (n: i32): boolean => {
  const inner = toI64(fixedDeflateBound(n))
  const bound = toI64(gzipFixedBound(n))
  return inner === -1 || inner + 18 > 2147483647 ? bound === -1 : bound === inner + 18
}

export const zlibHeaderIsRfc1950 = (cmf: integer<0, 255>, flg: integer<0, 255>): boolean => {
  const answer = zlibCheckHeader(cmf, flg)
  const good = cmf % 16 === 8 && cmf / 16 <= 7 && (cmf * 256 + flg) % 31 === 0
  return good ? (answer === 0) === ((flg / 32) % 2 === 0) : answer < 0
}

/** The header RFC 6455, Section 5.2 gives a payload of `len` bytes. */
const websocketHeader = (len: i32, masked: boolean): i64 => {
  const key: i64 = masked ? 4 : 0
  if (len < 126) {
    return key + 2
  }
  return len < 65536 ? key + 4 : key + 10
}

/** It is the header and the payload, and refuses only a length that is negative or past 2^31 - 15. */
export const websocketFrameIsRfc6455 = (len: i32, masked: boolean): boolean => {
  const size = toI64(websocketFrameSize(len, masked))
  if (len < 0 || len > 2147483633) {
    return size === -2
  }
  return size === toI64(len) + websocketHeader(len, masked)
}

/** The size of a varint that holds `value`, 0 or more. */
const varintSize = (value: i64): i64 => {
  if (value < 64) {
    return 1
  }
  if (value < 16384) {
    return 2
  }
  return value < 1073741824 ? 4 : 8
}

/** It is the type, the length and the payload, held at 2^31 - 1. */
export const datagramHoldsItsPayload = (length: i32): boolean => {
  if (length < 0) {
    return true
  }
  const want = 1 + varintSize(toI64(length)) + toI64(length)
  return toI64(quicDatagramSize(length)) === Math.min(want, 2147483647)
}
