// Server-sent events (std/net/sse.ts) under an instruction count, in the loop
// its module comment and the guide show: `n` rounds that each read one stream
// of 32 events with one SseParser over default SseLimits, 1400 bytes at a time
// as a socket might hand them over, and take a sum over each event's type and
// data. The events are the shape a token stream has: an `event` line, an `id`
// line and one `data` line of JSON, with a comment between some of them. The
// parsers are made once, so the count is the reading and not the zeroing of a
// megabyte buffer: a stream that ends outside an event leaves its parser ready
// for the next bytes.
import { httpFieldBytes } from "nish/net/http-fields"
import { SSE_EVENT, SseLimits, SseParser } from "nish/net/sse"

const PIECE: i32 = 1400
const EVENTS: i32 = 32

/** One stream of `EVENTS` events. */
const stream = (): string => {
  const parts: string[] = ["retry: 3000\n\n"]
  for (let i: i32 = 0; i < EVENTS; i++) {
    if (i % 8 === 0) {
      parts.push(": keep-alive\n\n")
    }
    parts.push(
      `event: content_block_delta\nid: ${i}\ndata: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":" token ${i}"}}\n\n`
    )
  }
  return parts.join("")
}

export const main = (): i32 => {
  const n: i32 = 1500 // bench:n
  const body: u8[] = httpFieldBytes(stream())
  const length: i32 = toI32(body.length)
  const events = new SseParser(new SseLimits())
  let sum: u64 = 0
  let seen: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    let off: i32 = 0
    while (off >= 0 && off < length) {
      const next = toI64(off) + toI64(events.feed(body, off, Math.min(length - off, PIECE)))
      off = next < toI64(length) ? toI32(next) : length
      const got: i32 = events.next()
      if (got === SSE_EVENT) {
        seen += 1
        sum += toU64(toI64(events.eventLength)) + toU64(toI64(events.dataLength))
      } else if (got < 0) {
        return 1
      }
    }
  }
  if (seen !== toU64(n) * toU64(EVENTS) || events.retry !== 3000 || (events.lastEventId() ?? "") !== "31") {
    return 1
  }
  console.log(`${sum}`)
  return 0
}
