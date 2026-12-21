// HTTP/3 framing and QPACK (std/net/http3-frame.ts, std/net/qpack.ts) under
// an instruction count, with the shapes std/net/http3.ts uses: `n` rounds
// that each write a SETTINGS frame with `h3PutSettings` and read it back
// with `h3ReadFrameHeader` and `h3ReadSettings`, as a connection's control
// stream does; then encode a response's field section with one reused
// QpackEncoder (`encodeWholeField` per field, Huffman on, `set-cookie` never
// indexed), frame it with `h3FrameHeaderSize` and `h3PutFrameHeader`, read
// the header back and decode the section with one reused QpackDecoder. It
// prints a sum over what it read.
import {
  H3_FRAME_HEADERS,
  H3_SETTINGS_MAX_FIELD_SECTION_SIZE,
  H3_SETTINGS_OK,
  H3_SETTINGS_QPACK_BLOCKED_STREAMS,
  H3_SETTINGS_QPACK_MAX_TABLE_CAPACITY,
  Http3FrameHeader,
  Http3Settings,
  h3FrameHeaderSize,
  h3PutFrameHeader,
  h3PutSettings,
  h3ReadFrameHeader,
  h3ReadSettings,
} from "nish/net/http3-frame"
import { httpFieldBytes } from "nish/net/http-fields"
import { QPACK_OK, QpackDecoder, QpackEncoder } from "nish/net/qpack"

export const main = (): i32 => {
  const n: i32 = 10000 // bench:n
  const frame: u8[] = new Array<u8>(64)
  const header = new Http3FrameHeader()
  const settings = new Http3Settings()
  const ids: i64[] = [
    H3_SETTINGS_QPACK_MAX_TABLE_CAPACITY,
    H3_SETTINGS_MAX_FIELD_SECTION_SIZE,
    H3_SETTINGS_QPACK_BLOCKED_STREAMS,
  ]
  const values: i64[] = [0, 16384, 0]
  const names: u8[][] = [
    httpFieldBytes(":status"),
    httpFieldBytes("content-type"),
    httpFieldBytes("cache-control"),
    httpFieldBytes("set-cookie"),
    httpFieldBytes("x-request-id"),
  ]
  const fieldValues: u8[][] = [
    httpFieldBytes("200"),
    httpFieldBytes("application/json"),
    httpFieldBytes("no-store"),
    httpFieldBytes("session=7f3a9c41d2; Path=/; HttpOnly"),
    httpFieldBytes("4e1b-22c0-9a7d"),
  ]
  const encoder = new QpackEncoder()
  const decoder = new QpackDecoder(16384)
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    values[1] = toI64(16384 + (round % 64))
    const end: i32 = h3PutSettings(frame, 0, toI32(frame.length), ids, values)
    const size: i32 = h3ReadFrameHeader(header, frame, 0, end)
    if (size > 0 && h3ReadSettings(settings, frame, size, toI32(header.length)) === H3_SETTINGS_OK) {
      sum += toU64(settings.maxFieldSectionSize)
    }

    const out: u8[] = []
    encoder.beginSection(out)
    for (let j: i32 = 0; j < toI32(names.length) && j < toI32(fieldValues.length); j++) {
      encoder.encodeWholeField(out, names[j], fieldValues[j], j === 3, true)
    }
    const encoded: i32 = toI32(out.length)
    const head: i32 = h3FrameHeaderSize(H3_FRAME_HEADERS, toI64(encoded))
    const put: i32 = h3PutFrameHeader(frame, 0, toI32(frame.length), H3_FRAME_HEADERS, toI64(encoded))
    if (put === head && h3ReadFrameHeader(header, frame, 0, put) === head) {
      sum += toU64(header.length)
    }
    if (decoder.decode(out, 0, encoded) === QPACK_OK) {
      sum += toU64(toI64(decoder.count))
      for (let j: i32 = 0; j < decoder.count && j < toI32(decoder.valueLength.length); j++) {
        sum += toU64(toI64(decoder.valueLength[j]))
      }
    }
  }
  console.log(sum)
  return 0
}
