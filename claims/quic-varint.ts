import { QUIC_MAX_VARINT, quicVarintLength, quicVarintRead, quicVarintSize } from "nish/net/quic-packet"

/** Whether `value` fits a varint of `size` bytes, two bits of which are the length. */
const fits = (value: i64, size: i32): boolean => value >= 0 && value < toI64(1) << toI64(size * 8 - 2)

/** The length a varint's first byte announces (RFC 9000, Section 16). */
const announced = (first: i32): i32 => {
  if (first < 64) {
    return 1
  }
  if (first < 128) {
    return 2
  }
  return first < 192 ? 4 : 8
}

/** Four bytes of `bytes` from `at`, big-endian. */
const word = (bytes: u8[], at: i32): i64 =>
  toI64(bytes[at]) * 16777216 +
  toI64(bytes[at + 1]) * 65536 +
  toI64(bytes[at + 2]) * 256 +
  toI64(bytes[at + 3])

/** The size is the least of 1, 2, 4 and 8 bytes that holds the value, or 0 for one no varint holds. */
export const sizeIsTheLeast = (value: i64): boolean => {
  const size = quicVarintSize(value)
  if (value < 0 || value > QUIC_MAX_VARINT) {
    return size === 0
  }
  if (size !== 1 && size !== 2 && size !== 4 && size !== 8) {
    return false
  }
  return fits(value, size) && (size === 1 || !fits(value, size / 2))
}

/** The length is the one the first byte announces, or 0 outside the array. */
export const lengthIsThePrefix = (bytes: u8[], at: i32): boolean => {
  const length = quicVarintLength(bytes, at)
  if (at < 0 || at >= toI32(bytes.length)) {
    return length === 0
  }
  return length === announced(toI32(bytes[at]))
}

/** It answers -1 exactly when the varint is not whole inside the window. */
export const readRefusesOnlyWhatDoesNotFit = (bytes: u8[], at: i32, end: i32): boolean => {
  const fitsWindow =
    at >= 0 &&
    at < toI32(bytes.length) &&
    end <= toI32(bytes.length) &&
    toI64(at) + toI64(quicVarintLength(bytes, at)) <= toI64(end)
  return (quicVarintRead(bytes, at, end) === -1) === !fitsWindow
}

/** Whether a varint of `size` bytes is whole in the window, and its first byte is `low` up to `low + 63`. */
const isWhole = (bytes: u8[], at: i32, end: i32, size: i32, low: i32): boolean => {
  if (at < 0 || at > 2147483639 || end > toI32(bytes.length) || at + size > end) {
    return false
  }
  const first = toI32(bytes[at])
  return first >= low && first < low + 64
}

/** One byte reads as itself. */
export const readsOneByte = (bytes: u8[], at: i32, end: i32): boolean =>
  !isWhole(bytes, at, end, 1, 0) || quicVarintRead(bytes, at, end) === toI64(bytes[at])

/** Two bytes read in network order, less the two length bits. */
export const readsTwoBytes = (bytes: u8[], at: i32, end: i32): boolean =>
  !isWhole(bytes, at, end, 2, 64) ||
  quicVarintRead(bytes, at, end) === (toI64(bytes[at]) - 64) * 256 + toI64(bytes[at + 1])

/** Four bytes read in network order, less the two length bits. */
export const readsFourBytes = (bytes: u8[], at: i32, end: i32): boolean =>
  !isWhole(bytes, at, end, 4, 128) || quicVarintRead(bytes, at, end) === word(bytes, at) - 2147483648

/** Eight bytes read in network order, less the two length bits. */
export const readsEightBytes = (bytes: u8[], at: i32, end: i32): boolean =>
  !isWhole(bytes, at, end, 8, 192) ||
  quicVarintRead(bytes, at, end) === (word(bytes, at) - 3221225472) * 4294967296 + word(bytes, at + 4)
