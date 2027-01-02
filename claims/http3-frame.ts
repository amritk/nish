import { h3FrameHeaderSize, h3ReadIdPayload } from "nish/net/http3-frame"
import { quicVarintLength, quicVarintRead, quicVarintSize } from "nish/net/quic-packet"

export const headerIsTwoVarints = (type: i64, length: i64): boolean => {
  const a = quicVarintSize(type)
  const b = quicVarintSize(length)
  return h3FrameHeaderSize(type, length) === (a === 0 || b === 0 ? 0 : a + b)
}

export const idFillsItsPayload = (buf: u8[], off: i32, len: i32): boolean => {
  const id = h3ReadIdPayload(buf, off, len)
  if (off < 0 || len < 0 || toI64(off) + toI64(len) > toI64(toI32(buf.length))) {
    return id === -1
  }
  const whole = len > 0 && quicVarintLength(buf, off) === len
  return whole ? id === quicVarintRead(buf, off, off + len) && id >= 0 : id === -1
}
