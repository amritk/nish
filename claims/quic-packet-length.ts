import { QUIC_MAX_VARINT, quicPacketNumberLength } from "nish/net/quic-packet"

/** Whether `count` packets in flight fit a window centred on the next one, in `length` bytes. */
const spans = (count: i64, length: i32): boolean => count <= toI64(1) << toI64(length * 8 - 1)

/** It is the least of 1 to 4 bytes that spans the packets in flight, and 0 only when none does. */
export const packetLengthIsTheLeast = (full: i64, acked: i64): boolean => {
  const length = quicPacketNumberLength(full, acked)
  if (full < 0 || full > QUIC_MAX_VARINT || acked < -1 || full <= acked) {
    return length === 0
  }
  const count = full - acked
  if (length === 0) {
    return !spans(count, 4)
  }
  return length >= 1 && length <= 4 && spans(count, length) && (length === 1 || !spans(count, length - 1))
}
